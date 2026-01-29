import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createUser, findUserByEmail, createTransaction } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-11-20.acacia' });

const PLANS = {
  individual: { priceCents: 1000, type: 'individual' as const },
  family: { priceCents: 3000, type: 'family' as const },
};

export async function POST(request: Request) {
  try {
    const { plan, name, email } = await request.json();
    if (!plan || !name || !email || (plan !== 'individual' && plan !== 'family')) {
      return NextResponse.json(
        { error: 'Invalid plan, name, or email' },
        { status: 400 }
      );
    }

    const config = PLANS[plan];
    if (!config) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });

    let user = await findUserByEmail(email);
    if (!user) {
      const tempPassword = 'temp-' + Math.random().toString(36).slice(2);
      const hash = await hashPassword(tempPassword);
      user = await createUser({
        email,
        name: name.trim(),
        password_hash: hash,
        role: 'user',
      });
    }

    const tx = await createTransaction({
      user_id: user.id,
      amount_cents: config.priceCents,
      currency: 'usd',
      type: config.type,
      status: 'pending',
    });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: config.priceCents,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: {
        user_id: user.id,
        tx_id: tx.id,
        plan: config.type,
      },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      txId: tx.id,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 });
  }
}
