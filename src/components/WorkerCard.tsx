import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { Worker } from '../types';
import { Avatar } from './Avatar';
import { RatingBadge } from './Stars';

const verifiedIcon = require('../assets/icons/verified.png');
const pinIcon = require('../assets/icons/pin.png');

type Props = {
  worker: Worker;
  onPress: () => void;
  /** Narrow card for horizontal lists. */
  compact?: boolean;
};

export function WorkerCard({ worker, onPress, compact }: Props) {
  if (compact) {
    return (
      <Pressable onPress={onPress} style={[styles.card, styles.compact]}>
        <Avatar name={worker.name} size={52} />
        <Text style={styles.compactName} numberOfLines={1}>
          {worker.name}
        </Text>
        <Text style={styles.muted}>{worker.skill}</Text>
        <View style={styles.compactRating}>
          <RatingBadge rating={worker.rating} />
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        styles.row,
        pressed && styles.pressed,
      ]}
    >
      <Avatar name={worker.name} size={56} />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {worker.name}
          </Text>
          {worker.verified && (
            <Image source={verifiedIcon} style={styles.verified} />
          )}
        </View>
        <Text style={styles.muted}>
          {worker.skill} · {worker.experience}
        </Text>
        <View style={styles.metaRow}>
          <RatingBadge rating={worker.rating} count={worker.reviewCount} />
          <View style={styles.meta}>
            <Image source={pinIcon} style={styles.metaIcon} />
            <Text style={styles.muted}>{worker.distanceKm} km</Text>
          </View>
        </View>
      </View>
      <View style={styles.price}>
        <Text style={styles.priceValue}>₹{worker.ratePerHour}</Text>
        <Text style={styles.muted}>/hr</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  pressed: {
    opacity: 0.85,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  verified: {
    width: 16,
    height: 16,
    tintColor: colors.green500,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  metaIcon: {
    width: 13,
    height: 13,
    tintColor: colors.textMuted,
  },
  price: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.teal700,
  },
  compact: {
    width: 136,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  compactName: {
    marginTop: 10,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.teal900,
  },
  compactRating: {
    marginTop: 6,
  },
});
