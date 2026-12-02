import React from 'react';

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  new: { label: 'New', className: 'text-[#9A651D] bg-[#FDF6E9] border-[#EDD8B4]' },
  payment_sent: {
    label: 'Payment Sent',
    className: 'text-[#1D4E89] bg-[#F0F6FC] border-[#C8DDF2]',
  },
  payment_confirmed: {
    label: 'Payment Confirmed',
    className: 'text-[#1B4332] bg-[#EDF5F0] border-[#C1DBC9]',
  },
  dispatched: {
    label: 'Dispatched',
    className: 'text-[#161B18] bg-[#F2F1EC] border-[#D5D2C8]',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'text-[#8B2635] bg-[#FDF2F3] border-[#F0C8CE]',
  },
  replied: {
    label: 'Replied',
    className: 'text-[#1B4332] bg-[#EDF5F0] border-[#C1DBC9]',
  },
  closed: {
    label: 'Closed',
    className: 'text-[#525C55] bg-[#F2F1EC] border-[#D5D2C8]',
  },
};

export default function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] || {
    label: status,
    className: 'text-[#525C55] bg-[#F2F1EC] border-[#D5D2C8]',
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}
