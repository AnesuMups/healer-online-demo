import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { updateTransactionStatus, updateUserMembership } from '@/lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2024-11-20.acacia' });
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: Request) {
  if (!webhookSecret) {
    return NextResponse.json({ error: 'Webhook secret not set' }, { status: 500 });
  }
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');
  if (!sig) return NextResponse.json({ error: 'No signature' }, { status: 400 });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent;
    const txId = pi.metadata?.tx_id;
    const userId = pi.metadata?.user_id;
    const plan = pi.metadata?.plan as 'individual' | 'family' | undefined;
    if (txId) {
      await updateTransactionStatus(txId, 'succeeded', pi.id);
    }
    if (userId && (plan === 'individual' || plan === 'family')) {
      await updateUserMembership(userId, plan);
    }
  } else if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object as Stripe.PaymentIntent;
    const txId = pi.metadata?.tx_id;
    if (txId) {
      await updateTransactionStatus(txId, 'failed');
    }
  }

  return NextResponse.json({ received: true });
}
