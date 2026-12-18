import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
  ModeSwitch,
  PrimaryButton,
  TextField,
} from '../../components';
import { EXPERIENCE, SKILLS } from '../../config';
import { colors, fonts } from '../../theme';
import type { Mode, RegisterInput } from '../../types';

type Props = {
  initialMode?: Mode;
  /** Pre-filled when coming from Login with a new number. */
  initialPhone?: string;
  loading?: boolean;
  error?: string;
  onBack?: () => void;
  onLogin?: () => void;
  onSubmit?: (form: RegisterInput) => void;
};

const COPY: Record<Mode, { title: string; subtitle: string }> = {
  customer: {
    title: 'Create your account',
    subtitle: 'Book trusted local pros in just a few taps.',
  },
  worker: {
    title: 'Join as a worker',
    subtitle: 'Get job requests from customers near you.',
  },
};

const PHONE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterScreen({
  initialMode = 'customer',
  initialPhone = '',
  loading,
  error,
  onBack,
  onLogin,
  onSubmit,
}: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState<string>();
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState({ phone: false, email: false });

  const phoneError =
    touched.phone && phone.length > 0 && !PHONE_RE.test(phone)
      ? 'Enter a valid 10-digit mobile number'
      : undefined;
  const emailError =
    touched.email && email.length > 0 && !EMAIL_RE.test(email)
      ? 'Enter a valid email address'
      : undefined;

  const canSubmit =
    name.trim().length >= 2 &&
    PHONE_RE.test(phone) &&
    (email.length === 0 || EMAIL_RE.test(email)) &&
    (mode === 'customer' || (skills.length > 0 && !!experience)) &&
    agreed;

  const toggleSkill = (skill: string) =>
    setSkills(list =>
      list.includes(skill) ? list.filter(s => s !== skill) : [...list, skill],
    );

  const submit = () => {
    if (canSubmit) {
      onSubmit?.({
        mode,
        name: name.trim(),
        phone,
        email: email.trim(),
        skills: mode === 'worker' ? skills : [],
        experience: mode === 'worker' ? experience : undefined,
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

          <View style={styles.switch}>
            <ModeSwitch mode={mode} onChange={setMode} />
          </View>

          <Text style={styles.title}>{COPY[mode].title}</Text>
          <Text style={styles.subtitle}>{COPY[mode].subtitle}</Text>

          <TextField
            label="Full name"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
          />

          <TextField
            label="Mobile number"
            prefix="+91"
            value={phone}
            onChangeText={t => setPhone(t.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => setTouched(s => ({ ...s, phone: true }))}
            placeholder="98765 43210"
            keyboardType="number-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={10}
            error={phoneError}
          />

          <TextField
            label="Email"
            optional
            value={email}
            onChangeText={setEmail}
            onBlur={() => setTouched(s => ({ ...s, email: true }))}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            error={emailError}
          />

          {mode === 'worker' && (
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

          <Pressable
            onPress={() => setAgreed(a => !a)}
            style={styles.terms}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreed }}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxOn]}>
              {agreed && <View style={styles.tick} />}
            </View>
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.link}>Terms of Service</Text>{' '}
              and <Text style={styles.link}>Privacy Policy</Text>
            </Text>
          </Pressable>

          <View style={styles.spacer} />

          {!!error && <Text style={styles.error}>{error}</Text>}
          <PrimaryButton
            title="Continue"
            onPress={submit}
            disabled={!canSubmit}
            loading={loading}
          />
          <Text style={styles.hint}>
            We'll send a one-time code to verify your number.
          </Text>

          <Pressable onPress={onLogin} style={styles.secondary} hitSlop={8}>
            <Text style={styles.secondaryText}>
              Already have an account? <Text style={styles.link}>Log in</Text>
            </Text>
          </Pressable>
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
    paddingBottom: 8,
  },
  switch: {
    marginTop: 20,
  },
  title: {
    marginTop: 20,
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
  terms: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 20,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    borderColor: colors.teal700,
    backgroundColor: colors.teal700,
  },
  tick: {
    width: 10,
    height: 6,
    marginTop: -2,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.white,
    transform: [{ rotate: '-45deg' }],
  },
  termsText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
  },
  link: {
    fontFamily: fonts.semiBold,
    color: colors.green500,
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
  hint: {
    marginTop: 10,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  secondary: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  secondaryText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
  },
});
