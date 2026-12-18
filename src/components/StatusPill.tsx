import { StyleSheet, Text, View } from 'react-native';
import { STATUS_LABEL } from '../services';
import { colors, fonts } from '../theme';
import type { BookingStatus } from '../types';

const TONES: Record<BookingStatus, { bg: string; fg: string }> = {
  requested: { bg: '#FFF4DC', fg: '#8A5A00' },
  accepted: { bg: colors.mint100, fg: colors.teal700 },
  on_the_way: { bg: '#E3EEFF', fg: '#2C5BB8' },
  arrived: { bg: '#E3EEFF', fg: '#2C5BB8' },
  in_progress: { bg: colors.mint200, fg: colors.teal700 },
  completed: { bg: colors.mint100, fg: colors.green500 },
  cancelled: { bg: '#FBE7E6', fg: colors.danger },
};

export function StatusPill({ status }: { status: BookingStatus }) {
  const tone = TONES[status];
  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.fg }]}>
        {STATUS_LABEL[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  text: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
});
