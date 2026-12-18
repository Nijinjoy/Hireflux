import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors, fonts } from '../theme';

const searchIcon = require('../assets/icons/search.png');

type Props = TextInputProps & {
  /** Render as a button (e.g. on Home) instead of an input. */
  onPress?: () => void;
};

export function SearchBar({ onPress, placeholder, ...props }: Props) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={styles.bar}
        accessibilityRole="search"
      >
        <Image source={searchIcon} style={styles.icon} />
        <Text style={styles.placeholder}>{placeholder}</Text>
      </Pressable>
    );
  }
  return (
    <View style={styles.bar}>
      <Image source={searchIcon} style={styles.icon} />
      <TextInput
        {...props}
        placeholder={placeholder}
        style={styles.input}
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.teal500}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: colors.textMuted,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.teal900,
  },
  placeholder: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.placeholder,
  },
});
