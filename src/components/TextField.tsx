import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors, fonts } from '../theme';

type Props = TextInputProps & {
  label: string;
  optional?: boolean;
  error?: string;
  /** Fixed text before the input, e.g. "+91". */
  prefix?: string;
};

export function TextField({
  label,
  optional,
  error,
  prefix,
  onFocus,
  onBlur,
  ...props
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {optional && <Text style={styles.optional}> (optional)</Text>}
      </Text>
      <View
        style={[
          styles.box,
          focused && styles.focused,
          !!error && styles.invalid,
        ]}
      >
        {prefix && (
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>{prefix}</Text>
          </View>
        )}
        <TextInput
          {...props}
          style={styles.input}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.teal500}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: 16,
  },
  label: {
    marginBottom: 8,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.teal900,
  },
  optional: {
    fontFamily: fonts.regular,
    color: colors.textMuted,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  focused: {
    borderColor: colors.teal500,
  },
  invalid: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 16,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.teal900,
  },
  prefix: {
    height: '60%',
    justifyContent: 'center',
    paddingLeft: 16,
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  prefixText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.teal900,
  },
  error: {
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.danger,
  },
});
