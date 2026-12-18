import { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton, Chip, ChipGroup, PrimaryButton } from '../../components';
import { EXPERIENCE, SKILLS } from '../../config';
import { colors, fonts } from '../../theme';

type Props = {
  loading?: boolean;
  error?: string;
  onBack?: () => void;
  onSubmit?: (profile: { skills: string[]; experience: string }) => void;
};

/**
 * Adds a worker profile to an existing account. No phone or OTP needed:
 * the user is already signed in with the same number.
 */
export function BecomeWorkerScreen({
  loading,
  error,
  onBack,
  onSubmit,
}: Props) {
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState<string>();
  const canSubmit = skills.length > 0 && !!experience;

  const toggleSkill = (skill: string) =>
    setSkills(list =>
      list.includes(skill) ? list.filter(s => s !== skill) : [...list, skill],
    );

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <BackButton onPress={onBack} />

        <Text style={styles.title}>Become a worker</Text>
        <Text style={styles.subtitle}>
          Your account is ready. Add your work details to start using Worker
          mode with the same number.
        </Text>

        <Text style={styles.groupLabel}>Your skills</Text>
        <ChipGroup>
          {SKILLS.map(skill => (
            <Chip
              key={skill}
              label={skill}
              selected={skills.includes(skill)}
              onPress={() => toggleSkill(skill)}
            />
          ))}
        </ChipGroup>

        <Text style={styles.groupLabel}>Experience</Text>
        <ChipGroup>
          {EXPERIENCE.map(exp => (
            <Chip
              key={exp}
              label={exp}
              selected={experience === exp}
              onPress={() => setExperience(exp)}
            />
          ))}
        </ChipGroup>

        <View style={styles.spacer} />

        {!!error && <Text style={styles.error}>{error}</Text>}
        <PrimaryButton
          title="Create worker profile"
          onPress={() =>
            canSubmit && experience && onSubmit?.({ skills, experience })
          }
          disabled={!canSubmit}
          loading={loading}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundImage: `linear-gradient(180deg, ${colors.warmWhite} 0%, ${colors.mint100} 100%)`,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    marginTop: 24,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.4,
    color: colors.teal900,
  },
  subtitle: {
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
  groupLabel: {
    marginTop: 24,
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  spacer: {
    flex: 1,
    minHeight: 32,
  },
  error: {
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.danger,
  },
});
