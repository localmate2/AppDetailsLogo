import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  FadeInDown,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors, Shadows } from '@/constants/theme';
import { useAuth, Order } from '@/contexts/AuthContext';

const { width, height } = Dimensions.get('window');

type ActiveDeliveryScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ActiveDelivery'>;
  route: RouteProp<RootStackParamList, 'ActiveDelivery'>;
};

const DELIVERY_STEPS = [
  { id: 'picked_up', label: 'Pick up item', icon: 'package' as const },
  { id: 'out_for_delivery', label: 'Navigate to drop', icon: 'navigation' as const },
  { id: 'delivered', label: 'Mark delivered', icon: 'check-circle' as const },
];

function MapPlaceholder() {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <View style={styles.mapContainer}>
      <LinearGradient
        colors={['rgba(30,64,175,0.3)', 'rgba(6,182,212,0.2)']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.mapRoute}>
        <View style={[styles.mapMarker, styles.currentMarker]}>
          <Animated.View style={[styles.currentPulse, pulseStyle]} />
          <Feather name="truck" size={16} color="#FFF" />
        </View>

        <View style={styles.routeLine} />

        <View style={[styles.mapMarker, styles.dropMarker]}>
          <Feather name="navigation" size={16} color="#FFF" />
        </View>
      </View>

      <View style={styles.mapOverlay}>
        <ThemedText style={styles.mapText}>Navigation Active</ThemedText>
      </View>
    </View>
  );
}

