import React from 'react';
import { View, StyleSheet, FlatList, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors } from '@/constants/theme';
import { useAuth, Order } from '@/contexts/AuthContext';

type OrderHistoryScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const getStatusColor = (status: Order['status']) => {
  switch (status) {
    case 'delivered':
      return Colors.dark.success;
    case 'pending':
      return Colors.dark.warning;
    case 'accepted':
    case 'picked_up':
    case 'out_for_delivery':
      return Colors.dark.primary;
    default:
      return Colors.dark.textSecondary;
  }
};

const getStatusLabel = (status: Order['status']) => {
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

function OrderCard({ order, index }: { order: Order; index: number }) {
  const statusColor = getStatusColor(order.status);

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).duration(300)}
      style={styles.orderCard}
    >
      <LinearGradient colors={GradientColors.card} style={StyleSheet.absoluteFill} />
      
      <View style={styles.orderHeader}>
        <View>
          <ThemedText style={styles.orderId}>Order #{order.id.slice(-6)}</ThemedText>
          <ThemedText style={styles.orderDate}>
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </ThemedText>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <ThemedText style={[styles.statusText, { color: statusColor }]}>
            {getStatusLabel(order.status)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <View style={styles.detailRow}>
          <Feather name="package" size={14} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.detailText}>{order.itemType}</ThemedText>
        </View>
        <View style={styles.detailRow}>
          <Feather name="map-pin" size={14} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.detailText} numberOfLines={1}>
            {order.pickupLocation}
          </ThemedText>
        </View>
        <View style={styles.detailRow}>
          <Feather name="navigation" size={14} color={Colors.dark.textSecondary} />
          <ThemedText style={styles.detailText} numberOfLines={1}>
            {order.dropLocation}
          </ThemedText>
        </View>
      </View>

      <View style={styles.orderFooter}>
        <ThemedText style={styles.orderTotal}>Rs.{order.totalPrice}</ThemedText>
        <ThemedText style={styles.paymentMethod}>{order.paymentMethod}</ThemedText>
      </View>
    </Animated.View>
  );
}

export default function OrderHistoryScreen({ navigation }: OrderHistoryScreenProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { orders } = useAuth();

  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <ThemedText type="h2" style={styles.headerTitle}>Order History</ThemedText>
      </View>

      {sortedOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Feather name="inbox" size={48} color={Colors.dark.textSecondary} />
          </View>
          <ThemedText style={styles.emptyTitle}>No Orders Yet</ThemedText>
          <ThemedText style={styles.emptyText}>
            Your order history will appear here
          </ThemedText>
          <Pressable
            style={styles.newOrderButton}
            onPress={() => navigation.navigate('OrderCreation', {})}
          >
            <LinearGradient
              colors={GradientColors.button}
              style={styles.newOrderGradient}
            >
              <Feather name="plus" size={20} color="#FFF" />
              <ThemedText style={styles.newOrderText}>Create Order</ThemedText>
            </LinearGradient>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={sortedOrders}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => <OrderCard order={item} index={index} />}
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
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  headerTitle: {
    fontSize: 22,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  orderCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.md,
    overflow: 'hidden',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600',
  },
  orderDate: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderDetails: {
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  detailText: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  orderTotal: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  paymentMethod: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textTransform: 'capitalize',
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
    marginBottom: Spacing.xl,
  },
  newOrderButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  newOrderGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    height: 48,
  },
  newOrderText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
