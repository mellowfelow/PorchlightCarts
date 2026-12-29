import { SITE, getBaseUrl } from './site';
import {
  dueTodayAmount,
  escapeHtml,
  isSafeHttpUrl,
  money,
  paymentMethodParts,
  paymentTermsHtml,
  type ParsedPaymentField,
} from './order';
import type { OrderRecord } from './orderStore';
import type { EnquiryRecord } from './enquiryStore';

/**
 * Light-Mode Email Shell (WebForge v11.1):
 * White card body, dark brand header band (SITE.reply.brand.headerDark),
 * near-black ink, brand color (SITE.reply.brand.primary) as accent ONLY.
 * Never dark body backgrounds (prevents Zoho/Gmail dark-mode force-inversion).
 */
function shell(params: { title: string; preheader: string; bodyHtml: string }): string {
  const { primary, headerDark } = SITE.reply.brand;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(params.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f0;color:#161b18;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4f0;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:10px;overflow:hidden;border:1px solid #e5e3db;">
          <tr>
            <td style="background-color:${headerDark};padding:24px 28px;color:#ffffff;">
              <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;color:#ffffff;">${escapeHtml(SITE.name)}</div>
              <div style="font-size:12px;color:#d6ded9;margin-top:4px;">${escapeHtml(SITE.reply.headerTagline)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;background-color:#ffffff;color:#161b18;font-size:15px;line-height:1.6;">
              ${params.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#fafaf7;border-top:1px solid #e5e3db;font-size:12px;color:#525c55;">
              <div style="font-weight:600;color:#161b18;">${escapeHtml(SITE.name)} · ${escapeHtml(SITE.contact.location)}</div>
              <div style="margin-top:4px;">Phone / WhatsApp: <a href="${escapeHtml(SITE.contact.phoneHref)}" style="color:${primary};text-decoration:none;">${escapeHtml(SITE.contact.phoneDisplay)}</a> · Email: <a href="mailto:${escapeHtml(SITE.contact.email)}" style="color:${primary};text-decoration:none;">${escapeHtml(SITE.contact.email)}</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function fieldRow(label: string, value: string): string {
  const { primary } = SITE.reply.brand;
  const renderedValue = isSafeHttpUrl(value)
    ? `<a href="${escapeHtml(value)}" style="color:${primary};text-decoration:underline;word-break:break-all;">${escapeHtml(value)}</a>`
    : escapeHtml(value);
  return `<tr>
    <td style="padding:8px 0;border-bottom:1px solid #eceae3;color:#525c55;font-size:13px;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:8px 0;border-bottom:1px solid #eceae3;color:#161b18;font-size:14px;font-weight:600;vertical-align:top;word-break:break-word;">${renderedValue}</td>
  </tr>`;
}

function buttonHtml(label: string, href: string): string {
  const { primary } = SITE.reply.brand;
  return `<div style="margin:20px 0;">
    <a href="${escapeHtml(href)}" style="display:inline-block;background-color:${primary};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:6px;">${escapeHtml(label)}</a>
  </div>`;
}

function calloutBox(innerHtml: string): string {
  return `<div style="background-color:#fafaf7;border:1px solid #e5e3db;border-radius:8px;padding:16px 18px;margin:18px 0;">${innerHtml}</div>`;
}

export function customerOrderConfirmationEmail(order: OrderRecord): {
  subject: string;
  html: string;
  text: string;
} {
  const { primary } = SITE.reply.brand;
  const method = paymentMethodParts(order.paymentMethod);
  const due = dueTodayAmount(order.total, order.paymentMethod);
  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #eceae3;font-size:14px;color:#161b18;">${escapeHtml(i.name)} × ${i.quantity}</td>
          <td align="right" style="padding:8px 0;border-bottom:1px solid #eceae3;font-size:14px;font-weight:600;color:#161b18;">${escapeHtml(money(i.lineTotal))}</td>
        </tr>`
    )
    .join('');

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:21px;color:#161b18;">Order Received — #${escapeHtml(order.id)}</h1>
    <p style="margin:0 0 16px;">Hi ${escapeHtml(order.customer.name)},</p>
    <p style="margin:0 0 16px;">Thank you for placing your order with ${escapeHtml(SITE.name)}. Our dispatch desk has logged your order and is reviewing your delivery ZIP code and selected payment method (<strong>${escapeHtml(method.label)}</strong>).</p>
    ${calloutBox(`<div style="font-size:14px;color:#161b18;"><strong>What happens next:</strong> Watch your inbox for an official payment-details email from ${escapeHtml(SITE.name)} with verified instructions and a secure tap-to-copy payment page.</div>`)}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;">
      ${itemsHtml}
      <tr>
        <td style="padding:8px 0;color:#525c55;font-size:13px;">Subtotal</td>
        <td align="right" style="padding:8px 0;font-size:14px;color:#161b18;">${escapeHtml(money(order.subtotal))}</td>
      </tr>
      ${
        order.discount > 0
          ? `<tr><td style="padding:6px 0;color:${primary};font-size:13px;">Crypto Discount (10%)</td><td align="right" style="padding:6px 0;font-size:14px;color:${primary};">-${escapeHtml(money(order.discount))}</td></tr>`
          : ''
      }
      <tr>
        <td style="padding:6px 0;color:#525c55;font-size:13px;">Shipping (${escapeHtml(order.shippingCarrier)} · ZIP ${escapeHtml(order.customer.zip)})</td>
        <td align="right" style="padding:6px 0;font-size:14px;color:#161b18;">${escapeHtml(money(order.shipping))}</td>
      </tr>
      <tr>
        <td style="padding:12px 0 4px;border-top:2px solid #161b18;font-size:15px;font-weight:700;color:#161b18;">Estimated Total</td>
        <td align="right" style="padding:12px 0 4px;border-top:2px solid #161b18;font-size:16px;font-weight:700;color:#161b18;">${escapeHtml(money(order.total))}</td>
      </tr>
      ${
        due.isInstallment
          ? `<tr><td style="padding:6px 0;color:${primary};font-size:13px;font-weight:600;">${escapeHtml(due.label)}</td><td align="right" style="padding:6px 0;font-size:14px;font-weight:700;color:${primary};">${escapeHtml(money(due.amount))}</td></tr>`
          : ''
      }
    </table>
    <p style="margin:16px 0 0;font-size:13px;color:#525c55;">Delivery Address: ${escapeHtml(`${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}`)}</p>
  `;

  const text = [
    `${SITE.name} — Order Received #${order.id}`,
    `Hi ${order.customer.name},`,
    `Thank you for your order. Watch your inbox for our official payment-details email for ${method.label}.`,
    due.isInstallment
      ? `Total: ${money(order.total)} · ${due.label}: ${money(due.amount)} (includes ${money(order.shipping)} shipping to ZIP ${order.customer.zip}).`
      : `Total: ${money(order.total)} (includes ${money(order.shipping)} shipping to ZIP ${order.customer.zip}).`,
  ].join('\n\n');

  return {
    subject: `Order #${order.id} Received — ${SITE.name}`,
    html: shell({
      title: `Order #${order.id} Received`,
      preheader: `We have received your ${SITE.name} order #${order.id}.`,
      bodyHtml,
    }),
    text,
  };
}

export function shopNewOrderEmail(order: OrderRecord): {
  subject: string;
  html: string;
  text: string;
} {
  const baseUrl = getBaseUrl();
  const method = paymentMethodParts(order.paymentMethod);
  const composerUrl = `${baseUrl}/admin/send-payment-email/?order=${encodeURIComponent(order.id)}`;
  const detailUrl = `${baseUrl}/admin/orders/${encodeURIComponent(order.id)}/`;

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:20px;color:#161b18;">New Order #${escapeHtml(order.id)} (${escapeHtml(order.channel.toUpperCase())})</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      ${fieldRow('Customer', order.customer.name)}
      ${fieldRow('Email', order.customer.email)}
      ${fieldRow('Phone / WhatsApp', order.customer.phone)}
      ${fieldRow('Address', `${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}`)}
      ${fieldRow('Payment Method', method.label)}
      ${fieldRow('Total Due', money(order.total))}
      ${fieldRow('Items', order.items.map((i) => `${i.name} ×${i.quantity}`).join(', '))}
      ${order.customer.notes ? fieldRow('Customer Notes', order.customer.notes) : ''}
    </table>
    ${buttonHtml('Send Payment Details in Reply Portal', composerUrl)}
    <p style="font-size:13px;color:#525c55;margin:0;">Or view full order record: <a href="${escapeHtml(detailUrl)}" style="color:${SITE.reply.brand.primary};">${escapeHtml(detailUrl)}</a></p>
  `;

  return {
    subject: `[New Order] #${order.id} — ${order.customer.name} (${money(order.total)})`,
    html: shell({
      title: `New Order #${order.id}`,
      preheader: `New ${order.channel} order #${order.id} for ${money(order.total)}`,
      bodyHtml,
    }),
    text: `New Order #${order.id} from ${order.customer.name} (${order.customer.email}, ${order.customer.phone}). Total: ${money(order.total)}. Open Reply Portal: ${composerUrl}`,
  };
}

export function customerPaymentDetailsEmail(params: {
  order: OrderRecord;
  parsedFields: ParsedPaymentField[];
  customNote?: string;
}): { subject: string; html: string; text: string } {
  const { order, parsedFields, customNote } = params;
  const { primary } = SITE.reply.brand;
  const baseUrl = getBaseUrl();
  const method = paymentMethodParts(order.paymentMethod);
  const due = dueTodayAmount(order.total, order.paymentMethod);
  const paymentPageUrl = `${baseUrl}/order/payment-details/?order=${encodeURIComponent(order.id)}`;
  const confirmPageUrl = `${baseUrl}/order/confirm-payment/?order=${encodeURIComponent(order.id)}`;

  const fieldsHtml = parsedFields
    .map((f) => fieldRow(f.label, f.value))
    .join('');

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:21px;color:#161b18;">Payment Details for Order #${escapeHtml(order.id)}</h1>
    <p style="margin:0 0 14px;">Hi ${escapeHtml(order.customer.name)},</p>
    <p style="margin:0 0 14px;">${escapeHtml(method.opening)}</p>
    ${customNote ? calloutBox(`<div style="font-size:14px;color:#161b18;">${escapeHtml(customNote).replace(/\n/g, '<br />')}</div>`) : ''}
    ${calloutBox(`
      <div style="font-size:12px;color:#525c55;margin-bottom:8px;">Payment Method: <strong style="color:#161b18;">${escapeHtml(method.label)}</strong> · ${escapeHtml(due.label)}: <strong style="color:#161b18;">${escapeHtml(money(due.amount))}</strong>${due.isInstallment ? ` (Order Total: ${escapeHtml(money(order.total))})` : ''}</div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        ${fieldRow('Order Reference', order.id)}
        ${fieldRow(due.label, money(due.amount))}
        ${fieldsHtml}
      </table>
    `)}
    ${buttonHtml('Open Tap-to-Copy Payment Page', paymentPageUrl)}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;">
      <tr><td style="padding:0;font-size:12px;font-weight:600;color:#525c55;text-transform:uppercase;letter-spacing:0.5px;padding-bottom:8px;">Your Order Summary</td></tr>
      ${order.items.map((i) => `<tr><td style="padding:4px 0;font-size:13px;color:#3f4742;border-bottom:1px solid #eceae3;">${escapeHtml(i.name)} × ${i.quantity}</td><td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:#161b18;border-bottom:1px solid #eceae3;">${escapeHtml(money(i.lineTotal))}</td></tr>`).join('')}
      ${order.discount > 0 ? `<tr><td style="padding:4px 0;font-size:13px;color:${primary};">Crypto Discount (10%)</td><td align="right" style="padding:4px 0;font-size:13px;color:${primary};">-${escapeHtml(money(order.discount))}</td></tr>` : ''}
      <tr><td style="padding:4px 0;font-size:13px;color:#525c55;">Shipping (${escapeHtml(order.shippingCarrier)})</td><td align="right" style="padding:4px 0;font-size:13px;color:#161b18;">${escapeHtml(money(order.shipping))}</td></tr>
      <tr><td style="padding:8px 0 4px;border-top:2px solid #161b18;font-size:14px;font-weight:700;color:#161b18;">Total</td><td align="right" style="padding:8px 0 4px;border-top:2px solid #161b18;font-size:14px;font-weight:700;color:#161b18;">${escapeHtml(money(order.total))}</td></tr>
    </table>
    <p style="margin:0 0 8px;font-size:12px;color:#525c55;">Delivery: ${escapeHtml(`${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}`)}</p>
    <p style="margin:0 0 16px;">${escapeHtml(method.closing)}</p>
    <div style="background-color:#f2f6f3;border:1px solid #c6ddd0;border-radius:8px;padding:14px 16px;margin:18px 0;">
      <div style="font-size:13px;font-weight:600;color:#161b18;">📸 After Payment</div>
      <p style="margin:6px 0 0;font-size:13px;color:#3f4742;line-height:1.5;">Please take a screenshot of your payment confirmation and upload it using the link below so we can verify and process your order promptly.</p>
    </div>
    ${buttonHtml('Upload Payment Confirmation Screenshot', confirmPageUrl)}
    <div style="margin-top:20px;padding-top:16px;border-top:1px solid #eceae3;">
      <div style="font-size:13px;font-weight:600;color:#161b18;margin-bottom:8px;">Payment &amp; Dispatch Terms</div>
      ${paymentTermsHtml(order.id, order.paymentMethod)}
    </div>
  `;

  const text = [
    `${SITE.name} — Payment Details for Order #${order.id}`,
    due.isInstallment
      ? `${due.label}: ${money(due.amount)} (Order Total: ${money(order.total)}) — ${method.label}`
      : `Amount Due: ${money(order.total)} (${method.label})`,
    ...parsedFields.map((f) => `${f.label}: ${f.value}`),
    `Tap-to-copy page: ${paymentPageUrl}`,
    `Confirm payment: ${confirmPageUrl}`,
  ].join('\n');

  return {
    subject: `Payment Details for Order #${order.id} — ${SITE.name}`,
    html: shell({
      title: `Payment Details — #${order.id}`,
      preheader: `Official ${method.shortLabel} payment instructions for Order #${order.id}`,
      bodyHtml,
    }),
    text,
  };
}

export function shopPaymentConfirmedEmail(params: {
  order: OrderRecord;
  referenceNote?: string;
  receiptFilename?: string;
}): { subject: string; html: string; text: string } {
  const baseUrl = getBaseUrl();
  const { order, referenceNote, receiptFilename } = params;
  const detailUrl = `${baseUrl}/admin/orders/${encodeURIComponent(order.id)}/`;

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:20px;color:#161b18;">Payment Receipt Uploaded — #${escapeHtml(order.id)}</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      ${fieldRow('Customer', order.customer.name)}
      ${fieldRow('Email', order.customer.email)}
      ${fieldRow('Order Total', money(order.total))}
      ${fieldRow('Payment Method', paymentMethodParts(order.paymentMethod).label)}
      ${referenceNote ? fieldRow('Customer Reference', referenceNote) : ''}
      ${receiptFilename ? fieldRow('Attached Receipt', receiptFilename) : ''}
    </table>
    ${buttonHtml('Review Order in Reply Portal', detailUrl)}
  `;

  return {
    subject: `[Payment Confirmed] Order #${order.id} — ${order.customer.name}`,
    html: shell({
      title: `Payment Confirmed #${order.id}`,
      preheader: `${order.customer.name} uploaded a payment confirmation for #${order.id}`,
      bodyHtml,
    }),
    text: `Customer ${order.customer.name} uploaded payment confirmation for Order #${order.id}. Reference: ${referenceNote || 'None'}. View order: ${detailUrl}`,
  };
}

export function shopEnquiryNotificationEmail(enquiry: EnquiryRecord): {
  subject: string;
  html: string;
  text: string;
} {
  const baseUrl = getBaseUrl();
  const replyUrl = `${baseUrl}/admin/reply-enquiry/?id=${encodeURIComponent(enquiry.id)}`;

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:20px;color:#161b18;">New ${enquiry.type === 'wholesale' ? 'Wholesale' : 'Customer'} Enquiry — #${escapeHtml(enquiry.id)}</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      ${fieldRow('Name', enquiry.name)}
      ${fieldRow('Email', enquiry.email)}
      ${enquiry.phone ? fieldRow('Phone', enquiry.phone) : ''}
      ${enquiry.company ? fieldRow('Company', enquiry.company) : ''}
      ${fieldRow('Subject', enquiry.subject)}
    </table>
    ${calloutBox(`<div style="font-size:14px;color:#161b18;white-space:pre-line;">${escapeHtml(enquiry.message)}</div>`)}
    ${buttonHtml('Reply in Admin Portal', replyUrl)}
  `;

  return {
    subject: `[Enquiry #${enquiry.id}] ${enquiry.subject} — ${enquiry.name}`,
    html: shell({
      title: `New Enquiry #${enquiry.id}`,
      preheader: `${enquiry.name}: ${enquiry.subject}`,
      bodyHtml,
    }),
    text: `New enquiry #${enquiry.id} from ${enquiry.name} (${enquiry.email}):\n\n${enquiry.message}\n\nReply: ${replyUrl}`,
  };
}

export function customerEnquiryReplyEmail(params: {
  enquiry: EnquiryRecord;
  subject: string;
  body: string;
}): { subject: string; html: string; text: string } {
  const { enquiry, subject, body } = params;
  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:20px;color:#161b18;">${escapeHtml(subject)}</h1>
    <p style="margin:0 0 14px;">Hi ${escapeHtml(enquiry.name)},</p>
    <div style="font-size:15px;color:#161b18;line-height:1.65;white-space:pre-line;">${escapeHtml(body)}</div>
    <div style="margin-top:22px;padding-top:14px;border-top:1px solid #eceae3;font-size:12px;color:#525c55;">
      Regarding your enquiry #${escapeHtml(enquiry.id)} (“${escapeHtml(enquiry.subject)}”). Reply directly to this email or call/WhatsApp ${escapeHtml(SITE.contact.phoneDisplay)}.
    </div>
  `;

  return {
    subject,
    html: shell({
      title: subject,
      preheader: body.slice(0, 110),
      bodyHtml,
    }),
    text: `Hi ${enquiry.name},\n\n${body}\n\n— ${SITE.name} (${SITE.contact.phoneDisplay})`,
  };
}
