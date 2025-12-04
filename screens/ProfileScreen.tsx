import React from 'react';
import { View, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

type ProfileScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
};

const MENU_ITEMS = [
  { id: 'orders', icon: 'package' as const, label: 'Order History', screen: 'OrderHistory' },
  { id: 'subscriptions', icon: 'credit-card' as const, label: 'Subscriptions', screen: 'Subscriptions' },
  { id: 'addresses', icon: 'map-pin' as const, label: 'Saved Addresses', screen: null },
  { id: 'payment', icon: 'dollar-sign' as const, label: 'Payment Methods', screen: null },
  { id: 'help', icon: 'help-circle' as const, label: 'Help & Support', screen: null },
  { id: 'about', icon: 'info' as const, label: 'About LocalMate', screen: null },
];

export default function ProfileScreen({ navigation }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user, subscription, logout, deliveryPartnerData } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await logout();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Splash' }],
            });
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Delete',
              'This will permanently delete all your data. Are you absolutely sure?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, Delete',
                  style: 'destructive',
                  onPress: async () => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    await logout();
                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'Splash' }],
                    });
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  const handleMenuPress = (item: typeof MENU_ITEMS[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const isDeliveryPartner = user?.role === 'delivery_partner';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF10', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <ThemedText type="h2" style={styles.headerTitle}>Profile</ThemedText>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarHeight + Spacing['4xl'] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)} style={styles.profileCard}>
          <LinearGradient colors={GradientColors.card} style={StyleSheet.absoluteFill} />
          <View style={styles.avatarContainer}>
            <LinearGradient colors={GradientColors.button} style={styles.avatar}>
              <Feather name="user" size={32} color="#FFF" />
            </LinearGradient>
            <View style={styles.roleBadge}>
              <ThemedText style={styles.roleText}>
                {isDeliveryPartner ? 'Partner' : 'Customer'}
              </ThemedText>
            </View>
          </View>
          <ThemedText style={styles.userName}>{user?.name || 'Guest'}</ThemedText>
          <ThemedText style={styles.userContact}>{user?.phone || ''}</ThemedText>
          <ThemedText style={styles.userContact}>{user?.email || ''}</ThemedText>

          {isDeliveryPartner && deliveryPartnerData ? (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <ThemedText style={styles.statValue}>Rs.{deliveryPartnerData.todayEarnings.toFixed(0)}</ThemedText>
                <ThemedText style={styles.statLabel}>Today</ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <ThemedText style={styles.statValue}>{deliveryPartnerData.totalDeliveries}</ThemedText>
                <ThemedText style={styles.statLabel}>Deliveries</ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <ThemedText style={styles.statValue}>{deliveryPartnerData.rating}</ThemedText>
                <ThemedText style={styles.statLabel}>Rating</ThemedText>
              </View>
            </View>
          ) : subscription && subscription.status === 'active' ? (
            <View style={styles.subscriptionBadge}>
              <Feather name="check-circle" size={14} color={Colors.dark.success} />
              <ThemedText style={styles.subscriptionText}>
                {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Plan Active
              </ThemedText>
            </View>
          ) : null}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.menuSection}>
          {MENU_ITEMS.filter(item => {
            if (isDeliveryPartner) {
              return !['orders', 'subscriptions'].includes(item.id);
            }
            return true;
          }).map((item, index) => (
            <Pressable
              key={item.id}
              style={styles.menuItem}
              onPress={() => handleMenuPress(item)}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconContainer}>
                  <Feather name={item.icon} size={20} color={Colors.dark.primary} />
                </View>
                <ThemedText style={styles.menuLabel}>{item.label}</ThemedText>
              </View>
              <Feather name="chevron-right" size={20} color={Colors.dark.textSecondary} />
            </Pressable>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.dangerSection}>
          <Pressable style={styles.logoutButton} onPress={handleLogout}>
            <Feather name="log-out" size={20} color={Colors.dark.error} />
            <ThemedText style={styles.logoutText}>Logout</ThemedText>
          </Pressable>

          <Pressable style={styles.deleteButton} onPress={handleDeleteAccount}>
            <Feather name="trash-2" size={20} color={Colors.dark.error} />
            <ThemedText style={styles.deleteText}>Delete Account</ThemedText>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.footer}>
          <ThemedText style={styles.footerText}>LocalMate v1.0.0</ThemedText>
          <ThemedText style={styles.footerText}>Your Local Delivery Partner</ThemedText>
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
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  profileCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    overflow: 'hidden',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFF',
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  userContact: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.lg,
    gap: Spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.dark.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.dark.border,
  },
  subscriptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.lg,
  },
  subscriptionText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.dark.success,
  },
  menuSection: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  dangerSection: {
    gap: Spacing.md,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.dark.error,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  deleteText: {
    fontSize: 14,
    color: Colors.dark.error,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  footerText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
});
