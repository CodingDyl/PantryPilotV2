import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HouseholdSizeCard from '@/components/onboarding/HouseholdSizeCard';
import PrimaryButton from '@/components/auth/PrimaryButton';
import Icon from '@/components/shared/Icon';
import { HOUSEHOLD_OPTIONS } from '@/constants/DietaryOptions';
import { useUserPreferenceStore } from '@/store/useUserPreferenceStore';
import { colors, fonts } from '@/constants/Theme';

export default function StepHouseholdScreen() {
  const insets = useSafeAreaInsets();
  const { householdSize, setHouseholdSize } = useUserPreferenceStore();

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
          Who are you{'\n'}cooking for?
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, marginTop: 8, lineHeight: 22 }}>
          We'll scale every recipe to the right number of servings.
        </Text>
      </View>

      <View style={{ marginBottom: 24 }}>
        {HOUSEHOLD_OPTIONS.map((option) => (
          <HouseholdSizeCard
            key={option.value}
            emoji={option.emoji}
            label={option.label}
            description={option.description}
            isSelected={householdSize === option.value}
            onPress={() => setHouseholdSize(option.value)}
          />
        ))}
      </View>

      <View style={{ marginTop: 'auto' }}>
        <PrimaryButton
          label="Continue"
          icon="arrow-right"
          onPress={() => router.push('/(onboarding)/step-budget')}
          isDisabled={!householdSize}
        />
      </View>
    </ScrollView>
  );
}
