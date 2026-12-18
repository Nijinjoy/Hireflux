import { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HomeHeader } from '../../components';
import { colors, fonts } from '../../theme';
import type { Mode, User } from '../../types';

type Props = {
  user: User;
  onSwitchMode: (mode: Mode) => void;
  onSignOut: () => void;
};

const STATS = [
  { label: 'Jobs done', value: '0' },
  { label: 'Earnings', value: '₹0' },
  { label: 'Rating', value: '–' },
];

export function WorkerHomeScreen({ user, onSwitchMode, onSignOut }: Props) {
  const [online, setOnline] = useState(false);
  const worker = user.worker;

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
          mode="worker"
          subtitle="Ready to take jobs near you?"
          onSwitchMode={onSwitchMode}
          onSignOut={onSignOut}
        />

        {worker && !worker.verified && (
          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>Verification pending</Text>
            <Text style={styles.bannerText}>
              Add your ID proof so customers can book you. We'll review it
              within 24 hours.
            </Text>
          </View>
        )}

        <View style={[styles.card, styles.availability]}>
          <View style={styles.availabilityText}>
            <Text style={styles.cardTitle}>
              {online ? "You're online" : "You're offline"}
            </Text>
            <Text style={styles.muted}>
              {online
                ? 'You will get job requests nearby.'
                : 'Go online to start getting job requests.'}
            </Text>
          </View>
          <Switch
            value={online}
            onValueChange={setOnline}
            trackColor={{ true: colors.green500, false: colors.border }}
            thumbColor={colors.white}
          />
        </View>

        <View style={styles.stats}>
          {STATS.map(s => (
            <View key={s.label} style={[styles.card, styles.stat]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.muted}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>Your skills</Text>
        <View style={styles.skills}>
          {worker?.skills.map(skill => (
            <View key={skill} style={styles.skill}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
          {!!worker?.experience && (
            <View style={[styles.skill, styles.experience]}>
              <Text style={styles.skillText}>{worker.experience}</Text>
            </View>
          )}
        </View>

        <Text style={styles.section}>Job requests</Text>
        <View style={styles.empty}>
          <Text style={styles.cardTitle}>No requests yet</Text>
          <Text style={[styles.muted, styles.center]}>
            New jobs matching your skills will show up here.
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
  banner: {
    marginTop: 20,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FFF4DC',
  },
  bannerTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: '#7A5200',
  },
  bannerText: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#7A5200',
  },
  card: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.white,
    boxShadow: '0 4px 14px rgba(14, 94, 87, 0.07)',
  },
  availability: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  availabilityText: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.teal900,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  center: {
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.teal900,
  },
  section: {
    marginTop: 28,
    marginBottom: 12,
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.teal900,
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.mint100,
  },
  experience: {
    backgroundColor: colors.mint200,
  },
  skillText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.teal700,
  },
  empty: {
    padding: 20,
    borderRadius: 18,
    alignItems: 'center',
    backgroundColor: colors.mint100,
  },
});
