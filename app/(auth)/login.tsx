import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';
import AuthInputField from '@/components/auth/AuthInputField';
import PrimaryButton from '@/components/auth/PrimaryButton';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import { AppwriteAuthService } from '@/lib/appwrite/AppwriteAuthService';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { SentryService } from '@/lib/observability/SentryService';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setErrors({});
    try {
      await AppwriteAuthService.loginUser({ email: email.trim(), password });
      try {
        const session = await AppwriteAuthService.getCurrentSession();
        if (session) {
          AnalyticsService.identify(session.$id);
          SentryService.setUser(session.$id);
        }
      } catch {
        // Identification is best-effort — login already succeeded
      }
      AnalyticsService.track('login_success');
      router.replace('/(tabs)/');
    } catch (err: unknown) {
      const appwriteErr = err as { code?: number; type?: string; message?: string };

      if (!appwriteErr.code) {
        // Network error — no HTTP code came back
        setErrors({ general: 'No connection. Check your internet and try again.' });
        return;
      }

      if (appwriteErr.code === 401) {
        if (appwriteErr.type === 'user_not_found' || appwriteErr.message?.toLowerCase().includes('user')) {
          setErrors({ general: 'No account found with this email.' });
        } else if (appwriteErr.type === 'user_blocked' || appwriteErr.message?.toLowerCase().includes('verif')) {
          setErrors({ general: 'Please verify your email address before signing in. Check your inbox.' });
        } else {
          setErrors({ general: 'Incorrect password.' });
        }
      } else {
        setErrors({ general: 'Login failed. Please try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24, paddingHorizontal: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={{ alignItems: 'center', marginBottom: 36 }}>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: radius.pill,
              backgroundColor: colors.ivory,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: colors.border,
              ...shadow.sm,
            }}
          >
            <PantryPilotLogo size={50} color={colors.green} />
          </View>
          <Text style={{ fontFamily: fonts.heading, fontSize: 26, color: colors.green, marginTop: 16 }}>
            Welcome back
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, marginTop: 4 }}>
            Healthy dinners, made simple.
          </Text>
        </View>

        {errors.general && (
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              marginBottom: 18,
              borderRadius: radius.md,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: colors.dangerTint,
            }}
          >
            <Icon name="alert" color={colors.danger} size={18} />
            <Text style={{ flex: 1, fontFamily: fonts.body, color: colors.danger, fontSize: 14, lineHeight: 20 }}>
              {errors.general}
            </Text>
          </View>
        )}

        <AuthInputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          errorMessage={errors.email}
        />
        <AuthInputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          isPassword
          errorMessage={errors.password}
        />

        <View style={{ marginTop: 8 }}>
          <PrimaryButton label="Sign In" onPress={handleLogin} isLoading={isLoading} icon="arrow-right" />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/register')} style={{ marginTop: 24, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 14 }}>
            Don't have an account?{' '}
            <Text style={{ color: colors.green, fontFamily: fonts.medium }}>Create one</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
