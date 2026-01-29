import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { listTransactions } from '@/lib/db';
import { findUserById } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'csv';
  const type = searchParams.get('type') || undefined;
  const status = searchParams.get('status') || undefined;
  const from = searchParams.get('from') || undefined;
  const to = searchParams.get('to') || undefined;

  const transactions = await listTransactions({ type, status, from, to });
  const userIds = [...new Set(transactions.map((t) => t.user_id))];
  const users = await Promise.all(userIds.map((id) => findUserById(id)));
  const userMap = Object.fromEntries(users.filter(Boolean).map((u) => [u!.id, u!]));

  if (format === 'pdf') {
    const rows = transactions.map(
      (t) =>
        `${new Date(t.created_at).toISOString()}\t${userMap[t.user_id]?.email ?? t.user_id}\t${t.type}\t${(t.amount_cents / 100).toFixed(2)}\t${t.currency}\t${t.status}\t${t.stripe_payment_id ?? ''}`
    );
    const body = [
      'Healer Online — Transaction Report',
      'Generated: ' + new Date().toISOString(),
      '',
      'Date\tUser Email\tType\tAmount\tCurrency\tStatus\tStripe ID',
      ...rows,
    ].join('\n');
    return new NextResponse(body, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': 'attachment; filename="healer-transactions-report.txt"',
      },
    });
  }

  const header = 'Date,User Email,Type,Amount,Currency,Status,Stripe ID';
  const rows = transactions.map(
    (t) =>
      [
        new Date(t.created_at).toISOString(),
        userMap[t.user_id]?.email ?? t.user_id,
        t.type,
        (t.amount_cents / 100).toFixed(2),
        t.currency,
        t.status,
        t.stripe_payment_id ?? '',
      ].join(',')
  );
  const csv = [header, ...rows].join('\n');
  const bom = '\uFEFF';
  return new NextResponse(bom + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="healer-transactions.csv"',
    },
  });
}
