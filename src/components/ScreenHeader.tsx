import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { BackButton } from './BackButton';

/** Back button + centred title for pushed screens. */
export function ScreenHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <View style={styles.row}>
      <BackButton onPress={onBack} />
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.teal900,
  },
  side: {
    width: 42,
  },
});
