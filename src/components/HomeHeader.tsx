import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { Mode } from '../types';
import { ModeSwitch } from './ModeSwitch';

const markImage = require('../assets/brand/hireflux-mark-512.png');

type Props = {
  name: string;
  mode: Mode;
  subtitle: string;
  onSwitchMode: (mode: Mode) => void;
  onSignOut: () => void;
};

export function HomeHeader({
  name,
  mode,
  subtitle,
  onSwitchMode,
  onSignOut,
}: Props) {
  const first = name.split(' ')[0];
  return (
    <View>
      <View style={styles.top}>
        <Image source={markImage} style={styles.mark} />
        <Pressable onPress={onSignOut} hitSlop={8} accessibilityRole="button">
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>

      <Text style={styles.greeting}>Hi, {first} 👋</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      <View style={styles.switch}>
        <ModeSwitch mode={mode} onChange={onSwitchMode} captions={false} />
      </View>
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
  signOut: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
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
  switch: {
    marginTop: 18,
  },
});
