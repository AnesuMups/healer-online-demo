/**
 * Data layer: uses Vercel Postgres when POSTGRES_URL is set.
 * Fallback in-memory store for local demo (not persisted across serverless invocations).
 */

const POSTGRES_URL = process.env.POSTGRES_URL;

// In-memory fallback for local dev when no Postgres
const memory = {
  users: [] as User[],
  formSubmissions: [] as FormSubmission[],
  transactions: [] as Transaction[],
  adminRecords: [] as AdminRecord[],
};

export type User = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: 'admin' | 'user';
  membership_type: 'individual' | 'family' | null;
  created_at: string;
};

export type FormSubmission = {
  id: string;
  user_id: string | null;
  session_id: string | null;
  age: number;
  medical_history: string;
  chronic: boolean;
  current_condition: string;
  other_treatments: string;
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  amount_cents: number;
  currency: string;
  type: 'registration' | 'individual' | 'family';
  status: 'pending' | 'succeeded' | 'failed';
  stripe_payment_id: string | null;
  created_at: string;
};

export type AdminRecord = {
  id: string;
  submission_id: string;
  pictures: string[];
  options: string;
  treatment_notes: string;
  testimony: string;
  created_at: string;
};

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

let dbInitialized = false;
async function ensureDb() {
  if (!POSTGRES_URL || dbInitialized) return;
  await initDb();
  dbInitialized = true;
}

