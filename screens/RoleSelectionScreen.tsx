import React from 'react';
import { View, StyleSheet, Pressable, Image, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

type RoleSelectionScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'RoleSelection'>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function RoleCard({
  title,
  subtitle,
  icon,
  glowColor,
  onPress,
  delay,
}: {
  title: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
  glowColor: string;
  onPress: () => void;
  delay: number;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(600).springify()}
      style={[styles.cardWrapper, { shadowColor: glowColor }]}
    >
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.97);
        }}
        onPressOut={() => {
          scale.value = withSpring(1);
        }}
        style={[styles.roleCard, animatedStyle]}
      >
        <LinearGradient
          colors={['rgba(30,64,175,0.3)', 'rgba(59,130,246,0.1)']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={[styles.cardGlow, { backgroundColor: glowColor }]} />
        <View style={styles.cardContent}>
          <View style={[styles.iconContainer, { backgroundColor: glowColor + '30' }]}>
            <Feather name={icon} size={32} color={glowColor} />
          </View>
          <View style={styles.textContainer}>
            <ThemedText style={styles.cardTitle}>{title}</ThemedText>
            <ThemedText style={styles.cardSubtitle}>{subtitle}</ThemedText>
          </View>
          <Feather name="chevron-right" size={24} color={Colors.dark.textSecondary} />
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

export default function RoleSelectionScreen({ navigation }: RoleSelectionScreenProps) {
  const insets = useSafeAreaInsets();

  const handleSelectRole = (role: 'customer' | 'delivery_partner') => {
    navigation.navigate('Auth', { mode: 'login', role });
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF15', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <Pressable
        style={[styles.backButton, { top: insets.top + Spacing.md }]}
        onPress={() => navigation.goBack()}
      >
        <Feather name="chevron-left" size={28} color={Colors.dark.text} />
      </Pressable>

      <View style={[styles.content, { paddingTop: insets.top + 80 }]}>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
          <Image
            source={require('@/assets/images/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <ThemedText type="h1" style={styles.title}>Welcome to LocalMate</ThemedText>
          <ThemedText style={styles.subtitle}>
            Choose how you want to use the app
          </ThemedText>
        </Animated.View>

        <View style={styles.cardsContainer}>
          <RoleCard
            title="Customer"
            subtitle="Order deliveries for your items"
            icon="shopping-bag"
            glowColor={Colors.dark.primary}
            onPress={() => handleSelectRole('customer')}
            delay={200}
          />

          <RoleCard
            title="Delivery Partner"
            subtitle="Earn money by delivering items"
            icon="truck"
            glowColor={Colors.dark.accent}
            onPress={() => handleSelectRole('delivery_partner')}
            delay={400}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  backButton: {
    position: 'absolute',
    left: Spacing.lg,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.backgroundDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['4xl'],
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 20,
    marginBottom: Spacing.xl,
  },
  title: {
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    textAlign: 'center',
    color: Colors.dark.textSecondary,
    fontSize: 16,
  },
  cardsContainer: {
    gap: Spacing.xl,
  },
  cardWrapper: {
    borderRadius: BorderRadius.xl,
    ...Shadows.glow,
  },
  roleCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    overflow: 'hidden',
  },
  cardGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    opacity: 0.1,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
});
