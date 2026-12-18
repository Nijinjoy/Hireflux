import { useEffect, useState } from 'react';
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
  ScreenHeader,
  Stars,
} from '../../components';
import { bookingService, workerService } from '../../services';
import { colors, fonts } from '../../theme';
import type { Booking } from '../../types';

const RATING_LABEL = [
  '',
  'Poor',
  'Below average',
  'Good',
  'Very good',
  'Excellent',
];

const TAGS = [
  'On time',
  'Professional',
  'Quality work',
  'Friendly',
  'Clean work',
  'Fair price',
];

type Props = {
  bookingId: string;
  authorName: string;
  onBack: () => void;
  onDone: () => void;
};

export function ReviewWorkerScreen({
  bookingId,
  authorName,
  onBack,
  onDone,
}: Props) {
  const [booking, setBooking] = useState<Booking>();
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    bookingService.get(bookingId).then(setBooking);
  }, [bookingId]);

  const toggleTag = (t: string) =>
    setTags(list =>
      list.includes(t) ? list.filter(x => x !== t) : [...list, t],
    );

  const submit = async () => {
    if (!booking || rating === 0) {
      return;
    }
    setBusy(true);
    await workerService.addReview({
      workerId: booking.workerId,
      author: authorName,
      rating,
      tags,
      comment: comment.trim(),
    });
    await bookingService.markReviewed(booking.id);
    setBusy(false);
    setSent(true);
  };

  if (!booking) {
    return (
      <SafeAreaView style={styles.screen}>
        <ScreenHeader title="Rate worker" onBack={onBack} />
        <ActivityIndicator style={styles.loading} color={colors.teal500} />
      </SafeAreaView>
    );
  }

  const first = booking.workerName.split(' ')[0];

  if (sent) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.thanks}>
          <View style={styles.thanksBadge}>
            <Text style={styles.thanksStar}>★</Text>
          </View>
          <Text style={styles.thanksTitle}>Thanks for your review!</Text>
          <Text style={styles.thanksText}>
            Your feedback helps {first} and other customers in your area.
          </Text>
        </View>
        <View style={styles.footer}>
          <PrimaryButton title="Done" onPress={onDone} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Rate worker" onBack={onBack} />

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
          <View style={styles.hero}>
            <Avatar name={booking.workerName} size={76} />
            <Text style={styles.title}>How was {first}?</Text>
            <Text style={styles.muted}>
              {booking.skill} · {booking.dayLabel}, {booking.slot}
            </Text>
          </View>

          <View style={styles.stars}>
            <Stars value={rating} size={42} onChange={setRating} />
            <Text style={styles.ratingLabel}>
              {rating ? RATING_LABEL[rating] : 'Tap a star to rate'}
            </Text>
          </View>

          {rating > 0 && (
            <>
              <Text style={styles.section}>
                {rating >= 4 ? 'What went well?' : 'What could be better?'}
              </Text>
              <ChipGroup>
                {TAGS.map(t => (
                  <Chip
                    key={t}
                    label={t}
                    selected={tags.includes(t)}
                    onPress={() => toggleTag(t)}
                  />
                ))}
              </ChipGroup>

              <Text style={styles.section}>
                Add a comment <Text style={styles.optional}>(optional)</Text>
              </Text>
              <TextInput
                value={comment}
                onChangeText={setComment}
                placeholder={`Tell others about your experience with ${first}`}
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.teal500}
                multiline
                maxLength={300}
                style={styles.comment}
              />
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Submit review"
            onPress={submit}
            disabled={rating === 0}
            loading={busy}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
  hero: {
    alignItems: 'center',
    paddingTop: 12,
  },
  title: {
    marginTop: 14,
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.teal900,
  },
  muted: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  stars: {
    alignItems: 'center',
    marginTop: 22,
    gap: 6,
  },
  ratingLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal700,
  },
  section: {
    marginTop: 24,
    marginBottom: 10,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  optional: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
  },
  comment: {
    minHeight: 100,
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
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  thanks: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  thanksBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint100,
  },
  thanksStar: {
    fontSize: 46,
    color: '#F5A623',
  },
  thanksTitle: {
    marginTop: 20,
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.teal900,
  },
  thanksText: {
    marginTop: 6,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
});
