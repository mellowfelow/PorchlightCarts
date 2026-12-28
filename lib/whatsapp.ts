import { SITE } from './site';
import { dueTodayAmount, money, paymentMethodParts, paymentTermsLines } from './order';

/**
 * WhatsApp Greeting Rule (WebForge v11.1):
 * - Customer-originated messages ALWAYS open with literal `Hi Porchlight Carts,`
 * - Admin-originated messages ALWAYS open with bold `*Porchlight Carts*`
 */

export function sanitizePhoneDigits(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  // Auto-prepend US country code "1" when a 10-digit US domestic number is entered
  if (SITE.contact.countryCode === 'US' && digits.length === 10) {
    return `1${digits}`;
  }
  return digits;
}

export function waLinkTo(phoneDigits: string, message: string): string {
  const clean = sanitizePhoneDigits(phoneDigits);
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function waLink(message: string): string {
  return waLinkTo(SITE.contact.whatsappDigits, message);
}

/** Customer -> Shop general chat link */
export function waGeneralChatLink(topic?: string): string {
  const header = `🏠 *${SITE.domain}*`;
  const body = topic
    ? `${header}\n\nHi ${SITE.name}, I have a question about ${topic}.`
    : `${header}\n\nHi ${SITE.name}, I'm looking at golf carts on your website and would like help choosing a model.`;
  return waLink(body);
}

/** Customer -> Shop order submission message */
export function waOrderMessageText(params: {
  orderId: string;
  customerName: string;
  itemsSummary: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  zip: string;
  paymentMethod: string;
  address: string;
}): string {
  const method = paymentMethodParts(params.paymentMethod);
  const due = dueTodayAmount(params.total, params.paymentMethod);
  const lines = [
    `🏠 *${SITE.domain}*`,
    ``,
    `Hi ${SITE.name}, I just placed order #${params.orderId} on your website.`,
    ``,
    `Name: ${params.customerName}`,
    `Items: ${params.itemsSummary}`,
    `Subtotal: ${money(params.subtotal)}`,
  ];
  if (params.discount > 0) {
    lines.push(`Crypto Discount (10%): -${money(params.discount)}`);
  }
  lines.push(
    `Estimated Shipping (ZIP ${params.zip}): ${money(params.shipping)}`,
    `Total: ${money(params.total)}`
  );
  if (due.isInstallment) {
    lines.push(`${due.label}: ${money(due.amount)}`);
  }
  lines.push(
    `Payment Method: ${method.label}`,
    `Delivery Address: ${params.address}`,
    ``,
    `Please send the payment details when ready.`
  );
  return lines.join('\n');
}

export function waOrderLink(params: Parameters<typeof waOrderMessageText>[0]): string {
  return waLink(waOrderMessageText(params));
}

/** Customer -> Shop payment confirmation message */
export function waPaymentConfirmationLink(params: {
  orderId: string;
  customerName: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
}): string {
  const method = paymentMethodParts(params.paymentMethod);
  const due = dueTodayAmount(params.amount, params.paymentMethod);
  const lines = [
    `🏠 *${SITE.domain}*`,
    ``,
    `Hi ${SITE.name}, I have completed payment for order #${params.orderId}.`,
    `Name: ${params.customerName}`,
    `Amount Sent: ${money(due.amount)}`,
    `Method: ${method.label}`,
  ];
  if (params.reference) {
    lines.push(`Reference / Note: ${params.reference}`);
  }
  lines.push(`I have also submitted my receipt on the payment confirmation page.`);
  return waLink(lines.join('\n'));
}

/** Admin -> Customer payment details message (uses bold *Porchlight Carts* opener) */
export function waPaymentDetailsMessage(params: {
  orderId: string;
  customerName: string;
  amount: number;
  paymentMethod: string;
  rawDetail: string;
  customNote?: string;
  paymentPageUrl: string;
  confirmPageUrl: string;
}): string {
  const method = paymentMethodParts(params.paymentMethod);
  const terms = paymentTermsLines(params.orderId, params.paymentMethod);
  const due = dueTodayAmount(params.amount, params.paymentMethod);

  const lines = [
    `*${SITE.name}*`,
    `Order #${params.orderId} — Payment Details`,
    ``,
    `Hi ${params.customerName},`,
    method.opening,
  ];

  if (params.customNote?.trim()) {
    lines.push(``, params.customNote.trim());
  }

  lines.push(
    ``,
    due.isInstallment
      ? `${due.label}: ${money(due.amount)} (Order Total: ${money(params.amount)})`
      : `Amount Due: ${money(params.amount)}`,
    `Method: ${method.label}`,
    ``,
    params.rawDetail.trim(),
    ``,
    `Easy tap-to-copy payment page:`,
    params.paymentPageUrl,
    ``,
    `Upload your payment confirmation here:`,
    params.confirmPageUrl,
    ``,
    ...terms.map((t) => `• ${t}`)
  );

  return lines.join('\n');
}

export function waPaymentDetailsLink(
  customerPhone: string,
  params: Parameters<typeof waPaymentDetailsMessage>[0]
): string {
  return waLinkTo(customerPhone, waPaymentDetailsMessage(params));
}

/** Admin -> Customer enquiry reply message (uses bold *Porchlight Carts* opener) */
export function waEnquiryReplyMessage(params: {
  enquiryId: string;
  customerName: string;
  subject: string;
  body: string;
}): string {
  return [
    `*${SITE.name}*`,
    `Re: ${params.subject} (#${params.enquiryId})`,
    ``,
    `Hi ${params.customerName},`,
    params.body.trim(),
    ``,
    `Reply right here or email ${SITE.contact.email} if you need anything else.`,
  ].join('\n');
}

export function waEnquiryReplyLink(
  customerPhone: string,
  params: Parameters<typeof waEnquiryReplyMessage>[0]
): string {
  return waLinkTo(customerPhone, waEnquiryReplyMessage(params));
}
