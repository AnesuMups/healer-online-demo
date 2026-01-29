import { NextResponse } from 'next/server';
import { createSession, verifyCredentials } from '@/lib/auth';
import { findUserByEmail, createUser } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const user = await verifyCredentials(email, password);
    if (user) {
      await createSession(user);
      return NextResponse.json({ ok: true });
    }

    // Seed demo admin if env matches
    const demoEmail = process.env.DEMO_ADMIN_EMAIL || 'steward@healeronline.com';
    const demoPassword = process.env.DEMO_ADMIN_PASSWORD || 'steward_demo_2024';
    if (email === demoEmail && password === demoPassword) {
      let admin = await findUserByEmail(demoEmail);
      if (!admin) {
        const hash = await hashPassword(demoPassword);
        admin = await createUser({
          email: demoEmail,
          name: 'Steward',
          password_hash: hash,
          role: 'admin',
        });
      }
      await createSession({
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        membership_type: admin.membership_type,
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
