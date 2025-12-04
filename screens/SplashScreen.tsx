import React, { useEffect } from 'react';
import { View, StyleSheet, Image, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, GradientColors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

const { width, height } = Dimensions.get('window');

type SplashScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Splash'>;
};

function Particle({ delay, startX, startY }: { delay: number; startX: number; startY: number }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-100, { duration: 3000 + delay * 500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 3000 + delay * 500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 2000 }),
        withTiming(0.3, { duration: 2000 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: startX,
          top: startY,
          width: 3 + Math.random() * 4,
          height: 3 + Math.random() * 4,
        },
        animatedStyle,
      ]}
    />
  );
}

export default function SplashScreen({ navigation }: SplashScreenProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const logoScale = useSharedValue(0.8);
  const glowOpacity = useSharedValue(0.5);

  useEffect(() => {
    logoScale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 1500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 1500 }),
        withTiming(0.4, { duration: 1500 })
      ),
      -1,
      true
    );

    const timer = setTimeout(() => {
      if (!isLoading) {
        if (isAuthenticated && user) {
          if (user.role === 'customer') {
            navigation.replace('CustomerTabs', { screen: 'HomeTab' });
          } else {
            navigation.replace('DeliveryPartnerTabs', { screen: 'DashboardTab' });
          }
        } else {
          navigation.replace('RoleSelection');
        }
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [isLoading, isAuthenticated, user]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * width,
    y: Math.random() * height,
    delay: i * 0.2,
  }));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF20', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0.3 }}
        end={{ x: 0.5, y: 1 }}
      />

      {particles.map((p) => (
        <Particle key={p.id} delay={p.delay} startX={p.x} startY={p.y} />
      ))}

      <Animated.View entering={FadeIn.duration(800)} style={styles.logoContainer}>
        <Animated.View style={[styles.glowCircle, glowAnimatedStyle]} />
        <Animated.View style={logoAnimatedStyle}>
          <Image
            source={require('@/assets/images/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(500).duration(800)} style={styles.textContainer}>
        <ThemedText style={styles.tagline}>Your Local Delivery Partner</ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
    justifyContent: 'center',
    alignItems: 'center',
  },
  particle: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: Colors.dark.primary,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: Colors.dark.primary,
    opacity: 0.3,
  },
  logo: {
    width: 180,
    height: 180,
    borderRadius: 20,
  },
  textContainer: {
    marginTop: Spacing['3xl'],
    alignItems: 'center',
  },
  tagline: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    letterSpacing: 1,
  },
});
