import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'customer' | 'delivery_partner';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Subscription {
  id: string;
  plan: 'tiffin' | 'standard' | 'premium';
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'cancelled';
}

export interface Order {
  id: string;
  pickupLocation: string;
  dropLocation: string;
  itemType: string;
  itemDescription: string;
  timeSlot: string;
  printoutPages: number;
  isPriority: boolean;
  basePrice: number;
  totalPrice: number;
  status: 'pending' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered';
  paymentMethod: string;
  createdAt: string;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerRating?: number;
}

export interface DeliveryPartnerData {
  isOnline: boolean;
  todayEarnings: number;
  weeklyEarnings: number[];
  totalDeliveries: number;
  rating: number;
  acceptanceRate: number;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  subscription: Subscription | null;
  orders: Order[];
  activeOrder: Order | null;
  deliveryPartnerData: DeliveryPartnerData | null;
  feedbackSubmitted: boolean;
  login: (phone: string) => Promise<boolean>;
  signUp: (name: string, phone: string, email: string, role: UserRole) => Promise<boolean>;
  logout: () => Promise<void>;
  setUserRole: (role: UserRole) => void;
  updateSubscription: (plan: 'tiffin' | 'standard' | 'premium') => Promise<void>;
  createOrder: (order: Omit<Order, 'id' | 'status' | 'createdAt'>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  setActiveOrder: (order: Order | null) => void;
  toggleOnlineStatus: () => void;
  acceptOrder: (orderId: string) => Promise<void>;
  completeDelivery: (orderId: string) => Promise<void>;
  submitFeedback: (rating: number, text?: string) => Promise<void>;
  savedAddresses: string[];
  addSavedAddress: (address: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: '@localmate_user',
  SUBSCRIPTION: '@localmate_subscription',
  ORDERS: '@localmate_orders',
  DELIVERY_PARTNER: '@localmate_delivery_partner',
  FEEDBACK_SUBMITTED: '@localmate_feedback_submitted',
  SAVED_ADDRESSES: '@localmate_saved_addresses',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [deliveryPartnerData, setDeliveryPartnerData] = useState<DeliveryPartnerData | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<string[]>([]);
  const [pendingRole, setPendingRole] = useState<UserRole>('customer');

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const [userData, subData, ordersData, partnerData, feedbackData, addressesData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.SUBSCRIPTION),
        AsyncStorage.getItem(STORAGE_KEYS.ORDERS),
        AsyncStorage.getItem(STORAGE_KEYS.DELIVERY_PARTNER),
        AsyncStorage.getItem(STORAGE_KEYS.FEEDBACK_SUBMITTED),
        AsyncStorage.getItem(STORAGE_KEYS.SAVED_ADDRESSES),
      ]);

      if (userData) setUser(JSON.parse(userData));
      if (subData) setSubscription(JSON.parse(subData));
      if (ordersData) setOrders(JSON.parse(ordersData));
      if (partnerData) setDeliveryPartnerData(JSON.parse(partnerData));
      if (feedbackData) setFeedbackSubmitted(JSON.parse(feedbackData));
      if (addressesData) setSavedAddresses(JSON.parse(addressesData));
    } catch (error) {
      console.error('Error loading stored data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setUserRole = (role: UserRole) => {
    setPendingRole(role);
  };

  const login = async (phone: string): Promise<boolean> => {
    try {
      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.phone === phone) {
          setUser(parsedUser);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const signUp = async (name: string, phone: string, email: string, role: UserRole): Promise<boolean> => {
    try {
      const newUser: User = {
        id: Date.now().toString(),
        name,
        phone,
        email,
        role,
      };
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
      setUser(newUser);

      if (role === 'delivery_partner') {
        const partnerData: DeliveryPartnerData = {
          isOnline: false,
          todayEarnings: 0,
          weeklyEarnings: [120, 180, 95, 210, 150, 185, 0],
          totalDeliveries: 0,
          rating: 4.8,
          acceptanceRate: 95,
        };
        await AsyncStorage.setItem(STORAGE_KEYS.DELIVERY_PARTNER, JSON.stringify(partnerData));
        setDeliveryPartnerData(partnerData);
      }

      return true;
    } catch (error) {
      console.error('SignUp error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER,
        STORAGE_KEYS.SUBSCRIPTION,
        STORAGE_KEYS.ORDERS,
        STORAGE_KEYS.DELIVERY_PARTNER,
        STORAGE_KEYS.FEEDBACK_SUBMITTED,
        STORAGE_KEYS.SAVED_ADDRESSES,
      ]);
      setUser(null);
      setSubscription(null);
      setOrders([]);
      setActiveOrder(null);
      setDeliveryPartnerData(null);
      setFeedbackSubmitted(false);
      setSavedAddresses([]);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateSubscription = async (plan: 'tiffin' | 'standard' | 'premium') => {
    const newSub: Subscription = {
      id: Date.now().toString(),
      plan,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
    };
    await AsyncStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(newSub));
    setSubscription(newSub);
  };

  const createOrder = async (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> => {
    const newOrder: Order = {
      ...orderData,
      id: Date.now().toString(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const updatedOrders = [...orders, newOrder];
    await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
    setActiveOrder(newOrder);
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status } : order
    );
    await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
    if (activeOrder?.id === orderId) {
      setActiveOrder({ ...activeOrder, status });
    }
  };

  const toggleOnlineStatus = async () => {
    if (deliveryPartnerData) {
      const updated = { ...deliveryPartnerData, isOnline: !deliveryPartnerData.isOnline };
      await AsyncStorage.setItem(STORAGE_KEYS.DELIVERY_PARTNER, JSON.stringify(updated));
      setDeliveryPartnerData(updated);
    }
  };

  const acceptOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && user) {
      const updatedOrder: Order = {
        ...order,
        status: 'accepted',
        deliveryPartnerId: user.id,
        deliveryPartnerName: user.name,
        deliveryPartnerRating: deliveryPartnerData?.rating || 4.8,
      };
      const updatedOrders = orders.map(o => o.id === orderId ? updatedOrder : o);
      await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
      setOrders(updatedOrders);
      setActiveOrder(updatedOrder);
    }
  };

  const completeDelivery = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && deliveryPartnerData) {
      await updateOrderStatus(orderId, 'delivered');
      const updated: DeliveryPartnerData = {
        ...deliveryPartnerData,
        todayEarnings: deliveryPartnerData.todayEarnings + (order.totalPrice * 0.8),
        totalDeliveries: deliveryPartnerData.totalDeliveries + 1,
      };
      await AsyncStorage.setItem(STORAGE_KEYS.DELIVERY_PARTNER, JSON.stringify(updated));
      setDeliveryPartnerData(updated);
      setActiveOrder(null);
    }
  };

  const submitFeedback = async (rating: number, text?: string) => {
    await AsyncStorage.setItem(STORAGE_KEYS.FEEDBACK_SUBMITTED, JSON.stringify(true));
    setFeedbackSubmitted(true);
  };

  const addSavedAddress = async (address: string) => {
    const updated = [...savedAddresses, address];
    await AsyncStorage.setItem(STORAGE_KEYS.SAVED_ADDRESSES, JSON.stringify(updated));
    setSavedAddresses(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        subscription,
        orders,
        activeOrder,
        deliveryPartnerData,
        feedbackSubmitted,
        login,
        signUp,
        logout,
        setUserRole,
        updateSubscription,
        createOrder,
        updateOrderStatus,
        setActiveOrder,
        toggleOnlineStatus,
        acceptOrder,
        completeDelivery,
        submitFeedback,
        savedAddresses,
        addSavedAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
