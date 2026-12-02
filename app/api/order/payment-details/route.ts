import { NextRequest, NextResponse } from 'next/server';
import { getOrder } from '@/lib/orderStore';
import { dueTodayAmount, paymentMethodParts, paymentTermsLines } from '@/lib/order';

export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get('order')?.trim() || '';
  if (!orderId || orderId.length > 40) {
    return NextResponse.json({ ok: false, error: 'Order number is required.' }, { status: 400 });
  }

  const order = await getOrder(orderId);
  if (!order) {
    return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
  }

  const method = paymentMethodParts(order.paymentMethod);
  const dueToday = dueTodayAmount(order.total, order.paymentMethod);
  const firstName = order.customer.name.split(/\s+/)[0] || 'Customer';

  // Return only non-sensitive public payment summary (order number acts as access token)
  return NextResponse.json({
    ok: true,
    order: {
      id: order.id,
      status: order.status,
      createdAt: order.createdAt,
      customerFirstName: firstName,
      paymentMethod: order.paymentMethod,
      paymentMethodLabel: method.label,
      paymentOpening: method.opening,
      paymentClosing: method.closing,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      shippingCarrier: order.shippingCarrier,
      total: order.total,
      dueToday,
      zip: order.customer.zip,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        lineTotal: i.lineTotal,
        selectedColor: i.selectedColor,
      })),
      paymentDetails: order.paymentDetails
        ? {
            parsedFields: order.paymentDetails.parsedFields,
            customNote: order.paymentDetails.customNote,
            sentAt: order.paymentDetails.sentAt,
          }
        : null,
      paymentConfirmedAt: order.paymentConfirmation?.confirmedAt || null,
      terms: paymentTermsLines(order.id, order.paymentMethod),
    },
  });
}
