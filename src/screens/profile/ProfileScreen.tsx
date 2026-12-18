import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';
import type { Mode, User } from '../../types';

type Props = {
  user: User;
  mode: Mode;
  onSignOut: () => void;
};

const formatPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

export function ProfileScreen({ user, mode, onSignOut }: Props) {
  const other = mode === 'worker' ? 'Customer' : 'Worker';
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Profile</Text>

        <View style={[styles.card, styles.userCard]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(user.name)}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.muted}>{formatPhone(user.phone)}</Text>
            {!!user.email && <Text style={styles.muted}>{user.email}</Text>}
          </View>
        </View>

        <Text style={styles.section}>Signed in as</Text>
        <View style={[styles.card, styles.modeCard]}>
          <Text style={styles.modeName}>
            {mode === 'worker' ? 'Worker' : 'Customer'}
          </Text>
          <Text style={styles.muted}>
            To use {other} mode, sign out and log in as {other}.
          </Text>
        </View>

        <Text style={styles.section}>Your profiles</Text>
        <View style={styles.card}>
          <Row
            label="Customer"
            value={user.customer ? 'Active' : 'Not set up'}
            active={!!user.customer}
          />
          <View style={styles.divider} />
          <Row
            label="Worker"
            value={
              user.worker
                ? `${user.worker.skills.join(', ')} · ${user.worker.experience}`
                : 'Not set up'
            }
            active={!!user.worker}
          />
        </View>

        <Pressable
          onPress={onSignOut}
          style={styles.signOut}
          accessibilityRole="button"
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  active,
}: {
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text
        style={[styles.rowValue, active && styles.rowValueOn]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  title: {
    marginTop: 16,
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.teal900,
  },
  card: {
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 18,
    padding: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: `linear-gradient(135deg, ${colors.green500}, ${colors.teal700})`,
  },
  avatarText: {
    fontFamily: fonts.semiBold,
    fontSize: 20,
    color: colors.white,
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.teal900,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  section: {
    marginTop: 26,
    marginBottom: 10,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  rowLabel: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.teal900,
  },
  rowValue: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  rowValueOn: {
    color: colors.teal500,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
    backgroundColor: colors.border,
  },
  modeCard: {
    padding: 16,
    gap: 2,
  },
  modeName: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.teal900,
  },
  signOut: {
    alignItems: 'center',
    marginTop: 28,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  signOutText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.danger,
  },
});
