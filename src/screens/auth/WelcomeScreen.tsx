import { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../../theme';

const markImage = require('../../assets/brand/hireflux-mark-512.png');

type Slide = {
  key: string;
  title: string;
  subtitle: string;
  image: ImageSourcePropType;
};

const SLIDES: Slide[] = [
  {
    key: 'find',
    title: 'Skilled local help,\nright when you need it.',
    subtitle:
      'Find trusted electricians, plumbers, painters and more from your neighbourhood.',
    image: require('../../assets/onboarding/onboarding-1-find.png'),
  },
  {
    key: 'book',
    title: 'Book in a\nfew taps.',
    subtitle:
      'Pick a service, choose a time that suits you and confirm. No calls, no waiting.',
    image: require('../../assets/onboarding/onboarding-2-book.png'),
  },
  {
    key: 'trust',
    title: 'Verified pros\nyou can trust.',
    subtitle:
      'Every worker is ID-verified and rated by your neighbours, so you know who is coming.',
    image: require('../../assets/onboarding/onboarding-3-trust.png'),
  },
];

type Props = {
  onGetStarted?: () => void;
  onLogin?: () => void;
};

export function WelcomeScreen({ onGetStarted, onLogin }: Props) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Slide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const goTo = (i: number) => {
    listRef.current?.scrollToIndex({ index: i, animated: true });
    setIndex(i);
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View style={styles.brand}>
          <Image source={markImage} style={styles.headerMark} />
          <Text style={styles.headerName}>Hireflux</Text>
        </View>
        {!isLast && (
          <Pressable
            onPress={() => goTo(SLIDES.length - 1)}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        )}
      </View>

      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={s => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        style={styles.list}
        getItemLayout={(_, i) => ({
          length: width,
          offset: width * i,
          index: i,
        })}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumEnd}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.hero}>
              <Image
                source={item.image}
                style={styles.heroImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={s.key}
                style={[
                  styles.dot,
                  {
                    width: scrollX.interpolate({
                      inputRange,
                      outputRange: [8, 24, 8],
                      extrapolate: 'clamp',
                    }),
                    opacity: scrollX.interpolate({
                      inputRange,
                      outputRange: [0.3, 1, 0.3],
                      extrapolate: 'clamp',
                    }),
                  },
                ]}
              />
            );
          })}
        </View>

        <Pressable
          onPress={isLast ? onGetStarted : () => goTo(index + 1)}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>
            {isLast ? 'Get Started' : 'Next'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onLogin}
          style={styles.secondary}
          accessibilityRole="button"
          hitSlop={8}
        >
          <Text style={styles.secondaryText}>
            Already have an account?{' '}
            <Text style={styles.secondaryLink}>Log in</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundImage: `linear-gradient(180deg, ${colors.warmWhite} 0%, ${colors.mint100} 100%)`,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
    minHeight: 46,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerMark: {
    width: 30,
    height: 30,
  },
  headerName: {
    fontFamily: fonts.bold,
    fontSize: 20,
    letterSpacing: -0.3,
    color: colors.teal900,
  },
  skip: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textMuted,
  },

  list: {
    flex: 1,
  },
  slide: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  hero: {
    flex: 1,
    marginTop: 12,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.4,
    color: colors.teal900,
  },
  subtitle: {
    marginTop: 10,
    minHeight: 46,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 23,
    color: colors.textMuted,
  },

  footer: {
    paddingHorizontal: 24,
    paddingBottom: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 16,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.teal700,
  },
  primary: {
    height: 56,
    marginTop: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: `linear-gradient(90deg, ${colors.teal500}, ${colors.teal700})`,
    boxShadow: '0 10px 20px rgba(14, 94, 87, 0.22)',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  primaryText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.white,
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
  secondaryLink: {
    fontFamily: fonts.semiBold,
    color: colors.green500,
  },

  heroImage: {
    width: '100%',
    height: '100%',
  },
});
