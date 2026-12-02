import { NextRequest, NextResponse } from 'next/server';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { listEnquiries } from '@/lib/enquiryStore';

export async function GET(req: NextRequest) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized', needsSetup: Boolean(auth.needsSetup) },
      { status: 401 }
    );
  }
  const enquiries = await listEnquiries();
  return NextResponse.json({ ok: true, enquiries });
}
