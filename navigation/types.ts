import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Splash: undefined;
  RoleSelection: undefined;
  Auth: { mode: 'login' | 'signup'; role: 'customer' | 'delivery_partner' };
  CustomerTabs: NavigatorScreenParams<CustomerTabParamList>;
  DeliveryPartnerTabs: NavigatorScreenParams<DeliveryPartnerTabParamList>;
  OrderCreation: { serviceType?: string };
  Payment: { order: any };
  Tracking: { orderId: string };
  Success: { orderId: string };
  ActiveDelivery: { orderId: string };
  Subscriptions: undefined;
  OrderHistory: undefined;
  Profile: undefined;
};

export type CustomerTabParamList = {
  HomeTab: undefined;
  OrdersTab: undefined;
  SubscriptionsTab: undefined;
  ProfileTab: undefined;
};

export type DeliveryPartnerTabParamList = {
  DashboardTab: undefined;
  AvailableOrdersTab: undefined;
  ProfileTab: undefined;
};

export type CustomerHomeStackParamList = {
  CustomerHome: undefined;
  OrderCreation: { serviceType?: string };
  Payment: { order: any };
  Tracking: { orderId: string };
  Success: { orderId: string };
};

export type DeliveryPartnerDashboardStackParamList = {
  PartnerDashboard: undefined;
  ActiveDelivery: { orderId: string };
  Success: { orderId: string };
};
