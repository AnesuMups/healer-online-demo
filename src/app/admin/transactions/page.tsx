import Link from 'next/link';
import { listTransactions } from '@/lib/db';
import { findUserById } from '@/lib/db';
import TransactionFilters from './TransactionFilters';

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const transactions = await listTransactions({
    type: params.type || undefined,
    status: params.status || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
  });

  const userIds = [...new Set(transactions.map((t) => t.user_id))];
  const users = await Promise.all(userIds.map((id) => findUserById(id)));
  const userMap = Object.fromEntries(users.filter(Boolean).map((u) => [u!.id, u!]));

  return (
    <div>
      <h1 className="text-2xl font-semibold text-healer-green">Transaction reports</h1>
      <p className="mt-2 text-stone-600">
        Records and reports of all payments. Filter and export to CSV or PDF.
      </p>

      <TransactionFilters />

      <div className="mt-6 flex gap-2">
        <a
          href={`/api/admin/transactions/export?${new URLSearchParams(params as Record<string, string>).toString()}`}
          className="btn-secondary"
        >
          Export CSV
        </a>
        <a
          href={`/api/admin/transactions/export?format=pdf&${new URLSearchParams(params as Record<string, string>).toString()}`}
          className="btn-secondary"
        >
          Export report (TXT)
        </a>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse rounded-lg border border-stone-200 bg-white text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="p-3 font-medium text-stone-700">Date</th>
              <th className="p-3 font-medium text-stone-700">User</th>
              <th className="p-3 font-medium text-stone-700">Type</th>
              <th className="p-3 font-medium text-stone-700">Amount</th>
              <th className="p-3 font-medium text-stone-700">Status</th>
              <th className="p-3 font-medium text-stone-700">Stripe ID</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-stone-500">
                  No transactions match filters.
                </td>
              </tr>
            ) : (
              transactions.map((t) => (
                <tr key={t.id} className="border-b border-stone-100">
                  <td className="p-3 text-stone-600">
                    {new Date(t.created_at).toLocaleString()}
                  </td>
                  <td className="p-3">
                    {userMap[t.user_id]?.name ?? userMap[t.user_id]?.email ?? t.user_id}
                  </td>
                  <td className="p-3 capitalize">{t.type}</td>
                  <td className="p-3">
                    ${(t.amount_cents / 100).toFixed(2)} {t.currency.toUpperCase()}
                  </td>
                  <td className="p-3">
                    <span
                      className={
                        t.status === 'succeeded'
                          ? 'text-green-600'
                          : t.status === 'failed'
                            ? 'text-red-600'
                            : 'text-amber-600'
                      }
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="max-w-[120px] truncate p-3 text-stone-500" title={t.stripe_payment_id ?? ''}>
                    {t.stripe_payment_id ?? '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
