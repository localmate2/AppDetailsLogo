import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Image, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  FadeInDown,
  FadeIn,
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

type TrackingScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Tracking'>;
  route: RouteProp<RootStackParamList, 'Tracking'>;
};

const TRACKING_STEPS = [
  { id: 'pending', label: 'Order Placed', icon: 'check-circle' as const },
  { id: 'accepted', label: 'Partner Assigned', icon: 'user-check' as const },
  { id: 'picked_up', label: 'Picked Up', icon: 'package' as const },
  { id: 'out_for_delivery', label: 'Out for Delivery', icon: 'truck' as const },
  { id: 'delivered', label: 'Delivered', icon: 'home' as const },
];

function MapPlaceholder() {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 1000 }),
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
        <View style={[styles.mapMarker, styles.pickupMarker]}>
          <Feather name="map-pin" size={16} color="#FFF" />
        </View>
        
        <View style={styles.routeLine} />
        
        <Animated.View style={[styles.deliveryMarkerPulse, pulseStyle]} />
        <View style={[styles.mapMarker, styles.deliveryMarker]}>
          <Feather name="truck" size={16} color="#FFF" />
        </View>
        
        <View style={styles.routeLine} />
        
        <View style={[styles.mapMarker, styles.dropMarker]}>
          <Feather name="navigation" size={16} color="#FFF" />
        </View>
      </View>
      
      <View style={styles.mapOverlay}>
        <ThemedText style={styles.mapText}>Live Tracking</ThemedText>
      </View>
    </View>
  );
}

export default function TrackingScreen({ navigation, route }: TrackingScreenProps) {
  const insets = useSafeAreaInsets();
  const { orders, updateOrderStatus } = useAuth();
  const { orderId } = route.params;

  const [order, setOrder] = useState<Order | null>(null);
  const [eta, setEta] = useState(25);

  useEffect(() => {
    const foundOrder = orders.find(o => o.id === orderId);
    if (foundOrder) {
      setOrder(foundOrder);
    }
  }, [orders, orderId]);

  useEffect(() => {
    if (!order) return;

    const statusFlow: Order['status'][] = ['pending', 'accepted', 'picked_up', 'out_for_delivery', 'delivered'];
    const currentIndex = statusFlow.indexOf(order.status);

    if (currentIndex < statusFlow.length - 1) {
      const timer = setTimeout(() => {
        const nextStatus = statusFlow[currentIndex + 1];
        updateOrderStatus(orderId, nextStatus);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        if (nextStatus === 'delivered') {
          setTimeout(() => {
            navigation.replace('Success', { orderId });
          }, 2000);
        }
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [order?.status]);

  useEffect(() => {
    const timer = setInterval(() => {
      setEta(prev => Math.max(0, prev - 1));
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const handleCallSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('tel:8826262858');
  };

  const handleCallPartner = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('tel:9876543210');
  };

  const getStepStatus = (stepId: string) => {
    if (!order) return 'pending';
    const statusFlow: Order['status'][] = ['pending', 'accepted', 'picked_up', 'out_for_delivery', 'delivered'];
    const currentIndex = statusFlow.indexOf(order.status);
    const stepIndex = statusFlow.indexOf(stepId as Order['status']);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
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
        <ThemedText style={styles.headerTitle}>Track Order</ThemedText>
        <View style={styles.backButton} />
      </View>

      <MapPlaceholder />

      <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.partnerCard}>
          <Image
            source={require('@/assets/images/logo.jpg')}
            style={styles.partnerAvatar}
          />
          <View style={styles.partnerInfo}>
            <ThemedText style={styles.partnerName}>
              {order.deliveryPartnerName || 'Finding Partner...'}
            </ThemedText>
            <View style={styles.ratingRow}>
              <Feather name="star" size={14} color={Colors.dark.warning} />
              <ThemedText style={styles.ratingText}>
                {order.deliveryPartnerRating || 4.8}
              </ThemedText>
            </View>
          </View>
          {order.deliveryPartnerName ? (
            <Pressable style={styles.callButton} onPress={handleCallPartner}>
              <Feather name="phone" size={20} color={Colors.dark.primary} />
            </Pressable>
          ) : null}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.etaContainer}>
          <ThemedText style={styles.etaLabel}>Estimated Arrival</ThemedText>
          <ThemedText style={styles.etaValue}>{eta} min</ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.timeline}>
          {TRACKING_STEPS.map((step, index) => {
            const status = getStepStatus(step.id);
            const isLast = index === TRACKING_STEPS.length - 1;

            return (
              <View key={step.id} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineIcon,
                      status === 'completed' && styles.timelineIconCompleted,
                      status === 'current' && styles.timelineIconCurrent,
                    ]}
                  >
                    {status === 'completed' ? (
                      <Feather name="check" size={14} color="#FFF" />
                    ) : (
                      <Feather
                        name={step.icon}
                        size={14}
                        color={status === 'current' ? '#FFF' : Colors.dark.textSecondary}
                      />
                    )}
                  </View>
                  {!isLast ? (
                    <View
                      style={[
                        styles.timelineLine,
                        status === 'completed' && styles.timelineLineCompleted,
                      ]}
                    />
                  ) : null}
                </View>
                <ThemedText
                  style={[
                    styles.timelineLabel,
                    status === 'completed' && styles.timelineLabelCompleted,
                    status === 'current' && styles.timelineLabelCurrent,
                  ]}
                >
                  {step.label}
                </ThemedText>
              </View>
            );
          })}
        </Animated.View>
      </View>

      <Pressable
        style={[styles.supportButton, { bottom: insets.bottom + Spacing.xl }]}
        onPress={handleCallSupport}
      >
        <LinearGradient
          colors={GradientColors.button}
          style={styles.supportGradient}
        >
          <Feather name="phone" size={20} color="#FFF" />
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
    height: height * 0.45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  mapMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pickupMarker: {
    backgroundColor: Colors.dark.primary,
  },
  deliveryMarker: {
    backgroundColor: Colors.dark.accent,
  },
  deliveryMarkerPulse: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(6,182,212,0.3)',
    left: '50%',
    marginLeft: -30,
  },
  dropMarker: {
    backgroundColor: Colors.dark.success,
  },
  routeLine: {
    width: 60,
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
    gap: Spacing.xl,
  },
  partnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.md,
  },
  partnerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaContainer: {
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
    ...Shadows.glow,
  },
  etaLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  etaValue: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  timelineLeft: {
    alignItems: 'center',
  },
  timelineIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineIconCompleted: {
    backgroundColor: Colors.dark.success,
  },
  timelineIconCurrent: {
    backgroundColor: Colors.dark.primary,
  },
  timelineLine: {
    width: 2,
    height: 24,
    backgroundColor: Colors.dark.border,
    marginVertical: 4,
  },
  timelineLineCompleted: {
    backgroundColor: Colors.dark.success,
  },
  timelineLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    paddingTop: 4,
  },
  timelineLabelCompleted: {
    color: Colors.dark.success,
  },
  timelineLabelCurrent: {
    color: Colors.dark.primary,
    fontWeight: '600',
  },
  supportButton: {
    position: 'absolute',
    right: Spacing.xl,
    borderRadius: 24,
    ...Shadows.glow,
  },
  supportGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
