import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Chip,
  ChipGroup,
  PrimaryButton,
  RatingBadge,
  ScreenHeader,
  TextField,
} from '../../components';
import { bookingService, VISIT_FEE, workerService } from '../../services';
import { colors, fonts } from '../../theme';
import type { Worker } from '../../types';

const SLOTS = [
  { label: '9:00 AM', hour: 9 },
  { label: '11:00 AM', hour: 11 },
  { label: '1:00 PM', hour: 13 },
  { label: '3:00 PM', hour: 15 },
  { label: '5:00 PM', hour: 17 },
];

const DURATIONS = [
  { label: '1 hr', hours: 1 },
  { label: '2 hrs', hours: 2 },
  { label: '3 hrs', hours: 3 },
  { label: 'Half day', hours: 4 },
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** Next 7 days: "Today", "Tomorrow", then "Mon, 21 Dec". */
const nextDays = () =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const label =
      i === 0
        ? 'Today'
        : i === 1
        ? 'Tomorrow'
        : `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    return { label, isToday: i === 0 };
  });

type Props = {
  workerId: string;
  customerPhone: string;
  onBack: () => void;
  onBooked: (bookingId: string) => void;
};

export function BookWorkerScreen({
  workerId,
  customerPhone,
  onBack,
  onBooked,
}: Props) {
  const days = useMemo(nextDays, []);
  const [worker, setWorker] = useState<Worker>();
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string>();
  const [hours, setHours] = useState(1);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    workerService.get(workerId).then(setWorker);
  }, [workerId]);

  // Today: only slots at least an hour from now.
  const nowHour = new Date().getHours();
  const slotOpen = (hour: number) => !days[day].isToday || hour > nowHour + 1;

  // Clear a slot that is no longer valid after changing day.
  useEffect(() => {
    const s = SLOTS.find(x => x.label === slot);
    if (s && !slotOpen(s.hour)) {
      setSlot(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  const labour = (worker?.ratePerHour ?? 0) * hours;
  const total = labour + VISIT_FEE;
  const canBook = !!worker && !!slot && address.trim().length >= 5;

  const confirm = async () => {
    if (!canBook || !slot) {
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      const booking = await bookingService.create({
        workerId,
        customerPhone,
        dayLabel: days[day].label,
        slot,
        hours,
        address: address.trim(),
        notes: notes.trim(),
      });
      onBooked(booking.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not book. Try again.');
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Book worker" onBack={onBack} />

      {!worker ? (
        <ActivityIndicator style={styles.loading} color={colors.teal500} />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            contentInsetAdjustmentBehavior="never"
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.card, styles.workerRow]}>
              <Avatar name={worker.name} size={48} />
              <View style={styles.flex}>
                <Text style={styles.workerName}>{worker.name}</Text>
                <Text style={styles.muted}>
                  {worker.skill} · ₹{worker.ratePerHour}/hr
                </Text>
              </View>
              <RatingBadge rating={worker.rating} />
            </View>

            <Text style={styles.section}>Date</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              style={styles.bleed}
            >
              {days.map((d, i) => (
                <Chip
                  key={d.label}
                  label={d.label}
                  selected={day === i}
                  onPress={() => setDay(i)}
                />
              ))}
            </ScrollView>

            <Text style={styles.section}>Time</Text>
            <ChipGroup>
              {SLOTS.map(s =>
                slotOpen(s.hour) ? (
                  <Chip
                    key={s.label}
                    label={s.label}
                    selected={slot === s.label}
                    onPress={() => setSlot(s.label)}
                  />
                ) : (
                  <View key={s.label} style={styles.slotOff}>
                    <Text style={styles.slotOffText}>{s.label}</Text>
                  </View>
                ),
              )}
            </ChipGroup>

            <Text style={styles.section}>How long?</Text>
            <ChipGroup>
              {DURATIONS.map(d => (
                <Chip
                  key={d.label}
                  label={d.label}
                  selected={hours === d.hours}
                  onPress={() => setHours(d.hours)}
                />
              ))}
            </ChipGroup>

            <TextField
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="House name, street, area"
              autoComplete="street-address"
              textContentType="fullStreetAddress"
            />

            <Text style={styles.label}>
              Describe the work <Text style={styles.optional}>(optional)</Text>
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="E.g. Ceiling fan not working in bedroom"
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.teal500}
              multiline
              style={styles.notes}
            />

            <View style={[styles.card, styles.summary]}>
              <Row
                label={`Labour (${hours} hr${hours > 1 ? 's' : ''} × ₹${
                  worker.ratePerHour
                })`}
                value={`₹${labour}`}
              />
              <Row label="Visit charge" value={`₹${VISIT_FEE}`} />
              <View style={styles.divider} />
              <Row label="Estimated total" value={`₹${total}`} strong />
              <Text style={styles.small}>
                Pay the worker after the job. Final amount may change if the
                work takes longer.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            {!!error && <Text style={styles.error}>{error}</Text>}
            <PrimaryButton
              title={`Confirm booking · ₹${total}`}
              onPress={confirm}
              disabled={!canBook}
              loading={busy}
            />
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={strong ? styles.rowStrong : styles.rowLabel}>{label}</Text>
      <Text style={strong ? styles.rowStrong : styles.rowValue}>{value}</Text>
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
  },
  card: {
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  section: {
    marginTop: 22,
    marginBottom: 10,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  bleed: {
    marginHorizontal: -20,
  },
  hList: {
    gap: 8,
    paddingHorizontal: 20,
  },
  slotOff: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  slotOffText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.placeholder,
    textDecorationLine: 'line-through',
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  optional: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
  },
  notes: {
    minHeight: 88,
    padding: 14,
    paddingTop: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.teal900,
    textAlignVertical: 'top',
  },
  summary: {
    marginTop: 22,
    padding: 16,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
  },
  rowValue: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  rowStrong: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.teal900,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  small: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  error: {
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.danger,
  },
});
