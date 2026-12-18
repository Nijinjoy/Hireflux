import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton, PrimaryButton, TextField } from '../../components';
import { colors, fonts } from '../../theme';

type Props = {
  loading?: boolean;
  error?: string;
  onBack?: () => void;
  onRegister?: () => void;
  onSubmit?: (phone: string) => void;
};

const PHONE_RE = /^[6-9]\d{9}$/;

export function LoginScreen({
  loading,
  error,
  onBack,
  onRegister,
  onSubmit,
}: Props) {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const valid = PHONE_RE.test(phone);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <BackButton onPress={onBack} />

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Log in with your mobile number. One account works for both Customer
            and Worker mode.
          </Text>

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
            autoFocus
            error={
              touched && phone.length > 0 && !valid
                ? 'Enter a valid 10-digit mobile number'
                : error
            }
          />

          <View style={styles.spacer} />

          <PrimaryButton
            title="Send OTP"
            onPress={() => valid && onSubmit?.(phone)}
            disabled={!valid}
            loading={loading}
          />

          <Pressable onPress={onRegister} style={styles.secondary} hitSlop={8}>
            <Text style={styles.secondaryText}>
              New to Hireflux?{' '}
              <Text style={styles.link}>Create an account</Text>
            </Text>
          </Pressable>
        </View>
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
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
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
    marginBottom: 8,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
  spacer: {
    flex: 1,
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
  link: {
    fontFamily: fonts.semiBold,
    color: colors.green500,
  },
});
