import React from 'react';
import { View, StyleSheet, Pressable, FlatList } from 'react-native';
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
import { useAuth, Order } from '@/contexts/AuthContext';

type AvailableOrdersScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const MOCK_AVAILABLE_ORDERS = [
  {
    id: 'order1',
    customerName: 'Rahul Sharma',
    pickupLocation: '123 Main Street, Sector 14',
    dropLocation: '456 Park Avenue, Sector 22',
    itemType: 'Document',
    distance: '2.5 km',
    earnings: 35,
    eta: '15 min',
  },
  {
    id: 'order2',
    customerName: 'Priya Patel',
    pickupLocation: 'Food Court, City Mall',
    dropLocation: '789 Residential Colony, Block C',
    itemType: 'Food',
    distance: '1.8 km',
    earnings: 28,
    eta: '12 min',
  },
  {
    id: 'order3',
    customerName: 'Amit Kumar',
    pickupLocation: 'Medical Store, Market Road',
    dropLocation: '321 Green Park, Phase 2',
    itemType: 'Medicine',
    distance: '3.2 km',
    earnings: 45,
    eta: '20 min',
  },
];

function OrderCard({
  order,
  onAccept,
  onReject,
  index,
}: {
  order: typeof MOCK_AVAILABLE_ORDERS[0];
  onAccept: () => void;
  onReject: () => void;
  index: number;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).duration(400)}
      style={[styles.orderCard, animatedStyle]}
    >
      <LinearGradient colors={GradientColors.card} style={StyleSheet.absoluteFill} />

      <View style={styles.orderHeader}>
        <View style={styles.customerInfo}>
          <View style={styles.customerAvatar}>
            <Feather name="user" size={16} color={Colors.dark.primary} />
          </View>
          <ThemedText style={styles.customerName}>{order.customerName}</ThemedText>
        </View>
        <View style={styles.earningsBadge}>
          <ThemedText style={styles.earningsText}>Rs.{order.earnings}</ThemedText>
        </View>
      </View>

      <View style={styles.locationContainer}>
        <View style={styles.locationRow}>
          <View style={[styles.locationIcon, { backgroundColor: 'rgba(59,130,246,0.15)' }]}>
            <Feather name="map-pin" size={14} color={Colors.dark.primary} />
          </View>
          <View style={styles.locationInfo}>
            <ThemedText style={styles.locationLabel}>Pickup</ThemedText>
            <ThemedText style={styles.locationText} numberOfLines={1}>
              {order.pickupLocation}
            </ThemedText>
          </View>
        </View>

        <View style={styles.locationDivider}>
          <View style={styles.dividerLine} />
        </View>

        <View style={styles.locationRow}>
          <View style={[styles.locationIcon, { backgroundColor: 'rgba(16,185,129,0.15)' }]}>
            <Feather name="navigation" size={14} color={Colors.dark.success} />
          </View>
          <View style={styles.locationInfo}>
            <ThemedText style={styles.locationLabel}>Drop</ThemedText>
            <ThemedText style={styles.locationText} numberOfLines={1}>
              {order.dropLocation}
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.orderMeta}>
        <View style={styles.metaItem}>
          <Feather name="package" size={14} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.metaText}>{order.itemType}</ThemedText>
        </View>
        <View style={styles.metaItem}>
          <Feather name="navigation" size={14} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.metaText}>{order.distance}</ThemedText>
        </View>
        <View style={styles.metaItem}>
          <Feather name="clock" size={14} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.metaText}>{order.eta}</ThemedText>
        </View>
      </View>

      <View style={styles.actionButtons}>
        <Pressable
          style={styles.rejectButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onReject();
          }}
        >
          <Feather name="x" size={20} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.rejectText}>Reject</ThemedText>
        </Pressable>

        <Pressable
          style={styles.acceptButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            scale.value = withSpring(0.95, {}, () => {
              scale.value = withSpring(1);
            });
            onAccept();
          }}
        >
          <LinearGradient
            colors={GradientColors.button}
            style={styles.acceptGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Feather name="check" size={20} color="#FFF" />
            <ThemedText style={styles.acceptText}>Accept</ThemedText>
          </LinearGradient>
        </Pressable>
      </View>
    </Animated.View>
  );
}

export default function AvailableOrdersScreen({ navigation }: AvailableOrdersScreenProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { deliveryPartnerData, acceptOrder } = useAuth();

  const [orders, setOrders] = React.useState(MOCK_AVAILABLE_ORDERS);

  const handleAcceptOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      await acceptOrder(orderId);
      setOrders(orders.filter(o => o.id !== orderId));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.navigate('ActiveDelivery', { orderId });
    }
  };

  const handleRejectOrder = (orderId: string) => {
    setOrders(orders.filter(o => o.id !== orderId));
  };

  const isOnline = deliveryPartnerData?.isOnline ?? false;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <ThemedText type="h2" style={styles.headerTitle}>Available Orders</ThemedText>
        <View style={[styles.statusBadge, isOnline ? styles.statusOnline : styles.statusOffline]}>
          <View style={[styles.statusDot, isOnline ? styles.dotOnline : styles.dotOffline]} />
          <ThemedText style={styles.statusText}>
            {isOnline ? 'Online' : 'Offline'}
          </ThemedText>
        </View>
      </View>

      {!isOnline ? (
        <View style={styles.offlineContainer}>
          <View style={styles.offlineIcon}>
            <Feather name="wifi-off" size={48} color={Colors.dark.textSecondary} />
          </View>
          <ThemedText style={styles.offlineTitle}>You're Offline</ThemedText>
          <ThemedText style={styles.offlineText}>
            Go online to start receiving orders
          </ThemedText>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Feather name="inbox" size={48} color={Colors.dark.textSecondary} />
          </View>
          <ThemedText style={styles.emptyTitle}>No Orders Available</ThemedText>
          <ThemedText style={styles.emptyText}>
            New orders will appear here
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <OrderCard
              order={item}
              index={index}
              onAccept={() => handleAcceptOrder(item.id)}
              onReject={() => handleRejectOrder(item.id)}
            />
          )}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: tabBarHeight + Spacing['4xl'] },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  headerTitle: {
    fontSize: 22,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  statusOnline: {
    backgroundColor: 'rgba(16,185,129,0.15)',
  },
  statusOffline: {
    backgroundColor: 'rgba(107,114,128,0.15)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotOnline: {
    backgroundColor: Colors.dark.success,
  },
  dotOffline: {
    backgroundColor: Colors.dark.textSecondary,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  orderCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    padding: Spacing.lg,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  customerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customerName: {
    fontSize: 15,
    fontWeight: '600',
  },
  earningsBadge: {
    backgroundColor: 'rgba(59,130,246,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  earningsText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  locationContainer: {
    gap: Spacing.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  locationIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '500',
  },
  locationDivider: {
    paddingLeft: 14,
  },
  dividerLine: {
    width: 1,
    height: 16,
    backgroundColor: Colors.dark.border,
    marginLeft: 0,
  },
  orderMeta: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  metaText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.dark.backgroundSecondary,
    gap: Spacing.sm,
  },
  rejectText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.dark.textSecondary,
  },
  acceptButton: {
    flex: 1,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  acceptGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    gap: Spacing.sm,
  },
  acceptText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  offlineContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  offlineIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.dark.backgroundDefault,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  offlineTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  offlineText: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.dark.backgroundDefault,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
  },
});
