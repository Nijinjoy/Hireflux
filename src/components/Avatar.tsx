import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

const GRADIENTS = [
  [colors.green500, colors.teal700],
  ['#F4A259', '#D9534F'],
  ['#5B8DEF', '#3A5BC7'],
  ['#B37FEB', '#7A4FCF'],
  ['#2DB8A8', '#14857A'],
];

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

/** Initials avatar; the colour is stable per name. */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  const [from, to] = GRADIENTS[hash % GRADIENTS.length];
  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundImage: `linear-gradient(135deg, ${from}, ${to})`,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.36 }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});
