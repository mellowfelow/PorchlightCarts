import { NextRequest, NextResponse } from 'next/server';
import { getOrder, markPaymentConfirmed } from '@/lib/orderStore';
import { getDestinationEmail, sendMail } from '@/lib/mailer';
import { shopPaymentConfirmedEmail } from '@/lib/emailTemplates';
import { waPaymentConfirmationLink } from '@/lib/whatsapp';
import { dueTodayAmount } from '@/lib/order';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
]);
const MAX_BYTES = 6 * 1024 * 1024; // 6 MB for email attachment
const MAX_STORED_PREVIEW_BYTES = 1.5 * 1024 * 1024; // 1.5 MB cap for Redis/local inline preview

function detectSafeReceiptMime(buf: Buffer, declaredType: string): string | null {
  if (buf.length < 4) return null;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  // HEIC / ISO BMFF ftyp box
  if (
    buf.length >= 12 &&
    buf.subarray(4, 8).toString('ascii') === 'ftyp' &&
    declaredType === 'image/heic'
  ) {
    return 'image/heic';
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const orderId = String(formData.get('orderId') || '').trim();
    const referenceNote = String(formData.get('referenceNote') || '').trim().slice(0, 500);
    const file = formData.get('receipt');

    if (!orderId) {
      return NextResponse.json({ ok: false, error: 'Order number is required.' }, { status: 400 });
    }

    const existing = await getOrder(orderId);
    if (!existing) {
      return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
    }

    let attachment:
      | { filename: string; content: Buffer; contentType: string }
      | undefined;
    let receiptDataUrl: string | undefined;

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { ok: false, error: 'Receipt file must be 6 MB or smaller.' },
          { status: 400 }
        );
      }
      if (file.type && !ALLOWED_MIME.has(file.type)) {
        return NextResponse.json(
          { ok: false, error: 'Please upload a PNG, JPG, WebP, HEIC, or PDF receipt.' },
          { status: 400 }
        );
      }
      const bytes = await file.arrayBuffer();
      const buf = Buffer.from(bytes);
      const detectedMime = detectSafeReceiptMime(buf, file.type);
      if (!detectedMime) {
        return NextResponse.json(
          { ok: false, error: 'Unrecognized file format. Please upload a valid PNG, JPG, WebP, or PDF receipt.' },
          { status: 400 }
        );
      }
      const safeFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'receipt.jpg';
      attachment = {
        filename: safeFilename,
        content: buf,
        contentType: detectedMime,
      };
      if (buf.length <= MAX_STORED_PREVIEW_BYTES && detectedMime !== 'image/heic') {
        receiptDataUrl = `data:${detectedMime};base64,${buf.toString('base64')}`;
      }
    } else if (!referenceNote) {
      return NextResponse.json(
        { ok: false, error: 'Please attach a payment screenshot or provide a transaction reference.' },
        { status: 400 }
      );
    }

    const due = dueTodayAmount(existing.total, existing.paymentMethod);

    const updated = await markPaymentConfirmed(existing.id, {
      referenceNote: referenceNote || undefined,
      receiptFilename: attachment?.filename,
      receiptContentType: attachment?.contentType,
      receiptDataUrl,
      amountReported: due.amount,
    });

    const emailPayload = shopPaymentConfirmedEmail({
      order: updated || existing,
      referenceNote: referenceNote || undefined,
      receiptFilename: attachment?.filename,
    });

    const mailRes = await sendMail({
      to: getDestinationEmail('order'),
      replyTo: existing.customer.email,
      ...emailPayload,
      attachments: attachment ? [attachment] : undefined,
    });

    const waUrl = waPaymentConfirmationLink({
      orderId: existing.id,
      customerName: existing.customer.name,
      amount: existing.total,
      paymentMethod: existing.paymentMethod,
      reference: referenceNote || attachment?.filename,
    });

    return NextResponse.json({
      ok: true,
      orderId: existing.id,
      emailSent: mailRes.sent,
      waUrl,
    });
  } catch (err) {
    console.error('POST /api/order/confirm-payment error:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to process receipt right now. Please try again.' },
      { status: 500 }
    );
  }
}
