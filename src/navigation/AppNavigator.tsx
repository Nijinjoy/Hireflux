import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { useSession } from '../providers';
import {
  BecomeWorkerScreen,
  LoginScreen,
  OtpScreen,
  ProfileDetailsScreen,
  RegisterScreen,
  SplashScreen,
  WelcomeScreen,
} from '../screens';
import { authService, DEMO_OTP } from '../services';
import type { Mode, User } from '../types';
import { MainTabs } from './MainTabs';

const SPLASH_MS = 2200;

type Route =
  | { name: 'splash' }
  | { name: 'welcome' }
  | { name: 'login' }
  | { name: 'register'; mode?: Mode }
  | {
      name: 'otp';
      phone: string;
      /** Mode the user is logging in / registering as. */
      mode: Mode;
      from: 'login' | 'register';
    }
  /** New number, already verified: collect name, email, worker details. */
  | { name: 'details'; phone: string; mode: Mode; from: 'login' | 'register' }
  /** Account exists but has no worker profile yet; not signed in until done. */
  | { name: 'becomeWorker'; user: User }
  | { name: 'home' };

/**
 * Simple state-based navigation. The mode is chosen at Login / Register and
 * stays fixed for the session: to use the other mode, sign out and log in
 * again.
 */
export function AppNavigator() {
  const session = useSession();
  const [route, setRoute] = useState<Route>({ name: 'splash' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const go = (next: Route) => {
    setError(undefined);
    setRoute(next);
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError(undefined);
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setRoute({ name: 'welcome' }), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  // Android hardware back.
  useEffect(() => {
    const back: Partial<Record<Route['name'], Route>> = {
      login: { name: 'welcome' },
      register: { name: 'welcome' },
      becomeWorker: { name: 'login' },
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const target =
        route.name === 'otp' || route.name === 'details'
          ? { name: route.from }
          : back[route.name];
      if (target) {
        go(target as Route);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [route]);

  const enter = (user: User, mode: Mode) => {
    session.signIn(user, mode);
    go({ name: 'home' });
  };

  /** Existing account logging in as `mode`. */
  const logInAs = async (user: User, mode: Mode) => {
    if (user[mode]) {
      enter(user, mode);
    } else if (mode === 'worker') {
      go({ name: 'becomeWorker', user });
    } else {
      enter(await authService.addCustomerProfile(user.phone), 'customer');
    }
  };

  const signOut = () => {
    session.signOut();
    go({ name: 'login' });
  };

  switch (route.name) {
    case 'splash':
      return <SplashScreen />;

    case 'welcome':
      return (
        <WelcomeScreen
          onGetStarted={() => go({ name: 'register' })}
          onLogin={() => go({ name: 'login' })}
        />
      );

    case 'login':
      return (
        <LoginScreen
          loading={busy}
          error={error}
          onBack={() => go({ name: 'welcome' })}
          onRegister={() => go({ name: 'register' })}
          onSubmit={(phone, mode) =>
            run(async () => {
              await authService.sendOtp(phone);
              go({ name: 'otp', phone, mode, from: 'login' });
            })
          }
        />
      );

    case 'register':
      return (
        <RegisterScreen
          key={route.mode ?? 'new'}
          initialMode={route.mode}
          loading={busy}
          error={error}
          onBack={() => go({ name: 'welcome' })}
          onLogin={() => go({ name: 'login' })}
          onSubmit={(phone, mode) =>
            run(async () => {
              await authService.sendOtp(phone);
              go({ name: 'otp', phone, mode, from: 'register' });
            })
          }
        />
      );

    case 'otp':
      return (
        <OtpScreen
          phone={route.phone}
          loading={busy}
          error={error}
          hint={`Demo: use ${DEMO_OTP}`}
          onBack={() => go({ name: route.from })}
          onResend={() => authService.sendOtp(route.phone)}
          onVerify={code =>
            run(async () => {
              const existing = await authService.verifyOtp(route.phone, code);
              if (existing) {
                // Number already has an account (from Login or Register).
                await logInAs(existing, route.mode);
              } else {
                // New number: collect the profile details next.
                go({
                  name: 'details',
                  phone: route.phone,
                  mode: route.mode,
                  from: route.from,
                });
              }
            })
          }
        />
      );

    case 'details':
      return (
        <ProfileDetailsScreen
          mode={route.mode}
          loading={busy}
          error={error}
          onBack={() =>
            go(
              route.from === 'register'
                ? { name: 'register', mode: route.mode }
                : { name: 'login' },
            )
          }
          onSubmit={details =>
            run(async () => {
              const user = await authService.register({
                ...details,
                phone: route.phone,
                mode: route.mode,
              });
              enter(user, route.mode);
            })
          }
        />
      );

    case 'becomeWorker':
      return (
        <BecomeWorkerScreen
          loading={busy}
          error={error}
          onBack={() => go({ name: 'login' })}
          onSubmit={profile =>
            run(async () => {
              const user = await authService.addWorkerProfile(
                route.user.phone,
                profile,
              );
              enter(user, 'worker');
            })
          }
        />
      );

    case 'home': {
      const user = session.user;
      if (!user) {
        return (
          <WelcomeScreen
            onGetStarted={() => go({ name: 'register' })}
            onLogin={() => go({ name: 'login' })}
          />
        );
      }
      return <MainTabs user={user} mode={session.mode} onSignOut={signOut} />;
    }
  }
}
