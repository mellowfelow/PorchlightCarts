import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Order Payment Portal',
  robots: { index: false, follow: false },
};

export default function OrderPortalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
