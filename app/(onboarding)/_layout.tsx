import { Stack, useSegments } from 'expo-router';
import { View } from 'react-native';
import OnboardingProgressBar from '@/components/shared/OnboardingProgressBar';

const ONBOARDING_STEPS = ['step-dietary', 'step-household', 'step-budget'];

export default function OnboardingLayout() {
  const segments = useSegments();
  const currentStep = ONBOARDING_STEPS.indexOf(segments[segments.length - 1] ?? '');

  return (
    <View className="flex-1" style={{ backgroundColor: '#F1EAE2' }}>
      <OnboardingProgressBar currentStep={currentStep} totalSteps={3} />
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  );
}
