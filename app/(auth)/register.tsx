import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';
import AuthInputField from '@/components/auth/AuthInputField';
import PrimaryButton from '@/components/auth/PrimaryButton';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import PasswordStrengthIndicator, {
  PASSWORD_RULES,
  getPasswordStrength,
} from '@/components/auth/PasswordStrengthIndicator';
import { AppwriteAuthService } from '@/lib/appwrite/AppwriteAuthService';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!name.trim()) newErrors.name = 'Name is required';

    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Enter a valid email address';

    if (!password) {
      newErrors.password = 'Password is required';
    } else {
      const unmetRules = PASSWORD_RULES.filter((r) => !r.test(password));
      if (unmetRules.length > 0) {
        newErrors.password = `Password must include: ${unmetRules.map((r) => r.label.toLowerCase()).join(', ')}`;
      }
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setErrors({});
    try {
      await AppwriteAuthService.registerUser({ email: email.trim(), password, name: name.trim() });
      AnalyticsService.track('register_success');
      router.replace('/(onboarding)/step-dietary');
    } catch (err: unknown) {
      const appwriteErr = err as { code?: number; type?: string; message?: string };

      if (!appwriteErr.code) {
        setErrors({ general: 'No connection. Check your internet and try again.' });
      } else if (appwriteErr.code === 409 || appwriteErr.type === 'user_already_exists') {
        setErrors({ general: 'An account with this email already exists. Try signing in.' });
      } else {
        setErrors({ general: 'Registration failed. Please try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(password);
  const isPasswordStrong = passwordStrength === PASSWORD_RULES.length;
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 40,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <View
            style={{
              width: 76,
              height: 76,
              borderRadius: radius.pill,
              backgroundColor: colors.ivory,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: colors.border,
              ...shadow.sm,
            }}
          >
            <PantryPilotLogo size={44} color={colors.green} />
          </View>
          <Text style={{ fontFamily: fonts.heading, fontSize: 26, color: colors.green, marginTop: 16 }}>
            Create your account
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, marginTop: 4 }}>
            Your week of dinners starts here.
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
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Thabo Molefe"
          autoCapitalize="words"
          errorMessage={errors.name}
        />
        <AuthInputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          errorMessage={errors.email}
        />

        {/* Password with live strength indicator */}
        <AuthInputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Create a strong password"
          isPassword
          errorMessage={errors.password}
        />
        <PasswordStrengthIndicator password={password} />

        {/* Confirm password with match feedback */}
        <View style={{ marginBottom: 4 }}>
          <AuthInputField
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter your password"
            isPassword
            errorMessage={errors.confirmPassword}
          />
          {confirmPassword.length > 0 && !errors.confirmPassword && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: -8, marginBottom: 12 }}>
              <Icon
                name={passwordsMatch ? 'check' : 'x'}
                color={passwordsMatch ? colors.green : colors.danger}
                size={13}
                strokeWidth={2.4}
              />
              <Text
                style={{
                  fontFamily: fonts.body,
                  fontSize: 12,
                  color: passwordsMatch ? colors.green : colors.danger,
                }}
              >
                {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
              </Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 8 }}>
          <PrimaryButton
            label="Create Account"
            onPress={handleRegister}
            isLoading={isLoading}
            isDisabled={!isPasswordStrong || !passwordsMatch}
            icon="arrow-right"
          />
        </View>

        <Pressable onPress={() => router.replace('/(auth)/login')} style={{ marginTop: 24, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.body, color: colors.muted, fontSize: 14 }}>
            Already have an account?{' '}
            <Text style={{ color: colors.green, fontFamily: fonts.medium }}>Sign in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
