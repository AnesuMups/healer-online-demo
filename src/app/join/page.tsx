'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from './CheckoutForm';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

const PLANS = {
  individual: { name: 'Individual', price: 1000, label: '$10' },
  family: { name: 'Family kit', price: 3000, label: '$30' },
} as const;

export default function JoinPage() {
  const searchParams = useSearchParams();
  const planParam = searchParams.get('plan') as keyof typeof PLANS | null;
  const [plan, setPlan] = useState<keyof typeof PLANS>(planParam === 'family' ? 'family' : 'individual');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (planParam === 'family' || planParam === 'individual') setPlan(planParam);
  }, [planParam]);

  async function handleProceed(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          name: name.trim(),
          email: email.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create checkout');
      setClientSecret(data.clientSecret);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  }

  if (clientSecret) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="text-2xl font-semibold text-healer-green">Complete payment</h1>
        <p className="mt-2 text-stone-600">
          Pay with card or scan your Mastercard below.
        </p>
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm
            plan={plan}
            amount={PLANS[plan].price}
            onSuccess={() => setClientSecret(null)}
          />
        </Elements>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-healer-green">Join Healer Online</h1>
      <p className="mt-2 text-stone-600">
        Choose a plan and enter your details. You will pay by card (manual or scan Mastercard).
      </p>

      <form onSubmit={handleProceed} className="mt-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-stone-700">Plan</label>
          <div className="mt-2 flex gap-4">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 p-4 has-[:checked]:border-healer-sage has-[:checked]:bg-healer-mint/30">
              <input
                type="radio"
                name="plan"
                checked={plan === 'individual'}
                onChange={() => setPlan('individual')}
                className="h-4 w-4"
              />
              <span>Individual — $10</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 p-4 has-[:checked]:border-healer-sage has-[:checked]:bg-healer-mint/30">
              <input
                type="radio"
                name="plan"
                checked={plan === 'family'}
                onChange={() => setPlan('family')}
                className="h-4 w-4"
              />
              <span>Family kit — $30</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">Full name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field mt-1"
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field mt-1"
            placeholder="you@example.com"
          />
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button type="submit" className="btn-primary w-full">
          Proceed to payment
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        <Link href="/" className="text-healer-green underline">
          Back to Home
        </Link>
      </p>
    </div>
  );
}
