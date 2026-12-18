import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BackButton,
  Chip,
  ChipGroup,
  PrimaryButton,
  TextField,
} from '../../components';
import { EXPERIENCE, SKILLS } from '../../config';
import { colors, fonts } from '../../theme';
import type { Mode } from '../../types';

export type ProfileDetails = {
  name: string;
  email: string;
  /** Worker mode only. */
  skills: string[];
  /** Worker mode only. */
  experience?: string;
};

type Props = {
  mode: Mode;
  loading?: boolean;
  error?: string;
  onBack?: () => void;
  onSubmit?: (details: ProfileDetails) => void;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Second sign-up step, shown after the phone number is verified. */
export function ProfileDetailsScreen({
  mode,
  loading,
  error,
  onBack,
  onSubmit,
}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState<string>();

  const isWorker = mode === 'worker';
  const canSubmit =
    name.trim().length >= 2 &&
    (email.length === 0 || EMAIL_RE.test(email)) &&
    (!isWorker || (skills.length > 0 && !!experience));

  const toggleSkill = (skill: string) =>
    setSkills(list =>
      list.includes(skill) ? list.filter(s => s !== skill) : [...list, skill],
    );

  const submit = () => {
    if (canSubmit) {
      onSubmit?.({
        name: name.trim(),
        email: email.trim(),
        skills: isWorker ? skills : [],
        experience: isWorker ? experience : undefined,
      });
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
        >
          <BackButton onPress={onBack} />

          <View style={styles.verified}>
            <View style={styles.verifiedDot} />
            <Text style={styles.verifiedText}>Number verified</Text>
          </View>

          <Text style={styles.title}>Tell us about you</Text>
          <Text style={styles.subtitle}>
            {isWorker
              ? 'Customers will see this on your worker profile.'
              : 'Pros will see your name when you book them.'}
          </Text>

          <TextField
            label="Full name"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            autoFocus
          />

          <TextField
            label="Email"
            optional
            value={email}
            onChangeText={setEmail}
            onBlur={() => setEmailTouched(true)}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            error={
              emailTouched && email.length > 0 && !EMAIL_RE.test(email)
                ? 'Enter a valid email address'
                : undefined
            }
          />

          {isWorker && (
            <>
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
            </>
          )}

          <View style={styles.spacer} />

          {!!error && <Text style={styles.error}>{error}</Text>}
          <PrimaryButton
            title="Create account"
            onPress={submit}
            disabled={!canSubmit}
            loading={loading}
          />
          <View style={styles.bottomGap} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundImage: `linear-gradient(180deg, ${colors.warmWhite} 0%, ${colors.mint100} 100%)`,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.mint200,
  },
  verifiedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.green500,
  },
  verifiedText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.teal700,
  },
  title: {
    marginTop: 14,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.4,
    color: colors.teal900,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 4,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
  groupLabel: {
    marginTop: 18,
    marginBottom: 8,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  spacer: {
    flex: 1,
    minHeight: 28,
  },
  error: {
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.danger,
  },
  bottomGap: {
    height: 16,
  },
});
