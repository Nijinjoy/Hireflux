import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HomeHeader } from '../../components';
import { SKILLS } from '../../config';
import { colors, fonts } from '../../theme';
import type { Mode, User } from '../../types';

type Props = {
  user: User;
  onSwitchMode: (mode: Mode) => void;
  onSignOut: () => void;
};

export function CustomerHomeScreen({ user, onSwitchMode, onSignOut }: Props) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <HomeHeader
          name={user.name}
          mode="customer"
          subtitle="What do you need help with today?"
          onSwitchMode={onSwitchMode}
          onSignOut={onSignOut}
        />

        <Text style={styles.section}>Services</Text>
        <View style={styles.grid}>
          {SKILLS.map(skill => (
            <View key={skill} style={styles.service}>
              <View style={styles.serviceIcon}>
                <Text style={styles.serviceInitial}>{skill[0]}</Text>
              </View>
              <Text style={styles.serviceName}>{skill}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>Your bookings</Text>
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptyText}>
            Pick a service above to book your first pro.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 32,
  },
  section: {
    marginTop: 28,
    marginBottom: 12,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.teal900,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  service: {
    width: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  serviceIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint100,
  },
  serviceInitial: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.teal700,
  },
  serviceName: {
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  empty: {
    padding: 20,
    borderRadius: 18,
    alignItems: 'center',
    backgroundColor: colors.mint100,
  },
  emptyTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.teal900,
  },
  emptyText: {
    marginTop: 4,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
});
