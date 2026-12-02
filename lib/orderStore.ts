import { hashDelete, hashGet, hashGetAll, hashSet } from './redis';
import type { ParsedPaymentField } from './order';

export type OrderStatus =
  | 'new'
  | 'payment_sent'
  | 'payment_confirmed'
  | 'dispatched'
  | 'cancelled';

export interface OrderItemRecord {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  selectedColor?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  channel: 'email' | 'whatsapp';
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    notes?: string;
  };
  paymentMethod: string;
  items: OrderItemRecord[];
  subtotal: number;
  discount: number;
  shipping: number;
  shippingCarrier: string;
  total: number;
  paymentDetails?: {
    rawDetail: string;
    parsedFields: ParsedPaymentField[];
    customNote?: string;
    sentAt: string;
    emailSent: boolean;
  };
  paymentConfirmation?: {
    confirmedAt: string;
    referenceNote?: string;
    receiptFilename?: string;
    receiptContentType?: string;
    receiptDataUrl?: string;
    amountReported?: number;
  };
}

const ORDERS_HASH = 'porchlight:orders';

export async function saveOrder(order: OrderRecord): Promise<OrderRecord> {
  await hashSet(ORDERS_HASH, order.id, order);
  return order;
}

export async function getOrder(orderId: string): Promise<OrderRecord | null> {
  const cleanId = orderId.trim();
  if (!cleanId) return null;
  return hashGet<OrderRecord>(ORDERS_HASH, cleanId);
}

export async function listOrders(): Promise<OrderRecord[]> {
  const all = await hashGetAll<OrderRecord>(ORDERS_HASH);
  return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function markOrderSent(
  orderId: string,
  details: {
    rawDetail: string;
    parsedFields: ParsedPaymentField[];
    customNote?: string;
    emailSent: boolean;
  }
): Promise<OrderRecord | null> {
  const existing = await getOrder(orderId);
  if (!existing) return null;
  const now = new Date().toISOString();
  const updated: OrderRecord = {
    ...existing,
    status: 'payment_sent',
    updatedAt: now,
    paymentDetails: {
      ...details,
      sentAt: now,
    },
  };
  await hashSet(ORDERS_HASH, existing.id, updated);
  return updated;
}

export async function markPaymentConfirmed(
  orderId: string,
  confirmation: {
    referenceNote?: string;
    receiptFilename?: string;
    receiptContentType?: string;
    receiptDataUrl?: string;
    amountReported?: number;
  }
): Promise<OrderRecord | null> {
  const existing = await getOrder(orderId);
  if (!existing) return null;
  const now = new Date().toISOString();
  const updated: OrderRecord = {
    ...existing,
    status: 'payment_confirmed',
    updatedAt: now,
    paymentConfirmation: {
      ...confirmation,
      confirmedAt: now,
    },
  };
  await hashSet(ORDERS_HASH, existing.id, updated);
  return updated;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<OrderRecord | null> {
  const existing = await getOrder(orderId);
  if (!existing) return null;
  const updated: OrderRecord = {
    ...existing,
    status,
    updatedAt: new Date().toISOString(),
  };
  await hashSet(ORDERS_HASH, existing.id, updated);
  return updated;
}

export async function deleteOrder(orderId: string): Promise<boolean> {
  return hashDelete(ORDERS_HASH, orderId.trim());
}
