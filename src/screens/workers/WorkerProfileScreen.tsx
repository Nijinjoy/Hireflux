import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, PrimaryButton, ScreenHeader, Stars } from '../../components';
import { workerService } from '../../services';
import { colors, fonts } from '../../theme';
import type { Review, Worker } from '../../types';

const verifiedIcon = require('../../assets/icons/verified.png');

type Props = {
  workerId: string;
  onBack: () => void;
  onBook: (workerId: string) => void;
};

const timeAgo = (t: number) => {
  const days = Math.floor((Date.now() - t) / 86400000);
  if (days < 1) {
    return 'Today';
  }
  if (days === 1) {
    return 'Yesterday';
  }
  if (days < 30) {
    return `${days} days ago`;
  }
  return `${Math.floor(days / 30)} mo ago`;
};

export function WorkerProfileScreen({ workerId, onBack, onBook }: Props) {
  const [worker, setWorker] = useState<Worker>();
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    workerService.get(workerId).then(setWorker);
    workerService.reviews(workerId).then(setReviews);
  }, [workerId]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Worker profile" onBack={onBack} />

      {!worker ? (
        <ActivityIndicator style={styles.loading} color={colors.teal500} />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            contentInsetAdjustmentBehavior="never"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.hero}>
              <Avatar name={worker.name} size={88} />
              <View style={styles.nameRow}>
                <Text style={styles.name}>{worker.name}</Text>
                {worker.verified && (
                  <Image source={verifiedIcon} style={styles.verified} />
                )}
              </View>
              <Text style={styles.muted}>
                {worker.skill} · {worker.distanceKm} km away
              </Text>
              {worker.verified && (
                <View style={styles.verifiedPill}>
                  <Text style={styles.verifiedText}>ID verified</Text>
                </View>
              )}
            </View>

            <View style={[styles.card, styles.stats]}>
              <Stat value={`★ ${worker.rating.toFixed(1)}`} label="Rating" />
              <View style={styles.statDivider} />
              <Stat value={String(worker.jobsDone)} label="Jobs done" />
              <View style={styles.statDivider} />
              <Stat value={worker.experience} label="Experience" />
            </View>

            <Text style={styles.section}>About</Text>
            <Text style={styles.body}>{worker.about}</Text>

            <Text style={styles.section}>Skills</Text>
            <View style={styles.tags}>
              {worker.skills.map(s => (
                <View key={s} style={styles.tag}>
                  <Text style={styles.tagText}>{s}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.section}>Languages</Text>
            <Text style={styles.body}>{worker.languages.join(', ')}</Text>

            <View style={styles.reviewsHead}>
              <Text style={styles.section}>Reviews</Text>
              <Text style={styles.muted}>{worker.reviewCount} total</Text>
            </View>
            {reviews.map(r => (
              <View key={r.id} style={[styles.card, styles.review]}>
                <View style={styles.reviewTop}>
                  <Avatar name={r.author} size={34} />
                  <View style={styles.reviewWho}>
                    <Text style={styles.reviewAuthor}>{r.author}</Text>
                    <Stars value={r.rating} size={12} />
                  </View>
                  <Text style={styles.muted}>{timeAgo(r.createdAt)}</Text>
                </View>
                {!!r.comment && <Text style={styles.body}>{r.comment}</Text>}
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <View>
              <Text style={styles.price}>₹{worker.ratePerHour}/hr</Text>
              <Text style={styles.muted}>+ ₹49 visit charge</Text>
            </View>
            <PrimaryButton
              title="Book now"
              onPress={() => onBook(worker.id)}
              style={styles.bookButton}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
    paddingTop: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.teal900,
  },
  verified: {
    width: 20,
    height: 20,
    tintColor: colors.green500,
  },
  verifiedPill: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: colors.mint100,
  },
  verifiedText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.teal700,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  card: {
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 14,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.teal900,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 32,
    backgroundColor: colors.border,
  },
  section: {
    marginTop: 22,
    marginBottom: 8,
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.teal900,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.mint100,
  },
  tagText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.teal700,
  },
  reviewsHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  review: {
    gap: 8,
    marginBottom: 10,
    padding: 14,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewWho: {
    flex: 1,
  },
  reviewAuthor: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.teal900,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  price: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.teal900,
  },
  bookButton: {
    flex: 1,
  },
});
