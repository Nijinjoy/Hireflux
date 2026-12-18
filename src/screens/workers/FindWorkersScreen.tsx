import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Chip,
  EmptyState,
  ScreenHeader,
  SearchBar,
  WorkerCard,
} from '../../components';
import { SKILLS } from '../../config';
import { workerService, type WorkerSort } from '../../services';
import { colors, fonts } from '../../theme';
import type { Worker } from '../../types';

const searchIcon = require('../../assets/icons/search.png');

const SORTS: { key: WorkerSort; label: string }[] = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'rating', label: 'Top rated' },
  { key: 'distance', label: 'Nearest' },
  { key: 'price', label: 'Lowest price' },
];

type Props = {
  initialSkill?: string;
  autoFocus?: boolean;
  onBack: () => void;
  onOpenWorker: (id: string) => void;
};

export function FindWorkersScreen({
  initialSkill,
  autoFocus,
  onBack,
  onOpenWorker,
}: Props) {
  const [skill, setSkill] = useState<string | undefined>(initialSkill);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<WorkerSort>('recommended');
  const [workers, setWorkers] = useState<Worker[]>();

  useEffect(() => {
    let live = true;
    // Small debounce for typing.
    const t = setTimeout(() => {
      workerService.list({ skill, search, sort }).then(list => {
        if (live) {
          setWorkers(list);
        }
      });
    }, 200);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [skill, search, sort]);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader
        title={skill ? `${skill}s` : 'Find workers'}
        onBack={onBack}
      />

      <View style={styles.search}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name or service"
          autoFocus={autoFocus}
          autoCorrect={false}
        />
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <Chip
            label="All"
            selected={!skill}
            onPress={() => setSkill(undefined)}
          />
          {SKILLS.map(s => (
            <Chip
              key={s}
              label={s}
              selected={skill === s}
              onPress={() => setSkill(skill === s ? undefined : s)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.sortRow}>
        <Text style={styles.count}>
          {workers ? `${workers.length} workers nearby` : ' '}
        </Text>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sorts}
        >
          {SORTS.map(s => (
            <Text
              key={s.key}
              onPress={() => setSort(s.key)}
              style={[styles.sort, sort === s.key && styles.sortOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: sort === s.key }}
            >
              {s.label}
            </Text>
          ))}
        </ScrollView>
      </View>

      {!workers ? (
        <ActivityIndicator style={styles.loading} color={colors.teal500} />
      ) : (
        <FlatList
          data={workers}
          keyExtractor={w => w.id}
          renderItem={({ item }) => (
            <WorkerCard worker={item} onPress={() => onOpenWorker(item.id)} />
          )}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={Separator}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentInsetAdjustmentBehavior="never"
          ListEmptyComponent={
            <EmptyState
              icon={searchIcon}
              title="No workers found"
              text="Try another service or clear your search."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  search: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  chips: {
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  sortRow: {
    paddingHorizontal: 20,
  },
  count: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.teal900,
  },
  sorts: {
    gap: 18,
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 12,
  },
  sort: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  sortOn: {
    fontFamily: fonts.semiBold,
    color: colors.teal700,
    textDecorationLine: 'underline',
  },
  loading: {
    marginTop: 40,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
});
