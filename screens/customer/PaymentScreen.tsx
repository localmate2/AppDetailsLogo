import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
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
import { useAuth } from '@/contexts/AuthContext';

type PaymentScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Payment'>;
  route: RouteProp<RootStackParamList, 'Payment'>;
};

const PAYMENT_METHODS = [
  { id: 'cash', name: 'Cash on Delivery', icon: 'dollar-sign' as const },
  { id: 'upi', name: 'UPI', icon: 'smartphone' as const },
  { id: 'card', name: 'Card', icon: 'credit-card' as const },
  { id: 'wallet', name: 'Wallet', icon: 'briefcase' as const },
];

export default function PaymentScreen({ navigation, route }: PaymentScreenProps) {
  const insets = useSafeAreaInsets();
  const { createOrder } = useAuth();
  const { order } = route.params;

  const [selectedMethod, setSelectedMethod] = useState('cash');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validatePayment = () => {
    const newErrors: { [key: string]: string } = {};

    if (selectedMethod === 'upi' && !upiId.includes('@')) {
      newErrors.upi = 'Please enter a valid UPI ID';
    }

    if (selectedMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length !== 16) {
        newErrors.cardNumber = 'Please enter a valid 16-digit card number';
      }
      if (!cardExpiry.match(/^\d{2}\/\d{2}$/)) {
        newErrors.cardExpiry = 'Please enter a valid expiry (MM/YY)';
      }
      if (cardCvv.length !== 3) {
        newErrors.cardCvv = 'Please enter a valid CVV';
      }
    }

    return newErrors;
  };

  const handleConfirmPayment = async () => {
    const validationErrors = validatePayment();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const newOrder = await createOrder({
        ...order,
        paymentMethod: selectedMethod,
      });

      setTimeout(() => {
        setIsLoading(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.replace('Tracking', { orderId: newOrder.id });
      }, 1500);
    } catch (error) {
      setIsLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleCallSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('tel:8826262858');
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted.slice(0, 19);
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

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
        <ThemedText style={styles.headerTitle}>Payment</ThemedText>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 120 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)} style={styles.section}>
          <View style={styles.orderSummaryCard}>
            <LinearGradient
              colors={GradientColors.card}
              style={StyleSheet.absoluteFill}
            />
            <ThemedText style={styles.cardTitle}>Order Summary</ThemedText>
            
            <View style={styles.summaryRow}>
              <View style={styles.summaryIconContainer}>
                <Feather name="map-pin" size={16} color={Colors.dark.primary} />
              </View>
              <View style={styles.summaryTextContainer}>
                <ThemedText style={styles.summaryLabel}>Pickup</ThemedText>
                <ThemedText style={styles.summaryValue}>{order.pickupLocation}</ThemedText>
              </View>
            </View>
            
            <View style={styles.summaryRow}>
              <View style={styles.summaryIconContainer}>
                <Feather name="navigation" size={16} color={Colors.dark.accent} />
              </View>
              <View style={styles.summaryTextContainer}>
                <ThemedText style={styles.summaryLabel}>Drop</ThemedText>
                <ThemedText style={styles.summaryValue}>{order.dropLocation}</ThemedText>
              </View>
            </View>
            
            <View style={styles.summaryDivider} />
            
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Item Type</ThemedText>
              <ThemedText style={styles.summaryValue}>{order.itemType}</ThemedText>
            </View>
            
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Time Slot</ThemedText>
              <ThemedText style={styles.summaryValue}>{order.timeSlot}</ThemedText>
            </View>

            {order.printoutPages > 0 ? (
              <View style={styles.summaryRow}>
                <ThemedText style={styles.summaryLabel}>Printout Pages</ThemedText>
                <ThemedText style={styles.summaryValue}>{order.printoutPages}</ThemedText>
              </View>
            ) : null}

            {order.isPriority ? (
              <View style={styles.priorityBadge}>
                <Feather name="zap" size={14} color={Colors.dark.warning} />
                <ThemedText style={styles.priorityText}>Priority Delivery</ThemedText>
              </View>
            ) : null}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Payment Method</ThemedText>
          
          {PAYMENT_METHODS.map((method) => (
            <Pressable
              key={method.id}
              style={[
                styles.paymentMethodCard,
                selectedMethod === method.id && styles.paymentMethodSelected,
              ]}
              onPress={() => {
                setSelectedMethod(method.id);
                setErrors({});
                Haptics.selectionAsync();
              }}
            >
              <View style={styles.paymentMethodLeft}>
                <View
                  style={[
                    styles.radioOuter,
                    selectedMethod === method.id && styles.radioOuterSelected,
                  ]}
                >
                  {selectedMethod === method.id ? (
                    <View style={styles.radioInner} />
                  ) : null}
                </View>
                <Feather
                  name={method.icon}
                  size={20}
                  color={
                    selectedMethod === method.id
                      ? Colors.dark.primary
                      : Colors.dark.textSecondary
                  }
                />
                <ThemedText
                  style={[
                    styles.paymentMethodName,
                    selectedMethod === method.id && styles.paymentMethodNameSelected,
                  ]}
                >
                  {method.name}
                </ThemedText>
              </View>
            </Pressable>
          ))}

          {selectedMethod === 'upi' ? (
            <Animated.View entering={FadeInDown.duration(300)} style={styles.paymentInputs}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, errors.upi && styles.inputError]}
                  placeholder="Enter UPI ID (e.g., name@upi)"
                  placeholderTextColor={Colors.dark.textDisabled}
                  value={upiId}
                  onChangeText={setUpiId}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                {errors.upi ? (
                  <ThemedText style={styles.errorText}>{errors.upi}</ThemedText>
                ) : null}
              </View>
            </Animated.View>
          ) : null}

          {selectedMethod === 'card' ? (
            <Animated.View entering={FadeInDown.duration(300)} style={styles.paymentInputs}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, errors.cardNumber && styles.inputError]}
                  placeholder="Card Number"
                  placeholderTextColor={Colors.dark.textDisabled}
                  value={cardNumber}
                  onChangeText={(text) => setCardNumber(formatCardNumber(text))}
                  keyboardType="number-pad"
                  maxLength={19}
                />
                {errors.cardNumber ? (
                  <ThemedText style={styles.errorText}>{errors.cardNumber}</ThemedText>
                ) : null}
              </View>
              
              <View style={styles.cardRow}>
                <View style={[styles.inputWrapper, { flex: 1 }]}>
                  <TextInput
                    style={[styles.input, errors.cardExpiry && styles.inputError]}
                    placeholder="MM/YY"
                    placeholderTextColor={Colors.dark.textDisabled}
                    value={cardExpiry}
                    onChangeText={(text) => setCardExpiry(formatExpiry(text))}
                    keyboardType="number-pad"
                    maxLength={5}
                  />
                  {errors.cardExpiry ? (
                    <ThemedText style={styles.errorText}>{errors.cardExpiry}</ThemedText>
                  ) : null}
                </View>
                
                <View style={[styles.inputWrapper, { flex: 1 }]}>
                  <TextInput
                    style={[styles.input, errors.cardCvv && styles.inputError]}
                    placeholder="CVV"
                    placeholderTextColor={Colors.dark.textDisabled}
                    value={cardCvv}
                    onChangeText={setCardCvv}
                    keyboardType="number-pad"
                    maxLength={3}
                    secureTextEntry
                  />
                  {errors.cardCvv ? (
                    <ThemedText style={styles.errorText}>{errors.cardCvv}</ThemedText>
                  ) : null}
                </View>
              </View>
            </Animated.View>
          ) : null}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.section}>
          <View style={styles.totalCard}>
            <ThemedText style={styles.totalLabel}>Total Amount</ThemedText>
            <ThemedText style={styles.totalAmount}>Rs.{order.totalPrice}</ThemedText>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <Pressable
          style={styles.confirmButton}
          onPress={handleConfirmPayment}
          disabled={isLoading}
        >
          <LinearGradient
            colors={GradientColors.button}
            style={styles.confirmGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <ThemedText style={styles.confirmText}>Confirm Payment</ThemedText>
                <Feather name="check" size={20} color="#FFF" />
              </>
            )}
          </LinearGradient>
        </Pressable>
      </View>

      <Pressable
        style={[styles.supportButton, { bottom: insets.bottom + 100 }]}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  orderSummaryCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  summaryIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTextContainer: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginVertical: Spacing.sm,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(245,158,11,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.dark.warning,
  },
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  paymentMethodSelected: {
    borderColor: Colors.dark.primary,
    backgroundColor: 'rgba(59,130,246,0.1)',
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.dark.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: Colors.dark.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.dark.primary,
  },
  paymentMethodName: {
    fontSize: 15,
    fontWeight: '500',
  },
  paymentMethodNameSelected: {
    color: Colors.dark.primary,
  },
  paymentInputs: {
    gap: Spacing.md,
    paddingLeft: Spacing.lg,
  },
  inputWrapper: {
    gap: Spacing.xs,
  },
  input: {
    height: Spacing.inputHeight,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 15,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  inputError: {
    borderColor: Colors.dark.error,
  },
  errorText: {
    color: Colors.dark.error,
    fontSize: 12,
  },
  cardRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.xl,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
    ...Shadows.glow,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    backgroundColor: Colors.dark.backgroundRoot,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  confirmButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  confirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    gap: Spacing.sm,
  },
  confirmText: {
    color: '#FFF',
    fontSize: 16,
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
