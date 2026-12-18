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
  ModeSwitch,
  PrimaryButton,
  TextField,
} from '../../components';
import { colors, fonts } from '../../theme';
import type { Mode } from '../../types';

type Props = {
  initialMode?: Mode;
  loading?: boolean;
  error?: string;
  onBack?: () => void;
  onLogin?: () => void;
  /** Phone-first sign-up: details are collected after OTP. */
  onSubmit?: (phone: string, mode: Mode) => void;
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

export function RegisterScreen({
  initialMode = 'customer',
  loading,
  error,
  onBack,
  onLogin,
  onSubmit,
}: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState(false);

  const valid = PHONE_RE.test(phone);
  const canSubmit = valid && agreed;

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

          <Text style={styles.title}>{COPY[mode].title}</Text>
          <Text style={styles.subtitle}>{COPY[mode].subtitle}</Text>

          <View style={styles.switch}>
            <ModeSwitch mode={mode} onChange={setMode} />
          </View>

          <TextField
            label="Mobile number"
            prefix="+91"
            value={phone}
            onChangeText={t => setPhone(t.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => setTouched(true)}
            placeholder="98765 43210"
            keyboardType="number-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={10}
            error={
              touched && phone.length > 0 && !valid
                ? 'Enter a valid 10-digit mobile number'
                : error
            }
          />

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

          <PrimaryButton
            title="Send OTP"
            onPress={() => canSubmit && onSubmit?.(phone, mode)}
            disabled={!canSubmit}
            loading={loading}
          />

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
