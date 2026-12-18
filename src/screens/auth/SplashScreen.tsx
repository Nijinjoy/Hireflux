import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LoadingDots } from '../../components';
import { colors, fonts } from '../../theme';

const MARK = 132;
const markImage = require('../../assets/brand/hireflux-mark-512.png');

export function SplashScreen() {
  const markIn = useRef(new Animated.Value(0)).current;
  const textIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(markIn, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
      Animated.timing(textIn, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [markIn, textIn]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.glow, styles.glowTop]} />
      <View style={[styles.glow, styles.glowBottom]} />

      <View style={styles.center}>
        <Animated.View
          style={{
            opacity: markIn,
            transform: [
              {
                scale: markIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                }),
              },
            ],
          }}
        >
          <Image
            source={markImage}
            style={styles.mark}
            accessibilityLabel="Hireflux logo"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.brand,
            {
              opacity: textIn,
              transform: [
                {
                  translateY: textIn.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.name} accessibilityRole="header">
            Hireflux
          </Text>
          <Text style={styles.tagline}>Skills Meet Opportunities.</Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { opacity: textIn }]}>
        <LoadingDots />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundImage: `linear-gradient(180deg, ${colors.warmWhite} 0%, ${colors.mint100} 100%)`,
  },
  glow: {
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: 230,
  },
  glowTop: {
    top: -200,
    right: -180,
    backgroundImage:
      'radial-gradient(circle, rgba(61, 214, 140, 0.18) 0%, rgba(61, 214, 140, 0) 70%)',
  },
  glowBottom: {
    bottom: -220,
    left: -200,
    backgroundImage:
      'radial-gradient(circle, rgba(14, 94, 87, 0.12) 0%, rgba(14, 94, 87, 0) 70%)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    width: MARK,
    height: MARK,
  },
  brand: {
    alignItems: 'center',
    // Pulls the name up past the PNG's transparent bottom padding (~13pt).
    marginTop: -10,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 40,
    letterSpacing: -0.6,
    color: colors.teal900,
  },
  tagline: {
    fontFamily: fonts.regular,
    marginTop: 2,
    fontSize: 15,
    letterSpacing: 0.2,
    color: colors.textMuted,
  },
  footer: {
    position: 'absolute',
    bottom: 72,
    alignSelf: 'center',
  },
});
