import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HouseholdSizeCard from '@/components/onboarding/HouseholdSizeCard';
import PrimaryButton from '@/components/auth/PrimaryButton';
import Icon from '@/components/shared/Icon';
import { BUDGET_OPTIONS } from '@/constants/DietaryOptions';
import { useUserPreferenceStore } from '@/store/useUserPreferenceStore';
import { useUserPreferences } from '@/hooks/useUserPreferences';
import { AppwriteAuthService } from '@/lib/appwrite/AppwriteAuthService';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, fonts, radius } from '@/constants/Theme';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';

export default function StepBudgetScreen() {
  const insets = useSafeAreaInsets();
  const { budgetTier, setBudgetTier } = useUserPreferenceStore();
  const { savePreferences, isSaving, error: saveError } = useUserPreferences();
  const { setHasCompletedOnboarding } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  const handleFinish = async () => {
    setError(null);
    const user = await AppwriteAuthService.getCurrentSession();
    if (!user) {
      setError('Session expired. Please log in again.');
      return;
    }
    const success = await savePreferences(user.$id);
    if (success) {
      AnalyticsService.track('onboarding_completed');
      // Update the global auth store BEFORE navigating so useProtectedRoute
      // reads hasCompletedOnboarding=true and doesn't loop back to onboarding.
      setHasCompletedOnboarding(true);
      router.replace('/(tabs)/');
    }
  };

  const errorText = error ?? saveError;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}
      style={{ backgroundColor: colors.cream }}
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={() => router.back()}
        hitSlop={8}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12, marginBottom: 10 }}
      >
        <Icon name="chevron-left" color={colors.green} size={18} strokeWidth={2.4} />
        <Text style={{ fontFamily: fonts.medium, color: colors.green, fontSize: 15 }}>Back</Text>
      </Pressable>

      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontFamily: fonts.heading, fontSize: 32, lineHeight: 40, color: colors.green, letterSpacing: -0.5 }}>
          What's your{'\n'}budget per meal?
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, marginTop: 8, lineHeight: 22 }}>
          We'll pick ingredients that fit your weekly shop.
        </Text>
      </View>

      <View style={{ marginBottom: 20 }}>
        {BUDGET_OPTIONS.map((option) => (
          <HouseholdSizeCard
            key={option.value}
            emoji={option.emoji}
            label={option.label}
            description={option.description}
            isSelected={budgetTier === option.value}
            onPress={() => setBudgetTier(option.value)}
          />
        ))}
      </View>

      {errorText && (
        <View
          style={{
            flexDirection: 'row',
            gap: 10,
            marginBottom: 16,
            borderRadius: radius.md,
            paddingHorizontal: 14,
            paddingVertical: 12,
            backgroundColor: colors.dangerTint,
          }}
        >
          <Icon name="alert" color={colors.danger} size={18} />
          <Text style={{ flex: 1, fontFamily: fonts.body, color: colors.danger, fontSize: 14, lineHeight: 20 }}>
            {errorText}
          </Text>
        </View>
      )}

      <View style={{ marginTop: 'auto' }}>
        <PrimaryButton
          label="Build My First Menu"
          icon="sparkle"
          onPress={handleFinish}
          isLoading={isSaving}
          isDisabled={!budgetTier}
        />
      </View>
    </ScrollView>
  );
}
