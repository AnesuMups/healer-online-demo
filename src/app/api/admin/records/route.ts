import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { upsertAdminRecord } from '@/lib/db';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const submission_id = formData.get('submission_id') as string;
  const picturesRaw = formData.get('pictures') as string;
  const options = (formData.get('options') as string) ?? '';
  const treatment_notes = (formData.get('treatment_notes') as string) ?? '';
  const testimony = (formData.get('testimony') as string) ?? '';

  if (!submission_id) {
    return NextResponse.json({ error: 'submission_id required' }, { status: 400 });
  }

  const pictures = picturesRaw
    ? picturesRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  await upsertAdminRecord({
    submission_id,
    pictures,
    options,
    treatment_notes,
    testimony,
  });

  return NextResponse.redirect(
    new URL(`/admin/records?submission=${submission_id}`, request.url)
  );
}
