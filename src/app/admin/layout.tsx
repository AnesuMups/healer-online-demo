import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/auth';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    redirect('/login?redirect=/admin');
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/admin" className="font-semibold text-healer-green">
            Healer Admin
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/admin" className="text-stone-600 hover:text-healer-green">
              Dashboard
            </Link>
            <Link href="/admin/submissions" className="text-stone-600 hover:text-healer-green">
              Form submissions
            </Link>
            <Link href="/admin/transactions" className="text-stone-600 hover:text-healer-green">
              Transactions
            </Link>
            <Link href="/admin/records" className="text-stone-600 hover:text-healer-green">
              Records & testimony
            </Link>
            <form action="/api/auth/logout" method="POST" className="inline">
              <button type="submit" className="text-stone-600 hover:text-red-600">
                Logout
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
