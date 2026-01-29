import { NextRequest, NextResponse } from 'next/server';
import { destroySession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  await destroySession();
  const url = new URL(request.url);
  return NextResponse.redirect(url.origin + '/');
}
