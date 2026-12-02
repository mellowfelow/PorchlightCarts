import { hashDelete, hashGet, hashGetAll, hashSet } from './redis';

export type EnquiryType = 'contact' | 'wholesale';
export type EnquiryStatus = 'new' | 'replied' | 'closed';

export interface EnquiryReply {
  sentAt: string;
  subject: string;
  body: string;
  emailSent: boolean;
}

export interface EnquiryRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  type: EnquiryType;
  status: EnquiryStatus;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
  replies: EnquiryReply[];
}

const ENQUIRIES_HASH = 'porchlight:enquiries';

export function generateEnquiryId(type: EnquiryType): string {
  const prefix = type === 'wholesale' ? 'WHL' : 'ENQ';
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${yy}${mm}${dd}-${rand}`;
}

export async function saveEnquiry(enquiry: EnquiryRecord): Promise<EnquiryRecord> {
  await hashSet(ENQUIRIES_HASH, enquiry.id, enquiry);
  return enquiry;
}

export async function getEnquiry(id: string): Promise<EnquiryRecord | null> {
  const clean = id.trim();
  if (!clean) return null;
  return hashGet<EnquiryRecord>(ENQUIRIES_HASH, clean);
}

export async function listEnquiries(): Promise<EnquiryRecord[]> {
  const all = await hashGetAll<EnquiryRecord>(ENQUIRIES_HASH);
  return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function markEnquiryReplied(
  id: string,
  reply: { subject: string; body: string; emailSent: boolean }
): Promise<EnquiryRecord | null> {
  const existing = await getEnquiry(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const updated: EnquiryRecord = {
    ...existing,
    status: 'replied',
    updatedAt: now,
    replies: [
      ...(existing.replies || []),
      {
        sentAt: now,
        subject: reply.subject,
        body: reply.body,
        emailSent: reply.emailSent,
      },
    ],
  };
  await hashSet(ENQUIRIES_HASH, existing.id, updated);
  return updated;
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<EnquiryRecord | null> {
  const existing = await getEnquiry(id);
  if (!existing) return null;
  const updated: EnquiryRecord = {
    ...existing,
    status,
    updatedAt: new Date().toISOString(),
  };
  await hashSet(ENQUIRIES_HASH, existing.id, updated);
  return updated;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  return hashDelete(ENQUIRIES_HASH, id.trim());
}
