import Link from 'next/link';
import { listFormSubmissions, listAdminRecords, getAdminRecordBySubmissionId } from '@/lib/db';

export default async function AdminRecordsPage({
  searchParams,
}: {
  searchParams: Promise<{ submission?: string }>;
}) {
  const params = await searchParams;
  const submissionId = params.submission;
  const [submissions, records] = await Promise.all([
    listFormSubmissions(),
    listAdminRecords(),
  ]);
  const recordBySubmission = Object.fromEntries(
    records.map((r) => [r.submission_id, r])
  );

  if (submissionId) {
    const submission = submissions.find((s) => s.id === submissionId);
    const record = await getAdminRecordBySubmissionId(submissionId);
    if (!submission) {
      return (
        <div>
          <p className="text-stone-600">Submission not found.</p>
          <Link href="/admin/records" className="btn-secondary mt-4 inline-block">
            Back to records
          </Link>
        </div>
      );
    }
    return (
      <div>
        <Link href="/admin/records" className="text-sm text-healer-green underline">
          ← Back to records
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-healer-green">
          Record for submission {submissionId.slice(0, 8)}…
        </h1>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h2 className="font-semibold text-stone-800">Form data</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="text-stone-500">Age</dt>
                <dd>{submission.age}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Medical history (5y)</dt>
                <dd className="whitespace-pre-wrap">{submission.medical_history}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Chronic</dt>
                <dd>{submission.chronic ? 'Yes' : 'No'}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Current condition</dt>
                <dd className="whitespace-pre-wrap">{submission.current_condition}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Other treatments</dt>
                <dd className="whitespace-pre-wrap">{submission.other_treatments}</dd>
              </div>
            </dl>
          </div>
          <div className="card">
            <h2 className="font-semibold text-stone-800">Admin record (pictures, options, treatment, testimony)</h2>
            <RecordForm submissionId={submissionId} record={record} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-healer-green">Records & testimony</h1>
      <p className="mt-2 text-stone-600">
        With pictures, options, treatment notes, and testimony of help acquired.
      </p>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse rounded-lg border border-stone-200 bg-white text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="p-3 font-medium text-stone-700">Submission</th>
              <th className="p-3 font-medium text-stone-700">Date</th>
              <th className="p-3 font-medium text-stone-700">Has record</th>
              <th className="p-3 font-medium text-stone-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((s) => {
              const rec = recordBySubmission[s.id];
              return (
                <tr key={s.id} className="border-b border-stone-100">
                  <td className="p-3 font-mono text-stone-600">{s.id.slice(0, 8)}…</td>
                  <td className="p-3">{new Date(s.created_at).toLocaleDateString()}</td>
                  <td className="p-3">{rec ? 'Yes' : 'No'}</td>
                  <td className="p-3">
                    <Link
                      href={`/admin/records?submission=${s.id}`}
                      className="text-healer-green underline"
                    >
                      {rec ? 'View / Edit' : 'Add record'}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RecordForm({
  submissionId,
  record,
}: {
  submissionId: string;
  record: Awaited<ReturnType<typeof getAdminRecordBySubmissionId>>;
}) {
  return (
    <form action="/api/admin/records" method="POST" className="mt-4 space-y-4">
      <input type="hidden" name="submission_id" value={submissionId} />
      <div>
        <label className="block text-sm font-medium text-stone-700">Pictures (URLs, one per line)</label>
        <textarea
          name="pictures"
          defaultValue={record?.pictures?.join?.('\n') ?? ''}
          className="input-field mt-1 min-h-[80px]"
          placeholder="https://..."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700">Options</label>
        <input
          type="text"
          name="options"
          defaultValue={record?.options ?? ''}
          className="input-field mt-1"
          placeholder="e.g. Option A, Option B"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700">Treatment notes</label>
        <textarea
          name="treatment_notes"
          defaultValue={record?.treatment_notes ?? ''}
          className="input-field mt-1 min-h-[100px]"
          placeholder="Treatment and follow-up"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700">Testimony (help acquired)</label>
        <textarea
          name="testimony"
          defaultValue={record?.testimony ?? ''}
          className="input-field mt-1 min-h-[100px]"
          placeholder="Patient testimony"
        />
      </div>
      <button type="submit" className="btn-primary">
        Save record
      </button>
    </form>
  );
}
