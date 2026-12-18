import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { TabBar, type TabItem } from '../components';
import {
  BookingsScreen,
  BookWorkerScreen,
  CustomerHomeScreen,
  FindWorkersScreen,
  MessagesScreen,
  ProfileScreen,
  ReviewWorkerScreen,
  TrackBookingScreen,
  WorkerHomeScreen,
  WorkerProfileScreen,
} from '../screens';
import { colors } from '../theme';
import type { Mode, User } from '../types';

type Tab = 'home' | 'bookings' | 'messages' | 'profile';

/** Screens pushed on top of the tabs (tab bar hidden). */
type Pushed =
  | { name: 'findWorkers'; skill?: string; focusSearch?: boolean }
  | { name: 'workerProfile'; workerId: string }
  | { name: 'book'; workerId: string }
  | { name: 'track'; bookingId: string }
  | { name: 'review'; bookingId: string };

const ICONS = {
  home: require('../assets/icons/tab-home.png'),
  bookings: require('../assets/icons/tab-bookings.png'),
  messages: require('../assets/icons/tab-messages.png'),
  profile: require('../assets/icons/tab-profile.png'),
};

const tabsFor = (mode: Mode): TabItem<Tab>[] => [
  { key: 'home', label: 'Home', icon: ICONS.home },
  {
    key: 'bookings',
    label: mode === 'worker' ? 'Jobs' : 'Bookings',
    icon: ICONS.bookings,
  },
  { key: 'messages', label: 'Messages', icon: ICONS.messages },
  { key: 'profile', label: 'Profile', icon: ICONS.profile },
];

type Props = {
  user: User;
  mode: Mode;
  onSignOut: () => void;
};

/** Dashboard shown after sign-in: 4 bottom tabs plus a small screen stack. */
export function MainTabs({ user, mode, onSignOut }: Props) {
  const [tab, setTab] = useState<Tab>('home');
  const [stack, setStack] = useState<Pushed[]>([]);

  const push = (screen: Pushed) => setStack(s => [...s, screen]);
  const pop = () => setStack(s => s.slice(0, -1));
  /** Close every pushed screen and show a tab. */
  const resetTo = (next: Tab, screen?: Pushed) => {
    setTab(next);
    setStack(screen ? [screen] : []);
  };

  // Android back: pop a pushed screen, then go back to Home.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 0) {
        pop();
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [tab, stack]);

  const top = stack[stack.length - 1];
  if (top) {
    switch (top.name) {
      case 'findWorkers':
        return (
          <FindWorkersScreen
            initialSkill={top.skill}
            autoFocus={top.focusSearch}
            onBack={pop}
            onOpenWorker={workerId => push({ name: 'workerProfile', workerId })}
          />
        );
      case 'workerProfile':
        return (
          <WorkerProfileScreen
            workerId={top.workerId}
            onBack={pop}
            onBook={workerId => push({ name: 'book', workerId })}
          />
        );
      case 'book':
        return (
          <BookWorkerScreen
            workerId={top.workerId}
            customerPhone={user.phone}
            onBack={pop}
            // Booked: land on tracking; back from there goes to Bookings.
            onBooked={bookingId =>
              resetTo('bookings', { name: 'track', bookingId })
            }
          />
        );
      case 'track':
        return (
          <TrackBookingScreen
            bookingId={top.bookingId}
            onBack={pop}
            onReview={bookingId => push({ name: 'review', bookingId })}
          />
        );
      case 'review':
        return (
          <ReviewWorkerScreen
            bookingId={top.bookingId}
            authorName={user.name}
            onBack={pop}
            onDone={() => resetTo('bookings')}
          />
        );
    }
  }

  const renderTab = () => {
    switch (tab) {
      case 'home':
        return mode === 'worker' ? (
          <WorkerHomeScreen user={user} />
        ) : (
          <CustomerHomeScreen
            user={user}
            onSearch={() => push({ name: 'findWorkers', focusSearch: true })}
            onOpenSkill={skill => push({ name: 'findWorkers', skill })}
            onSeeAllWorkers={() => push({ name: 'findWorkers' })}
            onOpenWorker={workerId => push({ name: 'workerProfile', workerId })}
            onOpenBooking={bookingId => push({ name: 'track', bookingId })}
          />
        );
      case 'bookings':
        return (
          <BookingsScreen
            key={mode}
            mode={mode}
            phone={user.phone}
            onOpenBooking={bookingId => push({ name: 'track', bookingId })}
            onReview={bookingId => push({ name: 'review', bookingId })}
          />
        );
      case 'messages':
        return <MessagesScreen mode={mode} />;
      case 'profile':
        return <ProfileScreen user={user} mode={mode} onSignOut={onSignOut} />;
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.body}>{renderTab()}</View>
      <TabBar tabs={tabsFor(mode)} active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  body: {
    flex: 1,
  },
});
