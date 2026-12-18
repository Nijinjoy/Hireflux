import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { Mode } from '../types';

const markImage = require('../assets/brand/hireflux-mark-512.png');

type Props = {
  name: string;
  mode: Mode;
  subtitle: string;
};

/** Greeting header with a read-only badge for the signed-in mode. */
export function HomeHeader({ name, mode, subtitle }: Props) {
  const first = name.split(' ')[0];
  return (
    <View>
      <View style={styles.top}>
        <Image source={markImage} style={styles.mark} />
        <View style={styles.badge}>
          <View style={styles.dot} />
          <Text style={styles.badgeText}>
            {mode === 'worker' ? 'Worker mode' : 'Customer mode'}
          </Text>
        </View>
      </View>

      <Text style={styles.greeting}>Hi, {first} 👋</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mark: {
    width: 34,
    height: 34,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.mint100,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.green500,
  },
  badgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.teal700,
  },
  greeting: {
    marginTop: 18,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 34,
    color: colors.teal900,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textMuted,
  },
});
