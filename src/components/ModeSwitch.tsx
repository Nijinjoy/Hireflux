import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { Mode } from '../types';

const OPTIONS: { mode: Mode; label: string; hint: string }[] = [
  { mode: 'customer', label: 'Customer', hint: 'I want to hire' },
  { mode: 'worker', label: 'Worker', hint: 'I want to work' },
];

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
};

/** Compact segmented Customer / Worker switch. */
export function ModeSwitch({ mode, onChange }: Props) {
  return (
    <View style={styles.track} accessibilityRole="radiogroup">
      {OPTIONS.map(o => {
        const active = o.mode === mode;
        return (
          <Pressable
            key={o.mode}
            onPress={() => onChange(o.mode)}
            style={[styles.option, active && styles.active]}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${o.label}, ${o.hint}`}
          >
            <Text style={[styles.label, active && styles.labelOn]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 12,
    backgroundColor: colors.mint200,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 9,
  },
  active: {
    backgroundColor: colors.white,
    boxShadow: '0 2px 6px rgba(14, 94, 87, 0.12)',
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  labelOn: {
    color: colors.teal900,
  },
});
