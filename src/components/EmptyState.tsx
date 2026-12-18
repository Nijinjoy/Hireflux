import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { colors, fonts } from '../theme';

type Props = {
  icon: ImageSourcePropType;
  title: string;
  text: string;
};

export function EmptyState({ icon, title, text }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.circle}>
        <Image source={icon} style={styles.icon} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 40,
  },
  circle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint100,
  },
  icon: {
    width: 36,
    height: 36,
    tintColor: colors.teal700,
  },
  title: {
    marginTop: 18,
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.teal900,
  },
  text: {
    marginTop: 6,
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
});
