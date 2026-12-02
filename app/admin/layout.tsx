import type { Metadata } from 'next';
import { AdminPasscodeProvider } from '@/components/admin/AdminPasscodeContext';
import PasscodeGate from '@/components/admin/PasscodeGate';
import AdminNav from '@/components/admin/AdminNav';

export const metadata: Metadata = {
  title: 'Reply Portal Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminPasscodeProvider>
      <PasscodeGate>
        <div className="min-h-screen bg-[#FAFAF7] text-[#161B18]">
          <AdminNav />
          <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">{children}</main>
        </div>
      </PasscodeGate>
    </AdminPasscodeProvider>
  );
}
