'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export default function TransactionFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/admin/transactions?${next.toString()}`);
  }

  return (
    <div className="mt-6 flex flex-wrap gap-4 rounded-lg border border-stone-200 bg-white p-4">
      <label className="flex items-center gap-2">
        <span className="text-sm text-stone-600">Type</span>
        <select
          value={searchParams.get('type') || ''}
          onChange={(e) => setFilter('type', e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All</option>
          <option value="individual">Individual</option>
          <option value="family">Family</option>
          <option value="registration">Registration</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <span className="text-sm text-stone-600">Status</span>
        <select
          value={searchParams.get('status') || ''}
          onChange={(e) => setFilter('status', e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All</option>
          <option value="succeeded">Succeeded</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <span className="text-sm text-stone-600">From</span>
        <input
          type="date"
          value={searchParams.get('from') || ''}
          onChange={(e) => setFilter('from', e.target.value)}
          className="input-field w-auto"
        />
      </label>
      <label className="flex items-center gap-2">
        <span className="text-sm text-stone-600">To</span>
        <input
          type="date"
          value={searchParams.get('to') || ''}
          onChange={(e) => setFilter('to', e.target.value)}
          className="input-field w-auto"
        />
      </label>
    </div>
  );
}
