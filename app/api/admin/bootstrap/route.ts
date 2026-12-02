import { NextRequest, NextResponse } from 'next/server';
import { claimInitialAdminPasscode, getAdminAuthStatus } from '@/lib/adminAuth';

export async function GET() {
  const status = await getAdminAuthStatus();
  return NextResponse.json({ ok: true, ...status });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    const result = await claimInitialAdminPasscode(passcode);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }
}
