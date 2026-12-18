import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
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
  PrimaryButton,
  ScreenHeader,
  StatusPill,
} from '../../components';
import {
  bookingService,
  etaMinutes,
  isActive,
  TRACK_STEPS,
} from '../../services';
import { colors, fonts } from '../../theme';
import type { Booking } from '../../types';

const phoneIcon = require('../../assets/icons/phone.png');
const chatIcon = require('../../assets/icons/tab-messages.png');
const pinIcon = require('../../assets/icons/pin.png');
const clockIcon = require('../../assets/icons/clock.png');

const HEADLINE: Record<Booking['status'], string> = {
  requested: 'Waiting for the worker to accept',
  accepted: 'Booking confirmed',
  on_the_way: 'Worker is on the way',
  arrived: 'Worker has arrived',
  in_progress: 'Work in progress',
  completed: 'Job completed',
  cancelled: 'Booking cancelled',
};

type Props = {
  bookingId: string;
  onBack: () => void;
  onReview: (bookingId: string) => void;
};

export function TrackBookingScreen({ bookingId, onBack, onReview }: Props) {
  const [booking, setBooking] = useState<Booking>();
  const [cancelling, setCancelling] = useState(false);

  // Poll for status changes while the booking is active.
  useEffect(() => {
    let live = true;
    const load = () =>
      bookingService.get(bookingId).then(b => live && setBooking(b));
    load();
    const t = setInterval(load, 1000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [bookingId]);

  if (!booking) {
    return (
      <SafeAreaView style={styles.screen}>
        <ScreenHeader title="Track booking" onBack={onBack} />
        <ActivityIndicator style={styles.loading} color={colors.teal500} />
      </SafeAreaView>
    );
  }

  const stepIndex = TRACK_STEPS.findIndex(s => s.status === booking.status);
  const eta = etaMinutes(booking);
  const canCancel =
    booking.status === 'requested' || booking.status === 'accepted';

  const cancel = () =>
    Alert.alert('Cancel booking?', `${booking.workerName} will be notified.`, [
      { text: 'Keep booking', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: async () => {
          setCancelling(true);
          setBooking(await bookingService.cancel(booking.id));
          setCancelling(false);
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Track booking" onBack={onBack} />

      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        {/* Status / ETA card (map placeholder until a maps SDK is added). */}
        <View style={styles.map}>
          <View style={styles.road} />
          <View style={[styles.pin, styles.pinWorker]}>
            <Avatar name={booking.workerName} size={34} />
          </View>
          <View style={[styles.pin, styles.pinHome]}>
            <Image source={pinIcon} style={styles.homeIcon} />
          </View>
          <View style={styles.mapLabel}>
            <Text style={styles.headline}>{HEADLINE[booking.status]}</Text>
            {eta > 0 && booking.status === 'on_the_way' ? (
              <Text style={styles.eta}>Arriving in ~{eta} min</Text>
            ) : (
              <StatusPill status={booking.status} />
            )}
          </View>
        </View>

        <View style={[styles.card, styles.workerRow]}>
          <Avatar name={booking.workerName} size={48} />
          <View style={styles.flex}>
            <Text style={styles.workerName}>{booking.workerName}</Text>
            <Text style={styles.muted}>{booking.skill}</Text>
          </View>
          {isActive(booking) && (
            <>
              <IconButton
                icon={chatIcon}
                label="Message"
                onPress={() => Alert.alert('Chat', 'Messaging is coming soon.')}
              />
              <IconButton
                icon={phoneIcon}
                label="Call"
                onPress={() => Linking.openURL('tel:+910000000000')}
              />
            </>
          )}
        </View>

        {booking.status !== 'cancelled' && (
          <View style={[styles.card, styles.timeline]}>
            {TRACK_STEPS.map((s, i) => {
              const done = i <= stepIndex;
              const current = i === stepIndex;
              const last = i === TRACK_STEPS.length - 1;
              return (
                <View key={s.status} style={styles.step}>
                  <View style={styles.stepRail}>
                    <View
                      style={[
                        styles.dot,
                        done && styles.dotDone,
                        current && styles.dotCurrent,
                      ]}
                    >
                      {done && <View style={styles.tick} />}
                    </View>
                    {!last && (
                      <View
                        style={[styles.line, i < stepIndex && styles.lineDone]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      done && styles.stepLabelDone,
                      current && styles.stepLabelCurrent,
                    ]}
                  >
                    {s.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <View style={[styles.card, styles.details]}>
          <Detail
            icon={clockIcon}
            text={`${booking.dayLabel}, ${booking.slot}`}
          />
          <Detail icon={pinIcon} text={booking.address} />
          {!!booking.notes && (
            <Text style={styles.notes}>“{booking.notes}”</Text>
          )}
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.muted}>Estimated total</Text>
            <Text style={styles.total}>₹{booking.estimate}</Text>
          </View>
        </View>

        <Text style={styles.demo}>
          Demo: status moves forward automatically.
        </Text>
      </ScrollView>

      {(canCancel || (booking.status === 'completed' && !booking.reviewed)) && (
        <View style={styles.footer}>
          {booking.status === 'completed' ? (
            <PrimaryButton
              title={`Rate ${booking.workerName.split(' ')[0]}`}
              onPress={() => onReview(booking.id)}
            />
          ) : (
            <Pressable
              onPress={cancel}
              disabled={cancelling}
              style={styles.cancel}
              accessibilityRole="button"
            >
              {cancelling ? (
                <ActivityIndicator color={colors.danger} />
              ) : (
                <Text style={styles.cancelText}>Cancel booking</Text>
              )}
            </Pressable>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: number;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.iconButton}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
    >
      <Image source={icon} style={styles.iconButtonImage} />
    </Pressable>
  );
}

function Detail({ icon, text }: { icon: number; text: string }) {
  return (
    <View style={styles.detail}>
      <Image source={icon} style={styles.detailIcon} />
      <Text style={styles.detailText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  loading: {
    marginTop: 40,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
  },
  map: {
    height: 190,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundImage: `linear-gradient(160deg, ${colors.mint200} 0%, ${colors.mint100} 60%, #DCEFF3 100%)`,
  },
  road: {
    position: 'absolute',
    left: '14%',
    right: '16%',
    top: 44,
    height: 76,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 40,
    borderColor: colors.teal500,
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  pin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.white,
    boxShadow: '0 4px 12px rgba(14, 94, 87, 0.2)',
  },
  pinWorker: {
    left: 30,
    top: 26,
    padding: 3,
  },
  pinHome: {
    right: '9%',
    top: 104,
    width: 40,
    height: 40,
  },
  homeIcon: {
    width: 22,
    height: 22,
    tintColor: colors.danger,
  },
  mapLabel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    gap: 4,
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.94)',
  },
  headline: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  eta: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.teal500,
  },
  card: {
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
  },
  workerName: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint100,
  },
  iconButtonImage: {
    width: 20,
    height: 20,
    tintColor: colors.teal700,
  },
  timeline: {
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  step: {
    flexDirection: 'row',
    gap: 12,
  },
  stepRail: {
    alignItems: 'center',
    width: 20,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    borderColor: colors.green500,
    backgroundColor: colors.green500,
  },
  dotCurrent: {
    boxShadow: '0 0 0 5px rgba(45, 184, 115, 0.2)',
  },
  tick: {
    width: 8,
    height: 5,
    marginTop: -2,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.white,
    transform: [{ rotate: '-45deg' }],
  },
  line: {
    width: 2,
    height: 22,
    backgroundColor: colors.border,
  },
  lineDone: {
    backgroundColor: colors.green500,
  },
  stepLabel: {
    flex: 1,
    lineHeight: 20,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.placeholder,
  },
  stepLabelDone: {
    color: colors.textMuted,
  },
  stepLabelCurrent: {
    fontFamily: fonts.semiBold,
    color: colors.teal900,
  },
  details: {
    gap: 10,
    padding: 16,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  detailIcon: {
    width: 18,
    height: 18,
    marginTop: 1,
    tintColor: colors.teal500,
  },
  detailText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.teal900,
  },
  notes: {
    fontFamily: fonts.regular,
    fontSize: 13,
    fontStyle: 'italic',
    color: colors.textMuted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.teal900,
  },
  demo: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.placeholder,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  cancel: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cancelText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.danger,
  },
});
