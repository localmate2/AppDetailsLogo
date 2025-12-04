import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors, Shadows } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

type SubscriptionsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SUBSCRIPTIONS = [
  {
    id: 'tiffin',
    name: 'Tiffin Service',
    price: 150,
    range: '2km',
    description: 'Perfect for daily tiffin pickup and delivery',
    color: '#10B981',
    features: [
      'Daily tiffin pickup',
      'Fixed time slots',
      'Within 2km range',
      'Priority support',
    ],
  },
  {
    id: 'standard',
    name: 'Standard Unlimited',
    price: 99,
    range: '1km',
    description: 'Unlimited deliveries within 1km radius',
    color: '#3B82F6',
    features: [
      'Unlimited deliveries',
      'Within 1km range',
      'Standard support',
      'Flexible timing',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Unlimited',
    price: 299,
    range: '3km',
    description: 'Best value with maximum coverage',
    color: '#8B5CF6',
    popular: true,
    features: [
      'Unlimited deliveries',
      'Within 3km range',
      'Priority delivery',
      'Free printouts (up to 10 pages/day)',
      '24/7 support',
    ],
  },
];

function PlanCard({
  plan,
  isActive,
  onSubscribe,
  delay,
}: {
  plan: typeof SUBSCRIPTIONS[0];
  isActive: boolean;
  onSubscribe: () => void;
  delay: number;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(400)}
      style={[
        styles.planCard,
        plan.popular && styles.popularCard,
        isActive && styles.activeCard,
      ]}
    >
      {plan.popular ? (
        <View style={[styles.popularBadge, { backgroundColor: plan.color }]}>
          <ThemedText style={styles.popularText}>BEST VALUE</ThemedText>
        </View>
      ) : null}

      {isActive ? (
        <View style={styles.activeBadge}>
          <Feather name="check-circle" size={16} color={Colors.dark.success} />
          <ThemedText style={styles.activeText}>Current Plan</ThemedText>
        </View>
      ) : null}

      <View style={styles.planHeader}>
        <View style={[styles.planIcon, { backgroundColor: plan.color + '20' }]}>
          <Feather
            name={plan.id === 'tiffin' ? 'coffee' : plan.id === 'premium' ? 'star' : 'package'}
            size={24}
            color={plan.color}
          />
        </View>
        <View style={styles.planInfo}>
          <ThemedText style={styles.planName}>{plan.name}</ThemedText>
          <ThemedText style={styles.planDescription}>{plan.description}</ThemedText>
        </View>
      </View>

      <View style={styles.priceContainer}>
        <ThemedText style={styles.priceSymbol}>Rs.</ThemedText>
        <ThemedText style={[styles.price, { color: plan.color }]}>{plan.price}</ThemedText>
        <ThemedText style={styles.priceUnit}>/month</ThemedText>
      </View>

      <View style={styles.rangeContainer}>
        <Feather name="map-pin" size={14} color={Colors.dark.textSecondary} />
        <ThemedText style={styles.rangeText}>{plan.range} delivery radius</ThemedText>
      </View>

      <View style={styles.featuresContainer}>
        {plan.features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <Feather name="check" size={16} color={plan.color} />
            <ThemedText style={styles.featureText}>{feature}</ThemedText>
          </View>
        ))}
      </View>

      {!isActive ? (
        <AnimatedPressable
          style={[styles.subscribeButton, animatedStyle]}
          onPress={() => {
            scale.value = withSpring(0.95, {}, () => {
              scale.value = withSpring(1);
            });
            onSubscribe();
          }}
        >
          <LinearGradient
            colors={[plan.color, plan.color + 'CC']}
            style={styles.subscribeGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <ThemedText style={styles.subscribeText}>Subscribe Now</ThemedText>
          </LinearGradient>
        </AnimatedPressable>
      ) : (
        <View style={styles.manageButton}>
          <ThemedText style={styles.manageText}>Manage Subscription</ThemedText>
        </View>
      )}
    </Animated.View>
  );
}

export default function SubscriptionsScreen({ navigation }: SubscriptionsScreenProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { subscription, updateSubscription } = useAuth();

  const handleSubscribe = async (planId: 'tiffin' | 'standard' | 'premium') => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateSubscription(planId);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <ThemedText type="h2" style={styles.headerTitle}>Subscription Plans</ThemedText>
        <ThemedText style={styles.headerSubtitle}>
          Choose a plan that works for you
        </ThemedText>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarHeight + Spacing['4xl'] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {SUBSCRIPTIONS.map((plan, index) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isActive={subscription?.plan === plan.id && subscription?.status === 'active'}
            onSubscribe={() => handleSubscribe(plan.id as 'tiffin' | 'standard' | 'premium')}
            delay={100 + index * 100}
          />
        ))}

        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.faqSection}>
          <ThemedText style={styles.faqTitle}>Frequently Asked Questions</ThemedText>
          
          <View style={styles.faqCard}>
            <ThemedText style={styles.faqQuestion}>How do unlimited deliveries work?</ThemedText>
            <ThemedText style={styles.faqAnswer}>
              You can place unlimited delivery orders within your plan's radius. Each delivery follows our standard process - just no additional delivery charges!
            </ThemedText>
          </View>

          <View style={styles.faqCard}>
            <ThemedText style={styles.faqQuestion}>Can I switch plans anytime?</ThemedText>
            <ThemedText style={styles.faqAnswer}>
              Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and pricing is prorated.
            </ThemedText>
          </View>

          <View style={styles.faqCard}>
            <ThemedText style={styles.faqQuestion}>What happens after my plan expires?</ThemedText>
            <ThemedText style={styles.faqAnswer}>
              Your plan will auto-renew unless you cancel. You can cancel anytime from your profile settings.
            </ThemedText>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  headerTitle: {
    fontSize: 22,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  planCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.dark.backgroundDefault,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.lg,
  },
  popularCard: {
    borderColor: '#8B5CF6',
    ...Shadows.glow,
  },
  activeCard: {
    borderColor: Colors.dark.success,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    right: Spacing.lg,
    paddingHorizontal: Spacing.md,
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
    gap: Spacing.sm,
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  activeText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.success,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  planIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
  },
  planDescription: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceSymbol: {
    fontSize: 18,
    fontWeight: '600',
  },
  price: {
    fontSize: 48,
    fontWeight: '700',
  },
  priceUnit: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginLeft: Spacing.xs,
  },
  rangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rangeText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  featuresContainer: {
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    fontSize: 14,
    color: Colors.dark.text,
  },
  subscribeButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginTop: Spacing.sm,
  },
  subscribeGradient: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  manageButton: {
    height: 48,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.dark.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  manageText: {
    color: Colors.dark.success,
    fontSize: 16,
    fontWeight: '600',
  },
  faqSection: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  faqTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  faqCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.sm,
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '600',
  },
  faqAnswer: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    lineHeight: 20,
  },
});
