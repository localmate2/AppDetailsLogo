import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Modal, TextInput, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
  FadeIn,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors, Shadows } from '@/constants/theme';
import { useAuth, Order } from '@/contexts/AuthContext';

const { width } = Dimensions.get('window');

type SuccessScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Success'>;
  route: RouteProp<RootStackParamList, 'Success'>;
};

const RATING_OPTIONS = [
  { value: 1, icon: 'frown' as const, label: 'Terrible' },
  { value: 2, icon: 'meh' as const, label: 'Bad' },
  { value: 3, icon: 'smile' as const, label: 'Okay' },
  { value: 4, icon: 'smile' as const, label: 'Good' },
  { value: 5, icon: 'heart' as const, label: 'Loved it' },
];

function Particle({ delay, startX, startY, color }: { delay: number; startX: number; startY: number; color: string }) {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    const randomX = (Math.random() - 0.5) * 200;
    const randomY = Math.random() * -300;

    opacity.value = withDelay(delay, withSequence(
      withSpring(1, { duration: 300 }),
      withDelay(1000, withSpring(0, { duration: 500 }))
    ));
    scale.value = withDelay(delay, withSpring(1, { duration: 300 }));
    translateY.value = withDelay(delay, withSpring(randomY, { duration: 1500 }));
    translateX.value = withDelay(delay, withSpring(randomX, { duration: 1500 }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: startX,
          top: startY,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

export default function SuccessScreen({ navigation, route }: SuccessScreenProps) {
  const insets = useSafeAreaInsets();
  const { orders, feedbackSubmitted, submitFeedback, setActiveOrder } = useAuth();
  const { orderId } = route.params;

  const [order, setOrder] = useState<Order | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');

  const checkScale = useSharedValue(0);

  useEffect(() => {
    const foundOrder = orders.find(o => o.id === orderId);
    if (foundOrder) {
      setOrder(foundOrder);
    }

    checkScale.value = withSequence(
      withDelay(300, withSpring(1.2, { duration: 300 })),
      withSpring(1, { duration: 200 })
    );

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (!feedbackSubmitted) {
      const timer = setTimeout(() => {
        setShowFeedback(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const handleSubmitFeedback = async () => {
    if (selectedRating > 0) {
      await submitFeedback(selectedRating, feedbackText);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setShowFeedback(false);
  };

  const handleGoHome = () => {
    setActiveOrder(null);
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'HomeTab' } }],
    });
  };

  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: width / 2 + (Math.random() - 0.5) * 50,
    y: 200,
    delay: i * 50,
    color: i % 2 === 0 ? Colors.dark.primary : Colors.dark.accent,
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF20', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      {particles.map((p) => (
        <Particle key={p.id} delay={p.delay} startX={p.x} startY={p.y} color={p.color} />
      ))}

      <View style={styles.content}>
        <Animated.View style={[styles.checkContainer, checkAnimatedStyle]}>
          <LinearGradient
            colors={GradientColors.success}
            style={styles.checkGradient}
          >
            <Feather name="check" size={48} color="#FFF" />
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).duration(500)}>
          <ThemedText type="h1" style={styles.title}>Order Delivered!</ThemedText>
          <ThemedText style={styles.subtitle}>
            Your order has been successfully delivered
          </ThemedText>
        </Animated.View>

        {order ? (
          <Animated.View
            entering={FadeInDown.delay(700).duration(500)}
            style={styles.orderCard}
          >
            <LinearGradient
              colors={GradientColors.card}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.orderRow}>
              <ThemedText style={styles.orderLabel}>Order ID</ThemedText>
              <ThemedText style={styles.orderValue}>#{order.id.slice(-6)}</ThemedText>
            </View>
            <View style={styles.orderRow}>
              <ThemedText style={styles.orderLabel}>Item</ThemedText>
              <ThemedText style={styles.orderValue}>{order.itemType}</ThemedText>
            </View>
            <View style={styles.orderRow}>
              <ThemedText style={styles.orderLabel}>Amount Paid</ThemedText>
              <ThemedText style={styles.orderAmount}>Rs.{order.totalPrice}</ThemedText>
            </View>
            {order.deliveryPartnerName ? (
              <View style={styles.orderRow}>
                <ThemedText style={styles.orderLabel}>Delivered by</ThemedText>
                <View style={styles.partnerRow}>
                  <ThemedText style={styles.orderValue}>{order.deliveryPartnerName}</ThemedText>
                  <View style={styles.ratingBadge}>
                    <Feather name="star" size={12} color={Colors.dark.warning} />
                    <ThemedText style={styles.ratingText}>{order.deliveryPartnerRating}</ThemedText>
                  </View>
                </View>
              </View>
            ) : null}
          </Animated.View>
        ) : null}

        <Animated.View
          entering={FadeInDown.delay(900).duration(500)}
          style={styles.buttonContainer}
        >
          <Pressable style={styles.homeButton} onPress={handleGoHome}>
            <LinearGradient
              colors={GradientColors.button}
              style={styles.homeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <ThemedText style={styles.homeText}>Back to Home</ThemedText>
            </LinearGradient>
          </Pressable>
        </Animated.View>
      </View>

      <Modal
        visible={showFeedback}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFeedback(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={ZoomIn.duration(300)} style={styles.feedbackModal}>
            <View style={styles.feedbackHeader}>
              <ThemedText style={styles.feedbackTitle}>How was your experience?</ThemedText>
              <Pressable onPress={() => setShowFeedback(false)}>
                <Feather name="x" size={24} color={Colors.dark.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.ratingContainer}>
              {RATING_OPTIONS.map((option) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.ratingOption,
                    selectedRating === option.value && styles.ratingOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedRating(option.value);
                    Haptics.selectionAsync();
                  }}
                >
                  <Feather
                    name={option.icon}
                    size={32}
                    color={
                      selectedRating === option.value
                        ? Colors.dark.primary
                        : Colors.dark.textSecondary
                    }
                  />
                  <ThemedText
                    style={[
                      styles.ratingLabel,
                      selectedRating === option.value && styles.ratingLabelSelected,
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <TextInput
              style={styles.feedbackInput}
              placeholder="Tell us more (optional)"
              placeholderTextColor={Colors.dark.textDisabled}
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              numberOfLines={3}
            />

            <Pressable
              style={[styles.submitButton, !selectedRating && styles.submitButtonDisabled]}
              onPress={handleSubmitFeedback}
              disabled={!selectedRating}
            >
              <LinearGradient
                colors={selectedRating ? GradientColors.button : ['#444', '#333']}
                style={styles.submitGradient}
              >
                <ThemedText style={styles.submitText}>Submit Feedback</ThemedText>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing['2xl'],
  },
  particle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  checkContainer: {
    marginBottom: Spacing.lg,
  },
  checkGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.glow,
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
  orderCard: {
    width: '100%',
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  orderValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  orderAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  partnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(245,158,11,0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.dark.warning,
  },
  buttonContainer: {
    width: '100%',
    marginTop: Spacing.xl,
  },
  homeButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  homeGradient: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  feedbackModal: {
    width: '100%',
    backgroundColor: Colors.dark.backgroundRoot,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  feedbackTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  ratingOption: {
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  ratingOptionSelected: {
    backgroundColor: 'rgba(59,130,246,0.15)',
  },
  ratingLabel: {
    fontSize: 10,
    color: Colors.dark.textSecondary,
  },
  ratingLabelSelected: {
    color: Colors.dark.primary,
    fontWeight: '500',
  },
  feedbackInput: {
    height: 80,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.dark.text,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.dark.border,
    marginBottom: Spacing.lg,
  },
  submitButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitGradient: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
