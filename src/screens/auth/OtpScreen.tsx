import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton, PrimaryButton } from '../../components';
import { colors, fonts } from '../../theme';

const LENGTH = 6;
const RESEND_SECONDS = 30;

type Props = {
  phone: string;
  loading?: boolean;
  error?: string;
  /** Shown under the code boxes, e.g. the demo code. */
  hint?: string;
  onBack?: () => void;
  onVerify?: (code: string) => void;
  onResend?: () => void;
};

const formatPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

export function OtpScreen({
  phone,
  loading,
  error,
  hint,
  onBack,
  onVerify,
  onResend,
}: Props) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds === 0) {
      return;
    }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // Clear the boxes after a wrong code so the user can retype.
  useEffect(() => {
    if (error) {
      setCode('');
    }
  }, [error]);

  const complete = code.length === LENGTH;

  const change = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, LENGTH);
    setCode(digits);
    if (digits.length === LENGTH) {
      onVerify?.(digits);
    }
  };

  const resend = () => {
    setSeconds(RESEND_SECONDS);
    setCode('');
    onResend?.();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <BackButton onPress={onBack} />

          <Text style={styles.title}>Verify your number</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to{' '}
            <Text style={styles.phone}>{formatPhone(phone)}</Text>
          </Text>

          <Pressable
            style={styles.boxes}
            onPress={() => inputRef.current?.focus()}
            accessibilityLabel="One-time code"
          >
            {Array.from({ length: LENGTH }, (_, i) => {
              const active = i === code.length && !loading;
              return (
                <View
                  key={i}
                  style={[
                    styles.box,
                    active && styles.boxActive,
                    !!error && styles.boxError,
                  ]}
                >
                  <Text style={styles.digit}>{code[i] ?? ''}</Text>
                </View>
              );
            })}
          </Pressable>

          {/* Hidden input that drives the boxes. */}
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={change}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={LENGTH}
            autoFocus
            style={styles.hidden}
          />

          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!hint && !error && <Text style={styles.hint}>{hint}</Text>}

          <View style={styles.resendRow}>
            {seconds > 0 ? (
              <Text style={styles.muted}>
                Resend code in 0:{String(seconds).padStart(2, '0')}
              </Text>
            ) : (
              <Pressable onPress={resend} hitSlop={8}>
                <Text style={styles.link}>Resend code</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.spacer} />

          <PrimaryButton
            title="Verify"
            onPress={() => complete && onVerify?.(code)}
            disabled={!complete}
            loading={loading}
          />
          <View style={styles.bottomGap} />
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
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
  phone: {
    fontFamily: fonts.semiBold,
    color: colors.teal900,
  },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
  },
  box: {
    width: 48,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  boxActive: {
    borderColor: colors.teal500,
  },
  boxError: {
    borderColor: colors.danger,
  },
  digit: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.teal900,
  },
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  error: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.danger,
  },
  hint: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
  resendRow: {
    marginTop: 20,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textMuted,
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.green500,
  },
  spacer: {
    flex: 1,
  },
  bottomGap: {
    height: 16,
  },
});
