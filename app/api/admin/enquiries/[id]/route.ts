import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { deleteEnquiry, getEnquiry, updateEnquiryStatus } from '@/lib/enquiryStore';

const PatchEnquirySchema = z.object({
  status: z.enum(['new', 'replied', 'closed']),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const enquiry = await getEnquiry(id);
  if (!enquiry) {
    return NextResponse.json({ ok: false, error: 'Enquiry not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, enquiry });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Malformed JSON body.' }, { status: 400 });
  }
  const parsed = PatchEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid status' }, { status: 400 });
  }
  const updated = await updateEnquiryStatus(id, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ ok: false, error: 'Enquiry not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, enquiry: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const deleted = await deleteEnquiry(id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: 'Enquiry not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