export async function initDb() {
  if (!POSTGRES_URL) return;
  const { sql: pgSql } = await import('@vercel/postgres');
  await pgSql`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    membership_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;
  await pgSql`CREATE TABLE IF NOT EXISTS form_submissions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    session_id TEXT,
    age INT NOT NULL,
    medical_history TEXT NOT NULL,
    chronic BOOLEAN NOT NULL,
    current_condition TEXT NOT NULL,
    other_treatments TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;
  await pgSql`CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    amount_cents INT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'usd',
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    stripe_payment_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;
  await pgSql`CREATE TABLE IF NOT EXISTS admin_records (
    id TEXT PRIMARY KEY,
    submission_id TEXT NOT NULL,
    pictures TEXT DEFAULT '',
    options TEXT,
    treatment_notes TEXT,
    testimony TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`;
  dbInitialized = true;
}

// ----- Users -----
export async function findUserByEmail(email: string): Promise<User | null> {
  await ensureDb();
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const { rows } = await pgSql`SELECT * FROM users WHERE email = ${email}`;
    return (rows[0] as User) ?? null;
  }
  return memory.users.find((u) => u.email === email) ?? null;
}

export async function findUserById(id: string): Promise<User | null> {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const { rows } = await pgSql`SELECT * FROM users WHERE id = ${id}`;
    return (rows[0] as User) ?? null;
  }
  return memory.users.find((u) => u.id === id) ?? null;
}

export async function createUser(data: {
  email: string;
  name: string;
  password_hash: string;
  role?: 'admin' | 'user';
}): Promise<User> {
  await ensureDb();
  const id = uuid();
  const user: User = {
    id,
    email: data.email,
    name: data.name,
    password_hash: data.password_hash,
    role: data.role ?? 'user',
    membership_type: null,
    created_at: new Date().toISOString(),
  };
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    await pgSql`
      INSERT INTO users (id, email, name, password_hash, role)
      VALUES (${id}, ${data.email}, ${data.name}, ${data.password_hash}, ${data.role ?? 'user'})
    `;
    return user;
  }
  memory.users.push(user);
  return user;
}

export async function updateUserMembership(userId: string, membershipType: 'individual' | 'family') {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    await pgSql`UPDATE users SET membership_type = ${membershipType} WHERE id = ${userId}`;
    return;
  }
  const u = memory.users.find((x) => x.id === userId);
  if (u) u.membership_type = membershipType;
}

// ----- Form submissions -----
export async function createFormSubmission(data: {
  user_id?: string | null;
  session_id?: string | null;
  age: number;
  medical_history: string;
  chronic: boolean;
  current_condition: string;
  other_treatments: string;
}): Promise<FormSubmission> {
  await ensureDb();
  const id = uuid();
  const row: FormSubmission = {
    id,
    user_id: data.user_id ?? null,
    session_id: data.session_id ?? null,
    age: data.age,
    medical_history: data.medical_history,
    chronic: data.chronic,
    current_condition: data.current_condition,
    other_treatments: data.other_treatments,
    created_at: new Date().toISOString(),
  };
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    await pgSql`
      INSERT INTO form_submissions (id, user_id, session_id, age, medical_history, chronic, current_condition, other_treatments)
      VALUES (${id}, ${data.user_id ?? null}, ${data.session_id ?? null}, ${data.age}, ${data.medical_history}, ${data.chronic}, ${data.current_condition}, ${data.other_treatments})
    `;
    return row;
  }
  memory.formSubmissions.push(row);
  return row;
}

export async function listFormSubmissions(): Promise<FormSubmission[]> {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const { rows } = await pgSql`SELECT * FROM form_submissions ORDER BY created_at DESC`;
    return rows as FormSubmission[];
  }
  return [...memory.formSubmissions].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

// ----- Transactions -----
export async function createTransaction(data: {
  user_id: string;
  amount_cents: number;
  currency?: string;
  type: 'registration' | 'individual' | 'family';
  status?: 'pending' | 'succeeded' | 'failed';
  stripe_payment_id?: string | null;
}): Promise<Transaction> {
  await ensureDb();
  const id = uuid();
  const row: Transaction = {
    id,
    user_id: data.user_id,
    amount_cents: data.amount_cents,
    currency: data.currency ?? 'usd',
    type: data.type,
    status: data.status ?? 'pending',
    stripe_payment_id: data.stripe_payment_id ?? null,
    created_at: new Date().toISOString(),
  };
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    await pgSql`
      INSERT INTO transactions (id, user_id, amount_cents, currency, type, status, stripe_payment_id)
      VALUES (${id}, ${data.user_id}, ${data.amount_cents}, ${data.currency ?? 'usd'}, ${data.type}, ${data.status ?? 'pending'}, ${data.stripe_payment_id ?? null})
    `;
    return row;
  }
  memory.transactions.push(row);
  return row;
}

export async function updateTransactionStatus(
  id: string,
  status: 'succeeded' | 'failed',
  stripe_payment_id?: string
) {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    await pgSql`UPDATE transactions SET status = ${status}, stripe_payment_id = ${stripe_payment_id ?? null} WHERE id = ${id}`;
    return;
  }
  const t = memory.transactions.find((x) => x.id === id);
  if (t) {
    t.status = status;
    if (stripe_payment_id) t.stripe_payment_id = stripe_payment_id;
  }
}

export async function listTransactions(filters?: {
  user_id?: string;
  type?: string;
  status?: string;
  from?: string;
  to?: string;
}): Promise<Transaction[]> {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const { rows } = await pgSql`SELECT * FROM transactions ORDER BY created_at DESC`;
    let list = rows as Transaction[];
    if (filters?.user_id) list = list.filter((t) => t.user_id === filters.user_id);
    if (filters?.type) list = list.filter((t) => t.type === filters.type);
    if (filters?.status) list = list.filter((t) => t.status === filters.status);
    if (filters?.from) list = list.filter((t) => t.created_at >= (filters.from ?? ''));
    if (filters?.to) list = list.filter((t) => t.created_at <= (filters.to ?? ''));
    return list;
  }
  let list = [...memory.transactions];
  if (filters?.user_id) list = list.filter((t) => t.user_id === filters.user_id);
  if (filters?.type) list = list.filter((t) => t.type === filters.type);
  if (filters?.status) list = list.filter((t) => t.status === filters.status);
  list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return list;
}

// ----- Admin records -----
export async function createAdminRecord(data: {
  submission_id: string;
  pictures?: string[];
  options?: string;
  treatment_notes?: string;
  testimony?: string;
}): Promise<AdminRecord> {
  const id = uuid();
  const row: AdminRecord = {
    id,
    submission_id: data.submission_id,
    pictures: data.pictures ?? [],
    options: data.options ?? '',
    treatment_notes: data.treatment_notes ?? '',
    testimony: data.testimony ?? '',
    created_at: new Date().toISOString(),
  };
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const pics = (data.pictures ?? []).join(',');
    await pgSql`
      INSERT INTO admin_records (id, submission_id, pictures, options, treatment_notes, testimony)
      VALUES (${id}, ${data.submission_id}, ${pics}, ${data.options ?? ''}, ${data.treatment_notes ?? ''}, ${data.testimony ?? ''})
    `;
    return row;
  }
  memory.adminRecords.push(row);
  return row;
}

export async function getAdminRecordBySubmissionId(submission_id: string): Promise<AdminRecord | null> {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const { rows } = await pgSql`SELECT * FROM admin_records WHERE submission_id = ${submission_id}`;
    const r = rows[0] as AdminRecord | undefined;
    if (r && typeof r.pictures === 'string') r.pictures = r.pictures ? r.pictures.split(',') : [];
    return r ?? null;
  }
  return memory.adminRecords.find((r) => r.submission_id === submission_id) ?? null;
}

export async function listAdminRecords(): Promise<AdminRecord[]> {
  if (POSTGRES_URL) {
    const { sql: pgSql } = await import('@vercel/postgres');
    const { rows } = await pgSql`SELECT * FROM admin_records ORDER BY created_at DESC`;
    return (rows as AdminRecord[]).map((r) => ({
      ...r,
      pictures: typeof r.pictures === 'string' ? (r.pictures ? r.pictures.split(',') : []) : r.pictures,
    }));
  }
  return [...memory.adminRecords].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function upsertAdminRecord(data: {
  submission_id: string;
  pictures?: string[];
  options?: string;
  treatment_notes?: string;
  testimony?: string;
}): Promise<AdminRecord> {
  const existing = await getAdminRecordBySubmissionId(data.submission_id);
  if (existing) {
    if (POSTGRES_URL) {
      const { sql: pgSql } = await import('@vercel/postgres');
      const pics = (data.pictures ?? existing.pictures).join(',');
      await pgSql`
        UPDATE admin_records SET pictures = ${pics}, options = ${data.options ?? existing.options}, treatment_notes = ${data.treatment_notes ?? existing.treatment_notes}, testimony = ${data.testimony ?? existing.testimony}
        WHERE submission_id = ${data.submission_id}
      `;
    } else {
      const r = memory.adminRecords.find((x) => x.submission_id === data.submission_id);
      if (r) {
        r.pictures = data.pictures ?? r.pictures;
        r.options = data.options ?? r.options;
        r.treatment_notes = data.treatment_notes ?? r.treatment_notes;
        r.testimony = data.testimony ?? r.testimony;
      }
    }
    return (await getAdminRecordBySubmissionId(data.submission_id))!;
  }
  return createAdminRecord(data);
}
