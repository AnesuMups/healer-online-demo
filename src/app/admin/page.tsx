import Link from 'next/link';
import { listFormSubmissions, listTransactions } from '@/lib/db';

export default async function AdminDashboardPage() {
  const [submissions, transactions] = await Promise.all([
    listFormSubmissions(),
    listTransactions(),
  ]);
  const succeeded = transactions.filter((t) => t.status === 'succeeded');

  return (
    <div>
      <h1 className="text-2xl font-semibold text-healer-green">Admin Dashboard</h1>
      <p className="mt-2 text-stone-600">Steward / demo account. Overview of forms and payments.</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Link href="/admin/submissions" className="card hover:border-healer-sage">
          <h2 className="font-semibold text-stone-800">Form submissions</h2>
          <p className="mt-2 text-3xl font-bold text-healer-green">{submissions.length}</p>
          <p className="mt-1 text-sm text-stone-600">View all</p>
        </Link>
        <Link href="/admin/transactions" className="card hover:border-healer-sage">
          <h2 className="font-semibold text-stone-800">Transactions</h2>
          <p className="mt-2 text-3xl font-bold text-healer-green">{succeeded.length}</p>
          <p className="mt-1 text-sm text-stone-600">View reports & export</p>
        </Link>
      </div>

      <div className="mt-8">
        <Link href="/admin/records" className="btn-primary">
          Records, pictures & testimony
        </Link>
      </div>
    </div>
  );
}
