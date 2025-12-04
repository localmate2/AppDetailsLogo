import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { RootStackParamList } from '@/navigation/types';
import { ThemedText } from '@/components/ThemedText';
import { Colors, Spacing, BorderRadius, GradientColors } from '@/constants/theme';
import { useAuth, UserRole } from '@/contexts/AuthContext';

type AuthScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Auth'>;
  route: RouteProp<RootStackParamList, 'Auth'>;
};

type AuthMode = 'login' | 'signup' | 'otp';

export default function AuthScreen({ navigation, route }: AuthScreenProps) {
  const { role } = route.params;
  const insets = useSafeAreaInsets();
  const { login, signUp } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const otpInputRefs = useRef<(TextInput | null)[]>([]);

  const validatePhone = (value: string) => {
    return /^\d{10}$/.test(value);
  };

  const validateEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const handleSendOTP = async () => {
    setErrors({});
    if (!validatePhone(phone)) {
      setErrors({ phone: 'Please enter a valid 10-digit phone number' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setTimeout(() => {
      setIsLoading(false);
      setMode('otp');
    }, 1000);
  };

  const handleVerifyOTP = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      setErrors({ otp: 'Please enter a valid 6-digit OTP' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setTimeout(async () => {
      const success = await login(phone);
      setIsLoading(false);
      
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigateToHome();
      } else {
        setErrors({ otp: 'User not found. Please sign up first.' });
        setMode('signup');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }, 1500);
  };

  const handleSignUp = async () => {
    setErrors({});
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!validatePhone(phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }
    if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setTimeout(async () => {
      const success = await signUp(name, phone, email, role as UserRole);
      setIsLoading(false);
      
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigateToHome();
      }
    }, 1500);
  };

  const navigateToHome = () => {
    if (role === 'customer') {
      navigation.replace('CustomerTabs', { screen: 'HomeTab' });
    } else {
      navigation.replace('DeliveryPartnerTabs', { screen: 'DashboardTab' });
    }
  };

  const handleOTPChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOTPKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setTimeout(async () => {
      const success = await signUp('Google User', '9999999999', 'user@gmail.com', role as UserRole);
      setIsLoading(false);
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigateToHome();
      }
    }, 1500);
  };

  const renderInput = (
    placeholder: string,
    value: string,
    onChangeText: (text: string) => void,
    errorKey: string,
    keyboardType: 'default' | 'phone-pad' | 'email-address' = 'default',
    maxLength?: number
  ) => (
    <View style={styles.inputContainer}>
      <TextInput
        style={[
          styles.input,
          errors[errorKey] ? styles.inputError : null,
        ]}
        placeholder={placeholder}
        placeholderTextColor={Colors.dark.textDisabled}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
      />
      {errors[errorKey] ? (
        <ThemedText style={styles.errorText}>{errors[errorKey]}</ThemedText>
      ) : null}
    </View>
  );

  const renderOTPInputs = () => (
    <View style={styles.otpContainer}>
      {otp.map((digit, index) => (
        <TextInput
          key={index}
          ref={(ref) => (otpInputRefs.current[index] = ref)}
          style={[
            styles.otpInput,
            digit ? styles.otpInputFilled : null,
          ]}
          value={digit}
          onChangeText={(value) => handleOTPChange(value.replace(/[^0-9]/g, ''), index)}
          onKeyPress={({ nativeEvent }) => handleOTPKeyPress(nativeEvent.key, index)}
          keyboardType="number-pad"
          maxLength={1}
          selectTextOnFocus
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0A0A', '#1E40AF15', '#0A0A0A']}
        style={StyleSheet.absoluteFill}
      />

      <Pressable
        style={[styles.backButton, { top: insets.top + Spacing.md }]}
        onPress={() => {
          if (mode === 'otp') {
            setMode('login');
            setOtp(['', '', '', '', '', '']);
          } else {
            navigation.goBack();
          }
        }}
      >
        <Feather name="chevron-left" size={28} color={Colors.dark.text} />
      </Pressable>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeIn.duration(500)} style={styles.header}>
            <Image
              source={require('@/assets/images/logo.jpg')}
              style={styles.logo}
              resizeMode="contain"
            />
            <ThemedText type="h2" style={styles.title}>
              {mode === 'otp' ? 'Verify OTP' : mode === 'signup' ? 'Create Account' : 'Welcome Back'}
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              {mode === 'otp'
                ? `Enter the 6-digit code sent to +91 ${phone}`
                : mode === 'signup'
                ? `Sign up as ${role === 'customer' ? 'Customer' : 'Delivery Partner'}`
                : `Login as ${role === 'customer' ? 'Customer' : 'Delivery Partner'}`}
            </ThemedText>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            style={styles.formContainer}
          >
            {mode === 'otp' ? (
              <>
                {renderOTPInputs()}
                {errors.otp ? (
                  <ThemedText style={styles.errorText}>{errors.otp}</ThemedText>
                ) : null}

                <Pressable
                  onPress={handleVerifyOTP}
                  disabled={isLoading}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                    isLoading && styles.buttonDisabled,
                  ]}
                >
                  <LinearGradient
                    colors={GradientColors.button}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <ThemedText style={styles.buttonText}>Verify OTP</ThemedText>
                    )}
                  </LinearGradient>
                </Pressable>

                <Pressable onPress={handleSendOTP} style={styles.resendButton}>
                  <ThemedText style={styles.resendText}>Resend OTP</ThemedText>
                </Pressable>
              </>
            ) : mode === 'signup' ? (
              <>
                {renderInput('Full Name', name, setName, 'name')}
                {renderInput('Phone Number', phone, setPhone, 'phone', 'phone-pad', 10)}
                {renderInput('Email Address', email, setEmail, 'email', 'email-address')}

                <Pressable
                  onPress={handleSignUp}
                  disabled={isLoading}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                    isLoading && styles.buttonDisabled,
                  ]}
                >
                  <LinearGradient
                    colors={GradientColors.button}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <ThemedText style={styles.buttonText}>Sign Up</ThemedText>
                    )}
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => setMode('login')}
                  style={styles.switchModeButton}
                >
                  <ThemedText style={styles.switchModeText}>
                    Already have an account? <ThemedText style={styles.linkText}>Login</ThemedText>
                  </ThemedText>
                </Pressable>
              </>
            ) : (
              <>
                {renderInput('Phone Number', phone, setPhone, 'phone', 'phone-pad', 10)}

                <Pressable
                  onPress={handleSendOTP}
                  disabled={isLoading}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.buttonPressed,
                    isLoading && styles.buttonDisabled,
                  ]}
                >
                  <LinearGradient
                    colors={GradientColors.button}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <ThemedText style={styles.buttonText}>Send OTP</ThemedText>
                    )}
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => setMode('signup')}
                  style={styles.switchModeButton}
                >
                  <ThemedText style={styles.switchModeText}>
                    New to LocalMate? <ThemedText style={styles.linkText}>Sign Up</ThemedText>
                  </ThemedText>
                </Pressable>
              </>
            )}

            {mode !== 'otp' ? (
              <Animated.View entering={FadeInUp.delay(400).duration(500)}>
                <View style={styles.dividerContainer}>
                  <View style={styles.divider} />
                  <ThemedText style={styles.dividerText}>OR</ThemedText>
                  <View style={styles.divider} />
                </View>

                <Pressable
                  onPress={handleGoogleSignIn}
                  disabled={isLoading}
                  style={({ pressed }) => [
                    styles.googleButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <View style={styles.googleIconContainer}>
                    <ThemedText style={styles.googleIcon}>G</ThemedText>
                  </View>
                  <ThemedText style={styles.googleButtonText}>
                    Continue with Google
                  </ThemedText>
                </Pressable>
              </Animated.View>
            ) : null}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  backButton: {
    position: 'absolute',
    left: Spacing.lg,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.backgroundDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginBottom: Spacing.lg,
  },
  title: {
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    textAlign: 'center',
    color: Colors.dark.textSecondary,
    fontSize: 15,
  },
  formContainer: {
    gap: Spacing.lg,
  },
  inputContainer: {
    gap: Spacing.xs,
  },
  input: {
    height: Spacing.inputHeight,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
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
    marginTop: Spacing.xs,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  otpInput: {
    flex: 1,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: BorderRadius.sm,
    fontSize: 24,
    fontWeight: '600',
    color: Colors.dark.text,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  otpInputFilled: {
    borderColor: Colors.dark.primary,
    backgroundColor: 'rgba(59,130,246,0.1)',
  },
  primaryButton: {
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginTop: Spacing.sm,
  },
  buttonGradient: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  resendButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  resendText: {
    color: Colors.dark.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  switchModeButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  switchModeText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  linkText: {
    color: Colors.dark.primary,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.dark.border,
  },
  dividerText: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginHorizontal: Spacing.lg,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    backgroundColor: '#FFF',
    borderRadius: BorderRadius.sm,
    gap: Spacing.md,
  },
  googleIconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
});
