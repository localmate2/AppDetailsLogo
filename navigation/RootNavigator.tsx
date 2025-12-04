import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { useAuth } from '@/contexts/AuthContext';
import { getCommonScreenOptions } from '@/navigation/screenOptions';
import { useTheme } from '@/hooks/useTheme';

import SplashScreen from '@/screens/SplashScreen';
import RoleSelectionScreen from '@/screens/RoleSelectionScreen';
import AuthScreen from '@/screens/AuthScreen';
import CustomerTabNavigator from '@/navigation/CustomerTabNavigator';
import DeliveryPartnerTabNavigator from '@/navigation/DeliveryPartnerTabNavigator';
import OrderCreationScreen from '@/screens/customer/OrderCreationScreen';
import PaymentScreen from '@/screens/customer/PaymentScreen';
import TrackingScreen from '@/screens/customer/TrackingScreen';
import SuccessScreen from '@/screens/customer/SuccessScreen';
import ActiveDeliveryScreen from '@/screens/partner/ActiveDeliveryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { theme, isDark } = useTheme();
  const { isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark, transparent: false }),
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: '#0A0A0A' },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen 
        name="RoleSelection" 
        component={RoleSelectionScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen 
        name="Auth" 
        component={AuthScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen 
        name="CustomerTabs" 
        component={CustomerTabNavigator}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen 
        name="DeliveryPartnerTabs" 
        component={DeliveryPartnerTabNavigator}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen 
        name="OrderCreation" 
        component={OrderCreationScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen 
        name="Payment" 
        component={PaymentScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen 
        name="Tracking" 
        component={TrackingScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen 
        name="Success" 
        component={SuccessScreen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen 
        name="ActiveDelivery" 
        component={ActiveDeliveryScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
