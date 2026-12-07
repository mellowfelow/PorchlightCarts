'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { SITE } from '@/lib/site';
import { useAdminPasscode } from './AdminPasscodeContext';

export default function PasscodeGate({ children }: { children: React.ReactNode }) {
  const { passcode, setPasscode } = useAdminPasscode();
  const [inputCode, setInputCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupLocked, setSetupLocked] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/bootstrap/')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok) {
          setNeedsSetup(Boolean(data.needsSetup));
          setSetupLocked(Boolean(data.setupLocked));
        }
        setCheckingStatus(false);
      })
      .catch(() => {
        if (!active) return;
        setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (inputCode.trim().length < 6) {
      setErrorMsg('Choose an admin passcode of at least 6 characters.');
      return;
    }
    if (inputCode.trim() !== confirmCode.trim()) {
      setErrorMsg('Passcodes do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: inputCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not claim passcode.');
        setSubmitting(false);
        return;
      }
      setNeedsSetup(false);
      setPasscode(inputCode.trim());
      setInputCode('');
      setConfirmCode('');
      setSubmitting(false);
    } catch {
      setErrorMsg('Network error while setting up admin passcode.');
      setSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = inputCode.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      // Verify directly against /api/admin/orders/ (no separate /verify route)
      const res = await fetch('/api/admin/orders/', {
        headers: { 'X-Admin-Passcode': trimmed },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.setupLocked) {
          setSetupLocked(true);
        } else if (data?.needsSetup) {
          setNeedsSetup(true);
          setErrorMsg('No passcode has been configured yet. Create your first-run passcode below.');
        } else {
          setErrorMsg('Incorrect admin passcode.');
        }
        setSubmitting(false);
        return;
      }

      setPasscode(trimmed);
      setInputCode('');
      setSubmitting(false);
    } catch {
      setErrorMsg('Unable to reach server. Please try again.');
      setSubmitting(false);
    }
  }

  if (passcode) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAF7] px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#E5E3DB] bg-white shadow-sm">
        <div
          className="px-6 py-5 text-white"
          style={{ backgroundColor: SITE.reply.brand.headerDark }}
        >
          <div className="flex items-center gap-2 text-xs text-[#D6DED9]">
            <Lock className="h-3.5 w-3.5" />
            <span>Reply Portal</span>
          </div>
          <h1 className="font-display mt-1 text-xl font-semibold">{SITE.name} Admin</h1>
        </div>

        <div className="p-6">
          {checkingStatus ? (
            <p className="py-6 text-center text-sm text-[#525C55]">Checking portal status…</p>
          ) : setupLocked ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#E5E3DB] bg-[#F2F1EC] p-3.5 text-xs text-[#161B18]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A651D]" />
              <div>
                <div className="font-semibold">Admin access not yet configured</div>
                <p className="mt-1 leading-relaxed text-[#3F4742]">
                  No <code className="font-mono">ADMIN_PASSCODE</code> is set for this production
                  deployment. Set it in your Vercel project&apos;s environment variables, then
                  redeploy, to unlock the Reply Portal. Self-serve setup is disabled in production
                  for security.
                </p>
              </div>
            </div>
          ) : needsSetup ? (
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-lg border border-[#DCE5DF] bg-[#F2F6F3] p-3.5 text-xs text-[#161B18]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <div>
                  <div className="font-semibold">First-Run Admin Setup</div>
                  <p className="mt-1 leading-relaxed text-[#3F4742]">
                    No <code className="font-mono">ADMIN_PASSCODE</code> secret is set yet. Create
                    a passcode now (hashed on the server) to lock the Reply Portal, or set{' '}
                    <code className="font-mono">ADMIN_PASSCODE</code> in deployment secrets.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#525C55]">
                  New Admin Passcode (min 6 characters)
                </label>
                <input
                  required
                  type="password"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Enter a strong passcode"
                  className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#525C55]">Confirm Passcode</label>
                <input
                  required
                  type="password"
                  value={confirmCode}
                  onChange={(e) => setConfirmCode(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: SITE.reply.brand.primary }}
              >
                {submitting ? 'Saving Passcode…' : 'Set Passcode & Open Portal'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <p className="text-xs leading-relaxed text-[#525C55]">
                Enter your staff passcode to access orders, enquiries, and payment-detail
                dispatch tools.
              </p>

              <div>
                <label className="block text-xs font-medium text-[#525C55]">Admin Passcode</label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A837D]" />
                  <input
                    required
                    type="password"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    placeholder="Enter passcode"
                    className="w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] py-2.5 pl-9 pr-3 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: SITE.reply.brand.primary }}
              >
                {submitting ? 'Verifying…' : 'Unlock Reply Portal'}
              </button>
            </form>
          )}

          <div className="mt-5 border-t border-[#ECEAE3] pt-4 text-center">
            <Link href="/" className="text-xs text-[#525C55] hover:text-[#161B18]">
              ← Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
