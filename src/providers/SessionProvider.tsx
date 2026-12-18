import { createContext, useContext, useMemo, useState } from 'react';
import type { Mode, User } from '../types';

type Session = {
  user: User | null;
  /** Fixed for the whole session; sign out to use the other mode. */
  mode: Mode;
  signIn: (user: User, mode: Mode) => void;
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
        setMode(m);
        setUser(u);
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
