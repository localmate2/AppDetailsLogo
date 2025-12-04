import React from 'react';
import { View, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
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

const { width } = Dimensions.get('window');

type PartnerDashboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function EarningsChart({ data }: { data: number[] }) {
  const maxEarning = Math.max(...data, 1);

  return (
    <View style={styles.chartContainer}>
      {data.map((earning, index) => (
        <View key={index} style={styles.chartColumn}>
          <View style={styles.chartBarContainer}>
            <LinearGradient
              colors={GradientColors.button}
              style={[
                styles.chartBar,
                { height: `${(earning / maxEarning) * 100}%` },
              ]}
            />
          </View>
          <ThemedText style={styles.chartLabel}>{DAYS[index]}</ThemedText>
        </View>
      ))}
    </View>
  );
}

function StatCard({
  icon,
  value,
  label,
  color,
  delay,
}: {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  label: string;
  color: string;
  delay: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400)} style={styles.statCard}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
        <Feather name={icon} size={20} color={color} />
      </View>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
    </Animated.View>
  );
}

export default function PartnerDashboardScreen({ navigation }: PartnerDashboardScreenProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user, deliveryPartnerData, toggleOnlineStatus, activeOrder } = useAuth();

  const toggleScale = useSharedValue(1);

  const handleToggleOnline = async () => {
    toggleScale.value = withSpring(0.95, {}, () => {
      toggleScale.value = withSpring(1);
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleOnlineStatus();
  };

  const toggleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: toggleScale.value }],
  }));

  const isOnline = deliveryPartnerData?.isOnline ?? false;
  const todayEarnings = deliveryPartnerData?.todayEarnings ?? 0;
  const weeklyEarnings = deliveryPartnerData?.weeklyEarnings ?? [0, 0, 0, 0, 0, 0, 0];
  const rating = deliveryPartnerData?.rating ?? 4.8;
  const totalDeliveries = deliveryPartnerData?.totalDeliveries ?? 0;
  const acceptanceRate = deliveryPartnerData?.acceptanceRate ?? 95;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Feather name="user" size={24} color={Colors.dark.primary} />
            </View>
            <View style={[styles.statusDot, isOnline ? styles.statusOnline : styles.statusOffline]} />
          </View>
          <View>
            <ThemedText style={styles.greeting}>Hello, {user?.name || 'Partner'}</ThemedText>
            <ThemedText style={[styles.statusText, isOnline ? styles.statusTextOnline : styles.statusTextOffline]}>
              {isOnline ? 'Online' : 'Offline'}
            </ThemedText>
          </View>
        </View>

        <Animated.View style={toggleAnimatedStyle}>
          <Pressable
            style={[styles.toggleButton, isOnline && styles.toggleButtonActive]}
            onPress={handleToggleOnline}
          >
            <View style={[styles.toggleThumb, isOnline && styles.toggleThumbActive]} />
          </Pressable>
        </Animated.View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarHeight + Spacing['4xl'] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <LinearGradient
            colors={GradientColors.button}
            style={styles.earningsCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <ThemedText style={styles.earningsLabel}>Today's Earnings</ThemedText>
            <ThemedText style={styles.earningsValue}>Rs.{todayEarnings.toFixed(0)}</ThemedText>
            <View style={styles.earningsFooter}>
              <View style={styles.earningsInfo}>
                <Feather name="trending-up" size={16} color="rgba(255,255,255,0.8)" />
                <ThemedText style={styles.earningsInfoText}>
                  {totalDeliveries} deliveries completed
                </ThemedText>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {activeOrder ? (
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <Pressable
              style={styles.activeDeliveryCard}
              onPress={() => navigation.navigate('ActiveDelivery', { orderId: activeOrder.id })}
            >
              <View style={styles.activeDeliveryBadge}>
                <View style={styles.pulseDot} />
                <ThemedText style={styles.activeDeliveryBadgeText}>Active Delivery</ThemedText>
              </View>
              <View style={styles.activeDeliveryContent}>
                <View style={styles.activeDeliveryInfo}>
                  <ThemedText style={styles.activeDeliveryText}>
                    {activeOrder.itemType} - Rs.{activeOrder.totalPrice}
                  </ThemedText>
                  <ThemedText style={styles.activeDeliverySubtext}>
                    Tap to view details
                  </ThemedText>
                </View>
                <Feather name="chevron-right" size={24} color={Colors.dark.primary} />
              </View>
            </Pressable>
          </Animated.View>
        ) : null}

        <View style={styles.statsGrid}>
          <StatCard
            icon="truck"
            value={totalDeliveries.toString()}
            label="Deliveries"
            color={Colors.dark.primary}
            delay={200}
          />
          <StatCard
            icon="star"
            value={rating.toFixed(1)}
            label="Rating"
            color={Colors.dark.warning}
            delay={250}
          />
          <StatCard
            icon="check-circle"
            value={`${acceptanceRate}%`}
            label="Acceptance"
            color={Colors.dark.success}
            delay={300}
          />
          <StatCard
            icon="clock"
            value="Active"
            label="Status"
            color={isOnline ? Colors.dark.success : Colors.dark.textSecondary}
            delay={350}
          />
        </View>

        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Weekly Earnings</ThemedText>
          <View style={styles.chartCard}>
            <LinearGradient colors={GradientColors.card} style={StyleSheet.absoluteFill} />
            <EarningsChart data={weeklyEarnings} />
            <View style={styles.chartTotal}>
              <ThemedText style={styles.chartTotalLabel}>This Week</ThemedText>
              <ThemedText style={styles.chartTotalValue}>
                Rs.{weeklyEarnings.reduce((a, b) => a + b, 0)}
              </ThemedText>
            </View>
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
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.dark.backgroundRoot,
  },
  statusOnline: {
    backgroundColor: Colors.dark.success,
  },
  statusOffline: {
    backgroundColor: Colors.dark.textSecondary,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
  },
  statusTextOnline: {
    color: Colors.dark.success,
  },
  statusTextOffline: {
    color: Colors.dark.textSecondary,
  },
  toggleButton: {
    width: 60,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.backgroundSecondary,
    padding: 2,
  },
  toggleButtonActive: {
    backgroundColor: Colors.dark.success,
  },
  toggleThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF',
  },
  toggleThumbActive: {
    transform: [{ translateX: 28 }],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  earningsCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    ...Shadows.large,
  },
  earningsLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  earningsValue: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFF',
    marginVertical: Spacing.sm,
  },
  earningsFooter: {
    marginTop: Spacing.md,
  },
  earningsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  earningsInfoText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  activeDeliveryCard: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
    gap: Spacing.md,
    ...Shadows.glow,
  },
  activeDeliveryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.success,
  },
  activeDeliveryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.dark.success,
  },
  activeDeliveryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeDeliveryInfo: {
    flex: 1,
  },
  activeDeliveryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  activeDeliverySubtext: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statCard: {
    width: (width - Spacing.xl * 2 - Spacing.md) / 2,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    gap: Spacing.sm,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  chartCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    overflow: 'hidden',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginBottom: Spacing.lg,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
    gap: Spacing.sm,
  },
  chartBarContainer: {
    width: 24,
    height: 100,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: '100%',
    borderRadius: BorderRadius.sm,
  },
  chartLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  chartTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  chartTotalLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  chartTotalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
});
