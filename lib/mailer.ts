import nodemailer, { type Transporter } from 'nodemailer';
import { Resend } from 'resend';
import { SITE } from './site';

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

export interface SendMailResult {
  sent: boolean;
  provider: 'smtp' | 'resend' | 'none';
  reason?: string;
  messageId?: string;
}

let cachedSmtpTransport: Transporter | null = null;
let cachedResendClient: Resend | null = null;

function getSmtpTransport(): Transporter | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return null;

  if (!cachedSmtpTransport) {
    const port = Number(process.env.SMTP_PORT || 587);
    cachedSmtpTransport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return cachedSmtpTransport;
}

function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  if (!cachedResendClient) {
    cachedResendClient = new Resend(key);
  }
  return cachedResendClient;
}

export function isMailerConfigured(): boolean {
  if (SITE.forms.provider === 'resend') {
    return Boolean(process.env.RESEND_API_KEY?.trim());
  }
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

/**
 * Lazy singleton mailer (WebForge Rule 10):
 * SMTP (nodemailer) is default; Resend is opt-in.
 * Returns { sent: false } when credentials are pending — never crashes checkout.
 */
export async function sendMail(input: SendMailInput): Promise<SendMailResult> {
  const from =
    process.env.SMTP_FROM?.trim() || `${SITE.name} <${SITE.contact.email}>`;

  try {
    if (SITE.forms.provider === 'resend') {
      const resend = getResendClient();
      if (!resend) {
        return { sent: false, provider: 'none', reason: 'RESEND_API_KEY not configured' };
      }
      const res = await resend.emails.send({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        replyTo: input.replyTo,
        attachments: input.attachments?.map((a) => ({
          filename: a.filename,
          content: a.content,
        })),
      });
      return {
        sent: !res.error,
        provider: 'resend',
        messageId: res.data?.id,
        reason: res.error?.message,
      };
    }

    const transport = getSmtpTransport();
    if (!transport) {
      return { sent: false, provider: 'none', reason: 'SMTP credentials pending' };
    }

    const info = await transport.sendMail({
      from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
      attachments: input.attachments,
    });

    return {
      sent: true,
      provider: 'smtp',
      messageId: info.messageId,
    };
  } catch (err) {
    return {
      sent: false,
      provider: SITE.forms.provider,
      reason: err instanceof Error ? err.message : 'Mail delivery failed',
    };
  }
}

export function getDestinationEmail(kind: 'contact' | 'order' | 'wholesale'): string {
  if (kind === 'order') {
    return process.env.ORDER_EMAIL?.trim() || SITE.contact.orderEmail || SITE.contact.email;
  }
  if (kind === 'wholesale') {
    return process.env.WHOLESALE_EMAIL?.trim() || SITE.contact.wholesaleEmail || SITE.contact.email;
  }
  return process.env.CONTACT_EMAIL?.trim() || SITE.contact.email;
}
