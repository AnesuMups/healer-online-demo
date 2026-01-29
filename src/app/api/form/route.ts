import { NextResponse } from 'next/server';
import { createFormSubmission } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { age, medical_history, chronic, current_condition, other_treatments } = body;

    if (
      typeof age !== 'number' ||
      age < 18 ||
      age > 80 ||
      typeof medical_history !== 'string' ||
      typeof chronic !== 'boolean' ||
      typeof current_condition !== 'string' ||
      typeof other_treatments !== 'string'
    ) {
      return NextResponse.json(
        { error: 'Invalid form data. Age 18–80 and all fields required.' },
        { status: 400 }
      );
    }

    await createFormSubmission({
      age,
      medical_history: medical_history.trim(),
      chronic,
      current_condition: current_condition.trim(),
      other_treatments: other_treatments.trim(),
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 });
  }
}
