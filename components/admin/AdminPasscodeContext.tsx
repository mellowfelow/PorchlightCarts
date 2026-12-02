'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

interface AdminPasscodeContextValue {
  passcode: string | null;
  setPasscode: (code: string | null) => void;
  signOut: () => void;
  adminFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const AdminPasscodeContext = createContext<AdminPasscodeContextValue | null>(null);

/**
 * Holds admin passcode strictly in React memory (never localStorage or sessionStorage)
 * and injects X-Admin-Passcode automatically on all admin API calls.
 */
export function AdminPasscodeProvider({ children }: { children: React.ReactNode }) {
  const [passcode, setPasscodeState] = useState<string | null>(null);

  const setPasscode = useCallback((code: string | null) => {
    setPasscodeState(code ? code.trim() : null);
  }, []);

  const signOut = useCallback(() => {
    setPasscodeState(null);
  }, []);

  const adminFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers || {});
      if (passcode) {
        headers.set('X-Admin-Passcode', passcode);
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        setPasscodeState(null);
      }
      return res;
    },
    [passcode]
  );

  const value = useMemo(
    () => ({ passcode, setPasscode, signOut, adminFetch }),
    [passcode, setPasscode, signOut, adminFetch]
  );

  return (
    <AdminPasscodeContext.Provider value={value}>
      {children}
    </AdminPasscodeContext.Provider>
  );
}

export function useAdminPasscode(): AdminPasscodeContextValue {
  const ctx = useContext(AdminPasscodeContext);
  if (!ctx) throw new Error('useAdminPasscode must be used within AdminPasscodeProvider');
  return ctx;
}
