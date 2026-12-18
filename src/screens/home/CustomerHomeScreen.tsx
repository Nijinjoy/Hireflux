import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  HomeHeader,
  SearchBar,
  StatusPill,
  WorkerCard,
} from '../../components';
import { SKILLS } from '../../config';
import { bookingService, isActive, workerService } from '../../services';
import { colors, fonts } from '../../theme';
import type { Booking, User, Worker } from '../../types';

type Props = {
  user: User;
  onSearch: () => void;
  onOpenSkill: (skill: string) => void;
  onSeeAllWorkers: () => void;
  onOpenWorker: (id: string) => void;
  onOpenBooking: (id: string) => void;
};

export function CustomerHomeScreen({
  user,
  onSearch,
  onOpenSkill,
  onSeeAllWorkers,
  onOpenWorker,
  onOpenBooking,
}: Props) {
  const [top, setTop] = useState<Worker[]>([]);
  const [active, setActive] = useState<Booking>();

  useEffect(() => {
    workerService
      .list({ sort: 'rating' })
      .then(list => setTop(list.slice(0, 6)));
  }, []);

  // Latest active booking, kept live for the status pill.
  useEffect(() => {
    let live = true;
    const load = () =>
      bookingService
        .list(user.phone)
        .then(list => live && setActive(list.find(isActive)));
    load();
    const t = setInterval(load, 3000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [user.phone]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <HomeHeader
          name={user.name}
          mode="customer"
          subtitle="What do you need help with today?"
        />

        <View style={styles.search}>
          <SearchBar
            placeholder="Search for a service or worker"
            onPress={onSearch}
          />
        </View>

        {active && (
          <Pressable
            onPress={() => onOpenBooking(active.id)}
            style={({ pressed }) => [styles.active, pressed && styles.pressed]}
          >
            <Avatar name={active.workerName} size={44} />
            <View style={styles.activeInfo}>
              <Text style={styles.activeTitle}>{active.workerName}</Text>
              <Text style={styles.activeMeta}>
                {active.skill} · {active.dayLabel}, {active.slot}
              </Text>
            </View>
            <View style={styles.activeRight}>
              <StatusPill status={active.status} />
              <Text style={styles.track}>Track ›</Text>
            </View>
          </Pressable>
        )}

        <Text style={styles.section}>Services</Text>
        <View style={styles.grid}>
          {SKILLS.map(skill => (
            <Pressable
              key={skill}
              onPress={() => onOpenSkill(skill)}
              style={({ pressed }) => [
                styles.service,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              <View style={styles.serviceIcon}>
                <Text style={styles.serviceInitial}>{skill[0]}</Text>
              </View>
              <Text style={styles.serviceName}>{skill}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.section}>Top rated near you</Text>
          <Text onPress={onSeeAllWorkers} style={styles.seeAll}>
            See all
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
          contentContainerStyle={styles.topList}
        >
          {top.map(w => (
            <WorkerCard
              key={w.id}
              worker={w}
              compact
              onPress={() => onOpenWorker(w.id)}
            />
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
  },
  search: {
    marginTop: 18,
  },
  pressed: {
    opacity: 0.85,
  },
  active: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.mint200,
    backgroundColor: colors.white,
  },
  activeInfo: {
    flex: 1,
  },
  activeTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  activeMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  activeRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  track: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.green500,
  },
  section: {
    marginTop: 26,
    marginBottom: 12,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.teal900,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  seeAll: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.green500,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  service: {
    width: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  serviceIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint100,
  },
  serviceInitial: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.teal700,
  },
  serviceName: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  bleed: {
    marginHorizontal: -24,
  },
  topList: {
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
});
