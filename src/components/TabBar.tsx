import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

export type TabItem<K extends string> = {
  key: K;
  label: string;
  icon: ImageSourcePropType;
};

type Props<K extends string> = {
  tabs: TabItem<K>[];
  active: K;
  onChange: (key: K) => void;
};

/** Bottom tab bar. */
export function TabBar<K extends string>({ tabs, active, onChange }: Props<K>) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}
      accessibilityRole="tablist"
    >
      {tabs.map(tab => {
        const on = tab.key === active;
        const tint = on ? colors.teal700 : colors.placeholder;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tab.label}
          >
            <View style={[styles.pill, on && styles.pillOn]}>
              <Image
                source={tab.icon}
                style={[styles.icon, { tintColor: tint }]}
              />
            </View>
            <Text style={[styles.label, on && styles.labelOn]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: 8,
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    boxShadow: '0 -6px 20px rgba(14, 94, 87, 0.06)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  pill: {
    width: 56,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillOn: {
    backgroundColor: colors.mint100,
  },
  icon: {
    width: 22,
    height: 22,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.placeholder,
  },
  labelOn: {
    fontFamily: fonts.semiBold,
    color: colors.teal700,
  },
});
