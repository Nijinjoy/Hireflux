import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { useSession } from '../providers';
import {
  BecomeWorkerScreen,
  CustomerHomeScreen,
  LoginScreen,
  OtpScreen,
  RegisterScreen,
  SplashScreen,
  WelcomeScreen,
  WorkerHomeScreen,
} from '../screens';
import { authService, DEMO_OTP } from '../services';
import type { Mode, RegisterInput } from '../types';

const SPLASH_MS = 2200;

type Route =
  | { name: 'splash' }
  | { name: 'welcome' }
  | { name: 'login' }
  | { name: 'register'; phone?: string }
  | {
      name: 'otp';
      phone: string;
      from: 'login' | 'register';
      /** Set when coming from Register: create/extend the account after OTP. */
      pending?: RegisterInput;
    }
  | { name: 'home' }
  | { name: 'becomeWorker' };

/**
 * Simple state-based navigation for the auth + mode flow. Swap for React
 * Navigation once there are more screens.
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
      becomeWorker: { name: 'home' },
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const target =
        route.name === 'otp' ? { name: route.from } : back[route.name];
      if (target) {
        go(target as Route);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [route]);

  const switchMode = (mode: Mode) => {
    const user = session.user;
    if (!user || mode === session.mode) {
      return;
    }
    if (mode === 'worker' && !user.worker) {
      go({ name: 'becomeWorker' });
    } else if (mode === 'customer' && !user.customer) {
      run(async () => {
        session.updateUser(await authService.addCustomerProfile(user.phone));
        session.switchMode('customer');
      });
    } else {
      session.switchMode(mode);
    }
  };

  const signOut = () => {
    session.signOut();
    go({ name: 'welcome' });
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
          onSubmit={phone =>
            run(async () => {
              await authService.sendOtp(phone);
              go({ name: 'otp', phone, from: 'login' });
            })
          }
        />
      );

    case 'register':
      return (
        <RegisterScreen
          key={route.phone ?? 'new'}
          initialPhone={route.phone}
          loading={busy}
          error={error}
          onBack={() => go({ name: 'welcome' })}
          onLogin={() => go({ name: 'login' })}
          onSubmit={form =>
            run(async () => {
              await authService.sendOtp(form.phone);
              go({
                name: 'otp',
                phone: form.phone,
                from: 'register',
                pending: form,
              });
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
              if (route.pending) {
                // Register: create the account, or add this profile to the
                // existing account with the same number.
                const user = await authService.register(route.pending);
                session.signIn(user, route.pending.mode);
                go({ name: 'home' });
              } else if (existing) {
                session.signIn(existing);
                go({ name: 'home' });
              } else {
                // New number from Login: finish sign-up.
                go({ name: 'register', phone: route.phone });
              }
            })
          }
        />
      );

    case 'becomeWorker':
      return (
        <BecomeWorkerScreen
          loading={busy}
          error={error}
          onBack={() => go({ name: 'home' })}
          onSubmit={profile =>
            run(async () => {
              const user = session.user;
              if (!user) {
                return;
              }
              session.updateUser(
                await authService.addWorkerProfile(user.phone, profile),
              );
              session.switchMode('worker');
              go({ name: 'home' });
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
      return session.mode === 'worker' ? (
        <WorkerHomeScreen
          user={user}
          onSwitchMode={switchMode}
          onSignOut={signOut}
        />
      ) : (
        <CustomerHomeScreen
          user={user}
          onSwitchMode={switchMode}
          onSignOut={signOut}
        />
      );
    }
  }
}
