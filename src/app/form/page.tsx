'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const AGES = Array.from({ length: 63 }, (_, i) => 18 + i);

export default function HealerFormPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    age: 18,
    medical_history: '',
    chronic: false,
    current_condition: '',
    other_treatments: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      router.push('/form/success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-healer-green">
        Healer Online — Free Consultation Form
      </h1>
      <p className="mt-2 text-stone-600">
        Brief medical history (last 5 years). All fields required.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-stone-700">Age (18–80)</label>
          <select
            required
            value={form.age}
            onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) }))}
            className="input-field mt-1"
          >
            {AGES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            What was the infection or condition? (last 5 years)
          </label>
          <textarea
            required
            value={form.medical_history}
            onChange={(e) => setForm((f) => ({ ...f, medical_history: e.target.value }))}
            className="input-field mt-1 min-h-[100px]"
            placeholder="Describe briefly"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">Was it chronic?</label>
          <div className="mt-2 flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="chronic"
                checked={form.chronic === true}
                onChange={() => setForm((f) => ({ ...f, chronic: true }))}
                className="h-4 w-4"
              />
              Yes
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="chronic"
                checked={form.chronic === false}
                onChange={() => setForm((f) => ({ ...f, chronic: false }))}
                className="h-4 w-4"
              />
              No
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Current condition or other
          </label>
          <textarea
            required
            value={form.current_condition}
            onChange={(e) => setForm((f) => ({ ...f, current_condition: e.target.value }))}
            className="input-field mt-1 min-h-[80px]"
            placeholder="Current condition or other details"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Disclose any other treatment
          </label>
          <textarea
            required
            value={form.other_treatments}
            onChange={(e) => setForm((f) => ({ ...f, other_treatments: e.target.value }))}
            className="input-field mt-1 min-h-[80px]"
            placeholder="Any other treatments you have had or are currently on"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
