import Link from 'next/link';

export default function JoinSuccessPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-healer-green">Payment successful</h1>
      <p className="mt-4 text-stone-600">
        Thank you for joining Healer Online. Your membership is now active.
      </p>
      <Link href="/" className="btn-primary mt-8 inline-block">
        Back to Home
      </Link>
    </div>
  );
}
