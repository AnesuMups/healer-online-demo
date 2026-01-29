import Link from 'next/link';
import { listFormSubmissions } from '@/lib/db';

export default async function AdminSubmissionsPage() {
  const submissions = await listFormSubmissions();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-healer-green">Form submissions</h1>
      <p className="mt-2 text-stone-600">Healer Online intake forms (age 18–80, medical history).</p>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse rounded-lg border border-stone-200 bg-white text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50">
              <th className="p-3 font-medium text-stone-700">Date</th>
              <th className="p-3 font-medium text-stone-700">Age</th>
              <th className="p-3 font-medium text-stone-700">Chronic</th>
              <th className="p-3 font-medium text-stone-700">Medical history</th>
              <th className="p-3 font-medium text-stone-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-stone-500">
                  No submissions yet.
                </td>
              </tr>
            ) : (
              submissions.map((s) => (
                <tr key={s.id} className="border-b border-stone-100">
                  <td className="p-3 text-stone-600">
                    {new Date(s.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3">{s.age}</td>
                  <td className="p-3">{s.chronic ? 'Yes' : 'No'}</td>
                  <td className="max-w-[200px] truncate p-3 text-stone-600" title={s.medical_history}>
                    {s.medical_history}
                  </td>
                  <td className="p-3">
                    <Link
                      href={`/admin/records?submission=${s.id}`}
                      className="text-healer-green underline"
                    >
                      View / Edit record
                    </Link>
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
