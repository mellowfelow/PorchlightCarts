import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { getOrder, markOrderSent } from '@/lib/orderStore';
import { parsePaymentDetail } from '@/lib/order';
import { customerPaymentDetailsEmail } from '@/lib/emailTemplates';
import { getDestinationEmail, sendMail } from '@/lib/mailer';
import { getBaseUrl } from '@/lib/site';
import { waPaymentDetailsLink, waPaymentDetailsMessage } from '@/lib/whatsapp';

const SendPaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  rawDetail: z.string().trim().min(4, 'Paste the real payment detail before sending.').max(4000),
  customNote: z.string().trim().max(1500).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = SendPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const order = await getOrder(parsed.data.orderId);
    if (!order) {
      return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
    }

    const parsedFields = parsePaymentDetail(parsed.data.rawDetail);
    if (parsedFields.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Could not extract any payment fields from the input.' },
        { status: 400 }
      );
    }

    const emailPayload = customerPaymentDetailsEmail({
      order,
      parsedFields,
      customNote: parsed.data.customNote,
    });

    const mailRes = await sendMail({
      to: order.customer.email,
      replyTo: getDestinationEmail('order'),
      ...emailPayload,
    });

    const updatedOrder = await markOrderSent(order.id, {
      rawDetail: parsed.data.rawDetail,
      parsedFields,
      customNote: parsed.data.customNote,
      emailSent: mailRes.sent,
    });

    const baseUrl = getBaseUrl();
    const paymentPageUrl = `${baseUrl}/order/payment-details/?order=${encodeURIComponent(order.id)}`;
    const confirmPageUrl = `${baseUrl}/order/confirm-payment/?order=${encodeURIComponent(order.id)}`;

    const waParams = {
      orderId: order.id,
      customerName: order.customer.name,
      amount: order.total,
      paymentMethod: order.paymentMethod,
      rawDetail: parsed.data.rawDetail,
      customNote: parsed.data.customNote,
      paymentPageUrl,
      confirmPageUrl,
    };

    return NextResponse.json({
      ok: true,
      order: updatedOrder,
      parsedFields,
      emailSent: mailRes.sent,
      mailReason: mailRes.reason,
      paymentPageUrl,
      confirmPageUrl,
      waMessage: waPaymentDetailsMessage(waParams),
      waLink: waPaymentDetailsLink(order.customer.phone, waParams),
    });
  } catch (err) {
    console.error('POST /api/admin/send-payment-email error:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to send payment details right now.' },
      { status: 500 }
    );
  }
}
