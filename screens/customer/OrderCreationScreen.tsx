import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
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

type OrderCreationScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'OrderCreation'>;
  route: RouteProp<RootStackParamList, 'OrderCreation'>;
};

const ITEM_TYPES = ['Document', 'Food', 'Parcel', 'Medicine', 'Grocery', 'Other'];

const TIME_SLOTS = [
  { id: '1', time: '30 min', label: 'ASAP' },
  { id: '2', time: '1 hour', label: '1 hr' },
  { id: '3', time: '2 hours', label: '2 hrs' },
  { id: '4', time: '3 hours', label: '3 hrs' },
  { id: '5', time: '4 hours', label: '4 hrs' },
];

export default function OrderCreationScreen({ navigation, route }: OrderCreationScreenProps) {
  const insets = useSafeAreaInsets();
  const { subscription } = useAuth();

  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [itemType, setItemType] = useState(route.params?.serviceType || 'Document');
  const [itemDescription, setItemDescription] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('1');
  const [printoutPages, setPrintoutPages] = useState(0);
  const [isPriority, setIsPriority] = useState(false);
  const [showItemTypes, setShowItemTypes] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const basePrice = 25;
  const printoutCost = printoutPages * 3;
  const priorityCost = isPriority ? 5 : 0;

  const subscriptionDiscount = useMemo(() => {
    if (!subscription || subscription.status !== 'active') return 0;
    if (subscription.plan === 'premium') return basePrice;
    if (subscription.plan === 'standard') return basePrice * 0.5;
    return 0;
  }, [subscription]);

  const totalPrice = basePrice + printoutCost + priorityCost - subscriptionDiscount;

  const handleProceedToPayment = () => {
    const newErrors: { [key: string]: string } = {};

    if (!pickupLocation.trim()) {
      newErrors.pickup = 'Pickup location is required';
    }
    if (!dropLocation.trim()) {
      newErrors.drop = 'Drop location is required';
    }
    if (!itemDescription.trim()) {
      newErrors.description = 'Item description is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const order = {
      pickupLocation,
      dropLocation,
      itemType,
      itemDescription,
      timeSlot: TIME_SLOTS.find(t => t.id === selectedTimeSlot)?.time || '30 min',
      printoutPages,
      isPriority,
      basePrice,
      totalPrice: Math.max(0, totalPrice),
      paymentMethod: '',
    };

    navigation.navigate('Payment', { order });
  };

  const handleCallSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('tel:8826262858');
  };

  const renderInput = (
    placeholder: string,
    value: string,
    onChangeText: (text: string) => void,
    icon: keyof typeof Feather.glyphMap,
    errorKey: string,
    multiline = false
  ) => (
    <View style={styles.inputWrapper}>
      <View style={[styles.inputContainer, errors[errorKey] && styles.inputError]}>
        <Feather name={icon} size={20} color={Colors.dark.textSecondary} />
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          placeholder={placeholder}
          placeholderTextColor={Colors.dark.textDisabled}
          value={value}
          onChangeText={(text) => {
            onChangeText(text);
            if (errors[errorKey]) {
              setErrors(prev => ({ ...prev, [errorKey]: '' }));
            }
          }}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
        />
      </View>
      {errors[errorKey] ? (
        <ThemedText style={styles.errorText}>{errors[errorKey]}</ThemedText>
      ) : null}
    </View>
  );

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
        <ThemedText style={styles.headerTitle}>Create Order</ThemedText>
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
          <ThemedText style={styles.sectionTitle}>Locations</ThemedText>
          {renderInput('Pickup Location', pickupLocation, setPickupLocation, 'map-pin', 'pickup')}
          {renderInput('Drop Location', dropLocation, setDropLocation, 'navigation', 'drop')}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Item Details</ThemedText>
          
          <Pressable
            style={styles.dropdownButton}
            onPress={() => setShowItemTypes(!showItemTypes)}
          >
            <Feather name="package" size={20} color={Colors.dark.textSecondary} />
            <ThemedText style={styles.dropdownText}>{itemType}</ThemedText>
            <Feather
              name={showItemTypes ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={Colors.dark.textSecondary}
            />
          </Pressable>

          {showItemTypes ? (
            <View style={styles.dropdownList}>
              {ITEM_TYPES.map((type) => (
                <Pressable
                  key={type}
                  style={[
                    styles.dropdownItem,
                    itemType === type && styles.dropdownItemSelected,
                  ]}
                  onPress={() => {
                    setItemType(type);
                    setShowItemTypes(false);
                    Haptics.selectionAsync();
                  }}
                >
                  <ThemedText
                    style={[
                      styles.dropdownItemText,
                      itemType === type && styles.dropdownItemTextSelected,
                    ]}
                  >
                    {type}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          ) : null}

          {renderInput('Item Description', itemDescription, setItemDescription, 'file-text', 'description', true)}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Time Slot</ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.timeSlotsContainer}
          >
            {TIME_SLOTS.map((slot) => (
              <Pressable
                key={slot.id}
                style={[
                  styles.timeSlot,
                  selectedTimeSlot === slot.id && styles.timeSlotSelected,
                ]}
                onPress={() => {
                  setSelectedTimeSlot(slot.id);
                  Haptics.selectionAsync();
                }}
              >
                <ThemedText
                  style={[
                    styles.timeSlotLabel,
                    selectedTimeSlot === slot.id && styles.timeSlotLabelSelected,
                  ]}
                >
                  {slot.label}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Additional Services</ThemedText>

          <View style={styles.addonCard}>
            <View style={styles.addonHeader}>
              <View style={styles.addonInfo}>
                <Feather name="printer" size={20} color={Colors.dark.primary} />
                <View>
                  <ThemedText style={styles.addonTitle}>Printout Delivery</ThemedText>
                  <ThemedText style={styles.addonPrice}>Rs.3 per page</ThemedText>
                </View>
              </View>
              <View style={styles.counterContainer}>
                <Pressable
                  style={styles.counterButton}
                  onPress={() => {
                    if (printoutPages > 0) {
                      setPrintoutPages(printoutPages - 1);
                      Haptics.selectionAsync();
                    }
                  }}
                >
                  <Feather name="minus" size={18} color={Colors.dark.text} />
                </Pressable>
                <ThemedText style={styles.counterValue}>{printoutPages}</ThemedText>
                <Pressable
                  style={styles.counterButton}
                  onPress={() => {
                    setPrintoutPages(printoutPages + 1);
                    Haptics.selectionAsync();
                  }}
                >
                  <Feather name="plus" size={18} color={Colors.dark.text} />
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.addonCard}>
            <View style={styles.addonHeader}>
              <View style={styles.addonInfo}>
                <Feather name="zap" size={20} color={Colors.dark.warning} />
                <View>
                  <ThemedText style={styles.addonTitle}>Priority Delivery</ThemedText>
                  <ThemedText style={styles.addonPrice}>+Rs.5 (10-15 min faster)</ThemedText>
                </View>
              </View>
              <Pressable
                style={[styles.toggle, isPriority && styles.toggleActive]}
                onPress={() => {
                  setIsPriority(!isPriority);
                  Haptics.selectionAsync();
                }}
              >
                <View style={[styles.toggleThumb, isPriority && styles.toggleThumbActive]} />
              </Pressable>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.section}>
          <View style={styles.priceCard}>
            <LinearGradient
              colors={GradientColors.card}
              style={StyleSheet.absoluteFill}
            />
            <ThemedText style={styles.priceTitle}>Price Summary</ThemedText>
            
            <View style={styles.priceRow}>
              <ThemedText style={styles.priceLabel}>Base Delivery</ThemedText>
              <ThemedText style={styles.priceValue}>Rs.{basePrice}</ThemedText>
            </View>
            
            {printoutPages > 0 ? (
              <View style={styles.priceRow}>
                <ThemedText style={styles.priceLabel}>Printout ({printoutPages} pages)</ThemedText>
                <ThemedText style={styles.priceValue}>Rs.{printoutCost}</ThemedText>
              </View>
            ) : null}
            
            {isPriority ? (
              <View style={styles.priceRow}>
                <ThemedText style={styles.priceLabel}>Priority Delivery</ThemedText>
                <ThemedText style={styles.priceValue}>Rs.{priorityCost}</ThemedText>
              </View>
            ) : null}
            
            {subscriptionDiscount > 0 ? (
              <View style={styles.priceRow}>
                <ThemedText style={[styles.priceLabel, { color: Colors.dark.success }]}>
                  Subscription Discount
                </ThemedText>
                <ThemedText style={[styles.priceValue, { color: Colors.dark.success }]}>
                  -Rs.{subscriptionDiscount}
                </ThemedText>
              </View>
            ) : null}
            
            <View style={styles.priceDivider} />
            
            <View style={styles.priceRow}>
              <ThemedText style={styles.totalLabel}>Total</ThemedText>
              <ThemedText style={styles.totalValue}>Rs.{Math.max(0, totalPrice)}</ThemedText>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={[styles.bottomContainer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <Pressable
          style={styles.proceedButton}
          onPress={handleProceedToPayment}
        >
          <LinearGradient
            colors={GradientColors.button}
            style={styles.proceedGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <ThemedText style={styles.proceedText}>Proceed to Payment</ThemedText>
            <Feather name="arrow-right" size={20} color="#FFF" />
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
    marginBottom: Spacing.xs,
  },
  inputWrapper: {
    gap: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: Spacing.inputHeight,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  inputError: {
    borderColor: Colors.dark.error,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.dark.text,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: Spacing.md,
  },
  errorText: {
    color: Colors.dark.error,
    fontSize: 12,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: Spacing.inputHeight,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  dropdownText: {
    flex: 1,
    fontSize: 15,
  },
  dropdownList: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  dropdownItemSelected: {
    backgroundColor: 'rgba(59,130,246,0.15)',
  },
  dropdownItemText: {
    fontSize: 15,
  },
  dropdownItemTextSelected: {
    color: Colors.dark.primary,
    fontWeight: '500',
  },
  timeSlotsContainer: {
    gap: Spacing.sm,
  },
  timeSlot: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.dark.backgroundDefault,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  timeSlotSelected: {
    backgroundColor: 'rgba(59,130,246,0.15)',
    borderColor: Colors.dark.primary,
  },
  timeSlotLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeSlotLabelSelected: {
    color: Colors.dark.primary,
  },
  addonCard: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  addonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addonInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  addonTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  addonPrice: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValue: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.backgroundSecondary,
    padding: 2,
  },
  toggleActive: {
    backgroundColor: Colors.dark.primary,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
  },
  toggleThumbActive: {
    transform: [{ translateX: 22 }],
  },
  priceCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  priceTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  priceDivider: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginVertical: Spacing.sm,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 24,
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
  proceedButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  proceedGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    gap: Spacing.sm,
  },
  proceedText: {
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
