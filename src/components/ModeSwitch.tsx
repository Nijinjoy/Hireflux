import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { Mode } from '../types';

const OPTIONS: { mode: Mode; label: string; caption: string }[] = [
  { mode: 'customer', label: 'Customer', caption: 'I want to hire' },
  { mode: 'worker', label: 'Worker', caption: 'I want to work' },
];

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
  /** Show the small caption under each label. */
  captions?: boolean;
};

/** Segmented Customer / Worker switch. */
export function ModeSwitch({ mode, onChange, captions = true }: Props) {
  return (
    <View style={styles.track} accessibilityRole="radiogroup">
      {OPTIONS.map(o => {
        const active = o.mode === mode;
        return (
          <Pressable
            key={o.mode}
            onPress={() => onChange(o.mode)}
            style={[
              styles.option,
              !captions && styles.compact,
              active && styles.active,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelOn]}>
              {o.label}
            </Text>
            {captions && <Text style={styles.caption}>{o.caption}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 18,
    backgroundColor: colors.mint200,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 14,
  },
  compact: {
    paddingVertical: 8,
  },
  active: {
    backgroundColor: colors.white,
    boxShadow: '0 4px 12px rgba(14, 94, 87, 0.12)',
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.textMuted,
  },
  labelOn: {
    color: colors.teal900,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
});
