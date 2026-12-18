import { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, EmptyState, StatusPill } from '../../components';
import { bookingService, isActive } from '../../services';
import { colors, fonts } from '../../theme';
import type { Booking, Mode } from '../../types';

const icon = require('../../assets/icons/tab-bookings.png');

type Filter = 'upcoming' | 'completed';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

const COPY: Record<Mode, { title: string; empty: Record<Filter, string> }> = {
  customer: {
    title: 'My bookings',
    empty: {
      upcoming: 'Services you book will show up here.',
      completed: 'Finished bookings will show up here.',
    },
  },
  worker: {
    title: 'My jobs',
    empty: {
      upcoming: 'Jobs you accept will show up here.',
      completed: 'Jobs you finish will show up here.',
    },
  },
};

type Props = {
  mode: Mode;
  phone: string;
  onOpenBooking?: (id: string) => void;
  onReview?: (id: string) => void;
};

export function BookingsScreen({
  mode,
  phone,
  onOpenBooking,
  onReview,
}: Props) {
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const copy = COPY[mode];

  // Customer bookings; refreshed every few seconds so statuses stay live.
  useEffect(() => {
    if (mode !== 'customer') {
      return;
    }
    let live = true;
    const load = () =>
      bookingService.list(phone).then(list => live && setBookings(list));
    load();
    const t = setInterval(load, 3000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [mode, phone]);

  const shown = bookings.filter(b =>
    filter === 'upcoming' ? isActive(b) : !isActive(b),
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>{copy.title}</Text>

      <View style={styles.filters}>
        {FILTERS.map(f => {
          const on = f.key === filter;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filter, on && styles.filterOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.filterText, on && styles.filterTextOn]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      
      <FlatList
        data={shown}
        keyExtractor={b => b.id}
        contentContainerStyle={styles.list}
        contentInsetAdjustmentBehavior="never"
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            onPress={() => onOpenBooking?.(item.id)}
            onReview={() => onReview?.(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={icon}
            title={
              filter === 'upcoming' ? 'Nothing here yet' : 'No history yet'
            }
            text={copy.empty[filter]}
          />
        }
      />
    </SafeAreaView>
  );
}

function BookingCard({
  booking,
  onPress,
  onReview,
}: {
  booking: Booking;
  onPress: () => void;
  onReview: () => void;
}) {
  const needsReview = booking.status === 'completed' && !booking.reviewed;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardTop}>
        <Avatar name={booking.workerName} size={46} />
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{booking.workerName}</Text>
          <Text style={styles.muted}>
            {booking.skill} · {booking.dayLabel}, {booking.slot}
          </Text>
        </View>
        <StatusPill status={booking.status} />
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.muted} numberOfLines={1}>
          {booking.address}
        </Text>
        <Text style={styles.amount}>₹{booking.estimate}</Text>
      </View>
      {needsReview && (
        <Pressable onPress={onReview} style={styles.rate} hitSlop={4}>
          <Text style={styles.rateText}>★ Rate this worker</Text>
        </Pressable>
      )}
      {booking.status === 'completed' && booking.reviewed && (
        <Text style={styles.reviewed}>You reviewed this booking</Text>
      )}
    </Pressable>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  title: {
    marginTop: 16,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.teal900,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  filter: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  filterOn: {
    borderColor: colors.teal700,
    backgroundColor: colors.teal700,
  },
  filterText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.teal900,
  },
  filterTextOn: {
    color: colors.white,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  pressed: {
    opacity: 0.85,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  muted: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  amount: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.teal900,
  },
  rate: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.mint100,
  },
  rateText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.teal700,
  },
  reviewed: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.green500,
  },
});
