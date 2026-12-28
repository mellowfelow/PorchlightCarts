import { SITE, type PaymentMethodConfig } from './site';

export interface ParsedPaymentField {
  label: string;
  value: string;
}

export function money(amount: number): string {
  const { code, locale } = SITE.reply.currency;
  return new Intl.NumberFormat(locale || 'en-US', {
    style: 'currency',
    currency: code || 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function paymentMethodParts(methodId: string): PaymentMethodConfig {
  const found = SITE.reply.paymentMethods.find(
    (m) => m.id === methodId || m.label.toLowerCase() === methodId.toLowerCase()
  );
  return found || SITE.reply.paymentMethods[0];
}

export function dueTodayAmount(
  total: number,
  paymentMethodId: string
): { amount: number; isInstallment: boolean; label: string } {
  const method = paymentMethodParts(paymentMethodId);
  if (method.id === 'pay-in-4') {
    const first = Math.round((total / 4) * 100) / 100;
    return {
      amount: first,
      isInstallment: true,
      label: 'First Installment Due Today (25%)',
    };
  }
  return {
    amount: total,
    isInstallment: false,
    label: 'Exact Amount Due',
  };
}

export function isSafeHttpUrl(value: string): boolean {
  const trimmed = (value || '').trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Single source of truth for payment terms across emails, WhatsApp, composer preview, and customer page.
 */
export function paymentTermsLines(orderId: string, paymentMethodId: string): string[] {
  const method = paymentMethodParts(paymentMethodId);
  const lines = [
    `Reference Order #${orderId} in the payment memo or note so our accounting desk matches it immediately.`,
    `Inventory pricing and freight slot quotes are held for ${SITE.reply.paymentHoldHours} hours from issuance.`,
    SITE.reply.dispatchLogisticsLine,
  ];
  if (method.id === 'crypto') {
    lines.unshift('Your 10% cryptocurrency discount is already reflected in the total due.');
  } else if (method.id === 'pay-in-4') {
    lines.unshift('First installment (25%) reserves your cart; remaining 3 equal installments are billed every 4 weeks.');
  }
  return lines;
}

export function paymentTermsHtml(orderId: string, paymentMethodId: string): string {
  const lines = paymentTermsLines(orderId, paymentMethodId);
  return `<ul style="margin:0;padding-left:18px;color:#3f4742;font-size:13px;line-height:1.6;">${lines
    .map((line) => `<li style="margin-bottom:6px;">${escapeHtml(line)}</li>`)
    .join('')}</ul>`;
}

export function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Flexible Payment Detail Parser (WebForge v11.1):
 * Admin pastes one raw block of real payment instructions (bank transfer, Zelle, Cash App,
 * Apple Pay, Chime, crypto wallet, or Pay-in-4 link). Auto-splits into individually copyable fields.
 */
export function parsePaymentDetail(rawText: string): ParsedPaymentField[] {
  const text = (rawText || '').trim();
  if (!text) return [];

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const fields: ParsedPaymentField[] = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/^[-•*]\s+/, '').trim();
    if (!line) continue;

    // 1. Check standalone URL FIRST so "https://..." is never mis-split on "https:"
    if (/^https?:\/\//i.test(line)) {
      fields.push({ label: 'Payment Link', value: line });
      continue;
    }

    // 2. Match "Label: Value" (guard against scheme-like colons)
    const colonMatch = line.match(/^([^:]{2,46}):\s+(.+)$/) || line.match(/^([A-Za-z][^:]{1,45}):(\S.*)$/);
    if (colonMatch && !/^https?$/i.test(colonMatch[1].trim())) {
      const label = colonMatch[1].trim();
      const value = colonMatch[2].trim();
      if (label && value) {
        fields.push({ label, value });
        continue;
      }
    }

    // 3. Match "Label - Value" or "Label – Value" (requires spaces around dash so hyphenated words stay intact)
    const dashMatch = line.match(/^([A-Za-z][^-–—]{1,42})\s+[-–—]\s+(.+)$/);
    if (dashMatch) {
      const label = dashMatch[1].trim();
      const value = dashMatch[2].trim();
      if (label && value) {
        fields.push({ label, value });
        continue;
      }
    }

    // 4. Auto-detect common standalone formats when admin pastes raw values without labels
    if (/^\$[a-zA-Z0-9._-]{2,32}$/.test(line)) {
      fields.push({ label: 'Cashtag / Chime Sign', value: line });
    } else if (/^@[a-zA-Z0-9._-]{2,32}$/.test(line)) {
      fields.push({ label: 'Payment Handle', value: line });
    } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(line)) {
      fields.push({ label: 'Recipient Email', value: line });
    } else if (/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,62}$/.test(line)) {
      fields.push({ label: 'BTC Wallet Address', value: line });
    } else if (/^0x[a-fA-F0-9]{40}$/.test(line)) {
      fields.push({ label: 'ERC-20 / ETH Address', value: line });
    } else if (/^T[A-Za-z1-9]{33}$/.test(line)) {
      fields.push({ label: 'TRC-20 (USDT) Address', value: line });
    } else if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(line) && /[A-Z]/.test(line) && /[a-z]/.test(line) && /\d/.test(line)) {
      fields.push({ label: 'Wallet Address', value: line });
    } else if (/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(line.replace(/\s+/g, ''))) {
      fields.push({ label: 'IBAN', value: line });
    } else if (/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(line)) {
      fields.push({ label: 'SWIFT / BIC Code', value: line });
    } else if (/^\+?\d[\d\s\-().]{8,18}\d$/.test(line)) {
      fields.push({ label: 'Phone Number', value: line });
    } else if (/^\d{9}$/.test(line)) {
      fields.push({ label: 'Routing Number', value: line });
    } else if (/^\d{10,17}$/.test(line)) {
      fields.push({ label: 'Account Number', value: line });
    } else {
      fields.push({
        label: fields.length === 0 ? 'Payment Detail' : `Detail ${fields.length + 1}`,
        value: line,
      });
    }
  }

  return fields;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${SITE.reply.orderPrefix}-${yy}${mm}${dd}-${rand}`;
}
