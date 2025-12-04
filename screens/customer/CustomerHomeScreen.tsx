import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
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
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors, Shadows } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

const { width } = Dimensions.get('window');

type CustomerHomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SERVICES = [
  { id: 'food', name: 'Food', icon: 'coffee' as const },
  { id: 'groceries', name: 'Groceries', icon: 'shopping-cart' as const },
  { id: 'documents', name: 'Documents', icon: 'file-text' as const },
  { id: 'medicine', name: 'Medicine', icon: 'heart' as const },
  { id: 'parcels', name: 'Parcels', icon: 'package' as const },
  { id: 'other', name: 'Other', icon: 'grid' as const },
];

const SUBSCRIPTIONS = [
  {
    id: 'tiffin',
    name: 'Tiffin Service',
    price: 150,
    range: '2km',
    description: 'Daily tiffin pickup',
    features: ['Daily pickup', 'Within 2km range', 'Fixed time slots'],
  },
  {
    id: 'standard',
    name: 'Standard Unlimited',
    price: 99,
    range: '1km',
    description: 'Unlimited deliveries',
    features: ['Unlimited deliveries', 'Within 1km range', 'Priority support'],
  },
  {
    id: 'premium',
    name: 'Premium Unlimited',
    price: 299,
    range: '3km',
    description: 'Best value',
    features: ['Unlimited deliveries', 'Within 3km range', 'Priority delivery', 'Free printouts'],
    popular: true,
  },
];

function ServiceCard({
  service,
  onPress,
  delay,
}: {
  service: typeof SERVICES[0];
  onPress: () => void;
  delay: number;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(400).springify()}
      style={styles.serviceCardWrapper}
    >
      <AnimatedPressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        onPressIn={() => {
          scale.value = withSpring(0.95);
        }}
        onPressOut={() => {
          scale.value = withSpring(1);
        }}
        style={[styles.serviceCard, animatedStyle]}
      >
        <LinearGradient
          colors={GradientColors.card}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.serviceIconContainer}>
          <Feather name={service.icon} size={24} color={Colors.dark.primary} />
        </View>
        <ThemedText style={styles.serviceName}>{service.name}</ThemedText>
      </AnimatedPressable>
    </Animated.View>
  );
}

function SubscriptionCard({
  sub,
  isActive,
  onPress,
  delay,
}: {
  sub: typeof SUBSCRIPTIONS[0];
  isActive: boolean;
  onPress: () => void;
  delay: number;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(400).springify()}
      style={styles.subscriptionCardWrapper}
    >
      <AnimatedPressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        onPressIn={() => {
          scale.value = withSpring(0.97);
        }}
        onPressOut={() => {
          scale.value = withSpring(1);
        }}
        style={[
          styles.subscriptionCard,
          animatedStyle,
          sub.popular && styles.popularCard,
        ]}
      >
        {sub.popular ? (
          <View style={styles.popularBadge}>
            <ThemedText style={styles.popularText}>POPULAR</ThemedText>
          </View>
        ) : null}
        {isActive ? (
          <View style={styles.activeBadge}>
            <Feather name="check-circle" size={14} color={Colors.dark.success} />
            <ThemedText style={styles.activeText}>Active</ThemedText>
          </View>
        ) : null}

        <ThemedText style={styles.subName}>{sub.name}</ThemedText>
        <View style={styles.priceRow}>
          <ThemedText style={styles.priceSymbol}>Rs.</ThemedText>
          <ThemedText style={styles.price}>{sub.price}</ThemedText>
          <ThemedText style={styles.priceUnit}>/month</ThemedText>
        </View>
        <ThemedText style={styles.range}>{sub.range} range</ThemedText>

        <View style={styles.featuresList}>
          {sub.features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <Feather name="check" size={14} color={Colors.dark.primary} />
              <ThemedText style={styles.featureText}>{feature}</ThemedText>
            </View>
          ))}
        </View>

        {!isActive ? (
          <View style={styles.subscribeButton}>
            <LinearGradient
              colors={GradientColors.button}
              style={styles.subscribeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <ThemedText style={styles.subscribeText}>Subscribe</ThemedText>
            </LinearGradient>
          </View>
        ) : null}
      </AnimatedPressable>
    </Animated.View>
  );
}

