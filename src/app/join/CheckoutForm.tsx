'use client';

import { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const CardScanner = dynamic(() => import('@/components/CardScanner'), { ssr: false });

type PlanKey = 'individual' | 'family';

export default function CheckoutForm({
  plan,
  amount,
  onSuccess,
}: {
  plan: PlanKey;
  amount: number;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [scannedCard, setScannedCard] = useState<{ number?: string; expiry?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setError('');
    setLoading(true);
    try {
      const { error: submitError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/join/success`,
          receipt_email: undefined,
        },
      });
      if (submitError) {
        setError(submitError.message || 'Payment failed');
        setLoading(false);
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <div className="card">
        <h3 className="font-medium text-stone-800">Pay by card</h3>
        <p className="mt-1 text-sm text-stone-600">
          Enter card details below or use &quot;Scan Mastercard&quot; to fill from camera.
        </p>
        <div className="mt-4">
          <PaymentElement
            options={{
              layout: 'tabs',
              defaultCollapsed: false,
              radios: true,
              spacedAccordionItems: false,
            }}
          />
        </div>
      </div>

      <div className="card">
        <h3 className="font-medium text-stone-800">Scan Mastercard (optional)</h3>
        <p className="mt-1 text-sm text-stone-600">
          Use your device camera to scan your card. Numbers will be pre-filled for manual entry in the form above (we do not store card images).
        </p>
        {!showScanner ? (
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="btn-secondary mt-4"
          >
            Open camera to scan card
          </button>
        ) : (
          <div className="mt-4">
            <CardScanner
              onScan={(data) => {
                setScannedCard(data);
                setShowScanner(false);
              }}
              onCancel={() => setShowScanner(false)}
            />
            {scannedCard?.number && (
              <p className="mt-2 text-sm text-stone-600">
                Scanned number (last 4): ****{scannedCard.number.slice(-4)}. Enter the full number in the card field above if not auto-filled.
              </p>
            )}
          </div>
        )}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={!stripe || loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? 'Processing…' : `Pay $${(amount / 100).toFixed(2)}`}
      </button>

      <p className="text-center text-sm text-stone-600">
        <Link href="/join" className="text-healer-green underline">
          Back to plan selection
        </Link>
      </p>
    </form>
  );
}