export default function ActiveDeliveryScreen({ navigation, route }: ActiveDeliveryScreenProps) {
  const insets = useSafeAreaInsets();
  const { orders, activeOrder, updateOrderStatus, completeDelivery } = useAuth();
  const { orderId } = route.params;

  const [order, setOrder] = useState<Order | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const foundOrder = activeOrder || orders.find(o => o.id === orderId);
    if (foundOrder) {
      setOrder(foundOrder);

      const stepMap: { [key: string]: number } = {
        pending: 0,
        accepted: 0,
        picked_up: 1,
        out_for_delivery: 2,
        delivered: 3,
      };
      setCurrentStep(stepMap[foundOrder.status] || 0);
    }
  }, [orders, activeOrder, orderId]);

  const handleStepComplete = async (stepId: string) => {
    if (!order) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (stepId === 'picked_up') {
      await updateOrderStatus(orderId, 'picked_up');
      setCurrentStep(1);
    } else if (stepId === 'out_for_delivery') {
      await updateOrderStatus(orderId, 'out_for_delivery');
      setCurrentStep(2);
    } else if (stepId === 'delivered') {
      await completeDelivery(orderId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('Success', { orderId });
    }
  };

  const handleCallCustomer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('tel:9876543210');
  };

  if (!order) {
    return (
      <View style={styles.container}>
        <ThemedText>Loading...</ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color={Colors.dark.text} />
        </Pressable>
        <ThemedText style={styles.headerTitle}>Active Delivery</ThemedText>
        <View style={styles.backButton} />
      </View>

      <MapPlaceholder />

      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <Animated.View entering={FadeInDown.duration(400)} style={styles.customerCard}>
          <View style={styles.customerInfo}>
            <View style={styles.customerAvatar}>
              <Feather name="user" size={20} color={Colors.dark.primary} />
            </View>
            <View style={styles.customerDetails}>
              <ThemedText style={styles.customerName}>Customer</ThemedText>
              <ThemedText style={styles.customerPhone}>+91 98765 43210</ThemedText>
            </View>
          </View>
          <Pressable style={styles.callButton} onPress={handleCallCustomer}>
            <LinearGradient colors={GradientColors.button} style={styles.callGradient}>
              <Feather name="phone" size={20} color="#FFF" />
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.orderDetails}>
          <View style={styles.orderRow}>
            <View style={styles.locationBadge}>
              <Feather name="map-pin" size={14} color={Colors.dark.primary} />
            </View>
            <View style={styles.orderInfo}>
              <ThemedText style={styles.orderLabel}>Pickup</ThemedText>
              <ThemedText style={styles.orderValue} numberOfLines={1}>{order.pickupLocation}</ThemedText>
            </View>
          </View>
          <View style={styles.orderRow}>
            <View style={[styles.locationBadge, { backgroundColor: 'rgba(16,185,129,0.15)' }]}>
              <Feather name="navigation" size={14} color={Colors.dark.success} />
            </View>
            <View style={styles.orderInfo}>
              <ThemedText style={styles.orderLabel}>Drop</ThemedText>
              <ThemedText style={styles.orderValue} numberOfLines={1}>{order.dropLocation}</ThemedText>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.earningsCard}>
          <LinearGradient colors={GradientColors.card} style={StyleSheet.absoluteFill} />
          <View>
            <ThemedText style={styles.earningsLabel}>Your Earnings</ThemedText>
            <ThemedText style={styles.earningsValue}>Rs.{Math.round(order.totalPrice * 0.8)}</ThemedText>
          </View>
          <View style={styles.itemBadge}>
            <Feather name="package" size={16} color={Colors.dark.primary} />
            <ThemedText style={styles.itemText}>{order.itemType}</ThemedText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.stepsContainer}>
          {DELIVERY_STEPS.map((step, index) => {
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            const isDisabled = index > currentStep;

            return (
              <Pressable
                key={step.id}
                style={[
                  styles.stepCard,
                  isCompleted && styles.stepCompleted,
                  isCurrent && styles.stepCurrent,
                  isDisabled && styles.stepDisabled,
                ]}
                onPress={() => isCurrent && handleStepComplete(step.id)}
                disabled={!isCurrent}
              >
                <View
                  style={[
                    styles.stepIcon,
                    isCompleted && styles.stepIconCompleted,
                    isCurrent && styles.stepIconCurrent,
                  ]}
                >
                  {isCompleted ? (
                    <Feather name="check" size={16} color="#FFF" />
                  ) : (
                    <Feather
                      name={step.icon}
                      size={16}
                      color={isCurrent ? '#FFF' : Colors.dark.textSecondary}
                    />
                  )}
                </View>
                <ThemedText
                  style={[
                    styles.stepLabel,
                    isCompleted && styles.stepLabelCompleted,
                    isCurrent && styles.stepLabelCurrent,
                    isDisabled && styles.stepLabelDisabled,
                  ]}
                >
                  {step.label}
                </ThemedText>
                {isCurrent ? (
                  <Feather name="chevron-right" size={20} color={Colors.dark.primary} />
                ) : null}
              </Pressable>
            );
          })}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Pressable
            style={[styles.deliverButton, currentStep < 2 && styles.deliverButtonDisabled]}
            onPress={() => currentStep >= 2 && handleStepComplete('delivered')}
            disabled={currentStep < 2}
          >
            <LinearGradient
              colors={currentStep >= 2 ? GradientColors.success : ['#444', '#333']}
              style={styles.deliverGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Feather name="check-circle" size={20} color="#FFF" />
              <ThemedText style={styles.deliverText}>Mark as Delivered</ThemedText>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.backgroundDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  mapContainer: {
    height: height * 0.35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
  },
  mapMarker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  currentMarker: {
    backgroundColor: Colors.dark.accent,
  },
  currentPulse: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(6,182,212,0.3)',
  },
  dropMarker: {
    backgroundColor: Colors.dark.success,
  },
  routeLine: {
    width: 80,
    height: 3,
    backgroundColor: Colors.dark.border,
    borderRadius: 2,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: Spacing.xl,
    left: Spacing.xl,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  mapText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
    borderTopLeftRadius: BorderRadius['2xl'],
    borderTopRightRadius: BorderRadius['2xl'],
    marginTop: -Spacing['2xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  customerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerDetails: {},
  customerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  customerPhone: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  callButton: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  callGradient: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderDetails: {
    gap: Spacing.md,
  },
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  locationBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderInfo: {
    flex: 1,
  },
  orderLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  orderValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  earningsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
    overflow: 'hidden',
    ...Shadows.glow,
  },
  earningsLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  earningsValue: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  itemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(59,130,246,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  itemText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.dark.primary,
  },
  stepsContainer: {
    gap: Spacing.sm,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    gap: Spacing.md,
  },
  stepCompleted: {
    borderColor: Colors.dark.success,
    backgroundColor: 'rgba(16,185,129,0.1)',
  },
  stepCurrent: {
    borderColor: Colors.dark.primary,
    backgroundColor: 'rgba(59,130,246,0.1)',
  },
  stepDisabled: {
    opacity: 0.5,
  },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconCompleted: {
    backgroundColor: Colors.dark.success,
  },
  stepIconCurrent: {
    backgroundColor: Colors.dark.primary,
  },
  stepLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  stepLabelCompleted: {
    color: Colors.dark.success,
  },
  stepLabelCurrent: {
    color: Colors.dark.primary,
  },
  stepLabelDisabled: {
    color: Colors.dark.textSecondary,
  },
  deliverButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  deliverButtonDisabled: {
    opacity: 0.5,
  },
  deliverGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    gap: Spacing.sm,
  },
  deliverText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
