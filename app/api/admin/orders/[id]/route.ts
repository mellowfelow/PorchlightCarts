import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { deleteOrder, getOrder, updateOrderStatus } from '@/lib/orderStore';

const PatchOrderSchema = z.object({
  status: z.enum(['new', 'payment_sent', 'payment_confirmed', 'dispatched', 'cancelled']),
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
  const order = await getOrder(id);
  if (!order) {
    return NextResponse.json({ ok: false, error: 'Order not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, order });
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
  const parsed = PatchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid status value.' }, { status: 400 });
  }
  const updated = await updateOrderStatus(id, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ ok: false, error: 'Order not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, order: updated });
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
  const deleted = await deleteOrder(id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: 'Order not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
