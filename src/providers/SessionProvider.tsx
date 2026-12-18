import { createContext, useContext, useMemo, useState } from 'react';
import { authService } from '../services';
import type { Mode, User } from '../types';

type Session = {
  user: User | null;
  mode: Mode;
  /** Sign in and open the given mode (defaults to the account's last mode). */
  signIn: (user: User, mode?: Mode) => void;
  /** Switch mode; the caller must make sure the profile for it exists. */
  switchMode: (mode: Mode) => void;
  updateUser: (user: User) => void;
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<Mode>('customer');

  const value = useMemo<Session>(
    () => ({
      user,
      mode,
      signIn: (u, m) => {
        const next = m ?? u.lastMode;
        // Fall back to whichever profile exists.
        setMode(u[next] ? next : u.customer ? 'customer' : 'worker');
        setUser(u);
      },
      switchMode: m => {
        setMode(m);
        if (user) {
          authService.setLastMode(user.phone, m);
        }
      },
      updateUser: setUser,
      signOut: () => setUser(null),
    }),
    [user, mode],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return ctx;
}