export default function CustomerHomeScreen({ navigation }: CustomerHomeScreenProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user, subscription, activeOrder, updateSubscription } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const handleServicePress = (serviceType: string) => {
    navigation.navigate('OrderCreation', { serviceType });
  };

  const handleSubscribe = async (planId: 'tiffin' | 'standard' | 'premium') => {
    await updateSubscription(planId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleTrackOrder = () => {
    if (activeOrder) {
      navigation.navigate('Tracking', { orderId: activeOrder.id });
    }
  };

  const handleCallSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('tel:8826262858');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image
            source={require('@/assets/images/logo.jpg')}
            style={styles.avatar}
          />
          <View>
            <ThemedText style={styles.greeting}>Hello, {user?.name || 'Guest'}</ThemedText>
            <ThemedText style={styles.subGreeting}>What do you need delivered?</ThemedText>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.headerButton} onPress={handleCallSupport}>
            <Feather name="phone" size={20} color={Colors.dark.text} />
          </Pressable>
          <Pressable style={styles.headerButton}>
            <Feather name="bell" size={20} color={Colors.dark.text} />
            <View style={styles.notificationBadge} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarHeight + Spacing['4xl'] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {activeOrder ? (
          <Animated.View entering={FadeInDown.duration(400)}>
            <Pressable onPress={handleTrackOrder}>
              <LinearGradient
                colors={GradientColors.button}
                style={styles.trackOrderBanner}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.trackOrderContent}>
                  <View style={styles.trackOrderLeft}>
                    <Feather name="truck" size={24} color="#FFF" />
                    <View>
                      <ThemedText style={styles.trackOrderTitle}>Track Your Order</ThemedText>
                      <ThemedText style={styles.trackOrderStatus}>
                        {activeOrder.status.replace(/_/g, ' ').toUpperCase()}
                      </ThemedText>
                    </View>
                  </View>
                  <Feather name="chevron-right" size={24} color="#FFF" />
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        ) : null}

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Services</ThemedText>
          <View style={styles.servicesGrid}>
            {SERVICES.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                onPress={() => handleServicePress(service.id)}
                delay={100 + index * 50}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Subscription Plans</ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subscriptionsContainer}
          >
            {SUBSCRIPTIONS.map((sub, index) => (
              <SubscriptionCard
                key={sub.id}
                sub={sub}
                isActive={subscription?.plan === sub.id && subscription?.status === 'active'}
                onPress={() => handleSubscribe(sub.id as 'tiffin' | 'standard' | 'premium')}
                delay={300 + index * 100}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      <Pressable
        style={[styles.fab, { bottom: tabBarHeight + Spacing.xl }]}
        onPress={() => navigation.navigate('OrderCreation', {})}
      >
        <LinearGradient
          colors={GradientColors.button}
          style={styles.fabGradient}
        >
          <Feather name="plus" size={24} color="#FFF" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '600',
  },
  subGreeting: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  headerRight: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.backgroundDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.error,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing['2xl'],
  },
  trackOrderBanner: {
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.medium,
  },
  trackOrderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  trackOrderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  trackOrderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  trackOrderStatus: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  section: {
    gap: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  serviceCardWrapper: {
    width: (width - Spacing.xl * 2 - Spacing.md * 2) / 3,
  },
  serviceCard: {
    aspectRatio: 1,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  serviceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  subscriptionsContainer: {
    paddingRight: Spacing.xl,
    gap: Spacing.lg,
  },
  subscriptionCardWrapper: {
    width: 220,
  },
  subscriptionCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.sm,
  },
  popularCard: {
    borderColor: Colors.dark.primary,
    ...Shadows.glow,
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: Spacing.lg,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
  },
  popularText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
  },
  activeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.dark.success,
  },
  subName: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceSymbol: {
    fontSize: 14,
    color: Colors.dark.primary,
    fontWeight: '600',
  },
  price: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  priceUnit: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  range: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.sm,
  },
  featuresList: {
    gap: Spacing.xs,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  subscribeButton: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  subscribeGradient: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    borderRadius: 28,
    ...Shadows.glow,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
