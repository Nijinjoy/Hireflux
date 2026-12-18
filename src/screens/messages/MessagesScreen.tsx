import { StatusBar, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../../components';
import { colors, fonts } from '../../theme';
import type { Mode } from '../../types';

const icon = require('../../assets/icons/tab-messages.png');

export function MessagesScreen({ mode }: { mode: Mode }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>Messages</Text>
      <EmptyState
        icon={icon}
        title="No messages yet"
        text={
          mode === 'customer'
            ? 'Chat with your pro here once you book a service.'
            : 'Chat with customers here once you accept a job.'
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  title: {
    marginTop: 16,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.teal900,
  },
});
