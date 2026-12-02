import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkAdminPasscode } from '@/lib/adminAuth';
import { getEnquiry, markEnquiryReplied } from '@/lib/enquiryStore';
import { customerEnquiryReplyEmail } from '@/lib/emailTemplates';
import { getDestinationEmail, sendMail } from '@/lib/mailer';
import { waEnquiryReplyLink, waEnquiryReplyMessage } from '@/lib/whatsapp';

const ReplyEnquirySchema = z.object({
  enquiryId: z.string().trim().min(1),
  subject: z.string().trim().min(2).max(200),
  body: z.string().trim().min(4).max(5000),
});

export async function POST(req: NextRequest) {
  const auth = await checkAdminPasscode(req);
  if (!auth.authorized) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const raw = await req.json();
    const parsed = ReplyEnquirySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid reply input.' },
        { status: 400 }
      );
    }

    const enquiry = await getEnquiry(parsed.data.enquiryId);
    if (!enquiry) {
      return NextResponse.json({ ok: false, error: 'Enquiry not found.' }, { status: 404 });
    }

    const emailPayload = customerEnquiryReplyEmail({
      enquiry,
      subject: parsed.data.subject,
      body: parsed.data.body,
    });

    const mailRes = await sendMail({
      to: enquiry.email,
      replyTo: getDestinationEmail(enquiry.type),
      ...emailPayload,
    });

    const updated = await markEnquiryReplied(enquiry.id, {
      subject: parsed.data.subject,
      body: parsed.data.body,
      emailSent: mailRes.sent,
    });

    const waParams = {
      enquiryId: enquiry.id,
      customerName: enquiry.name,
      subject: parsed.data.subject,
      body: parsed.data.body,
    };

    return NextResponse.json({
      ok: true,
      enquiry: updated,
      emailSent: mailRes.sent,
      mailReason: mailRes.reason,
      waMessage: waEnquiryReplyMessage(waParams),
      waLink: enquiry.phone ? waEnquiryReplyLink(enquiry.phone, waParams) : null,
    });
  } catch (err) {
    console.error('POST /api/admin/reply-enquiry error:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to send enquiry reply right now.' },
      { status: 500 }
    );
  }
}
