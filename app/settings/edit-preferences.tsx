import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SelectionChip from '@/components/onboarding/SelectionChip';
import HouseholdSizeCard from '@/components/onboarding/HouseholdSizeCard';
import SectionHeading from '@/components/shared/SectionHeading';
import PrimaryButton from '@/components/auth/PrimaryButton';
import Icon from '@/components/shared/Icon';
import {
  DIETARY_OPTIONS,
  HOUSEHOLD_OPTIONS,
  BUDGET_OPTIONS,
} from '@/constants/DietaryOptions';
import { useUserPreferenceStore } from '@/store/useUserPreferenceStore';
import { useEditablePreferences } from '@/hooks/useEditablePreferences';
import { showToast } from '@/lib/feedback/showToast';
import { colors, fonts } from '@/constants/Theme';

function chunkPairs<T>(arr: T[]): [T, T | null][] {
  const pairs: [T, T | null][] = [];
  for (let i = 0; i < arr.length; i += 2) {
    pairs.push([arr[i]!, arr[i + 1] ?? null]);
  }
  return pairs;
}

export default function EditPreferencesScreen() {
  const insets = useSafeAreaInsets();
  const { isLoading, isSaving, error, savePreferences } = useEditablePreferences();
  const {
    dietaryRestrictions,
    householdSize,
    budgetTier,
    toggleDietaryRestriction,
    setHouseholdSize,
    setBudgetTier,
  } = useUserPreferenceStore();

  const optionPairs = chunkPairs(DIETARY_OPTIONS);
  const canSave = dietaryRestrictions.length > 0 && !!householdSize && !!budgetTier;

  const handleSave = async () => {
    try {
      const saved = await savePreferences();
      if (saved) {
        showToast('Preferences updated');
        // The regenerate prompt (if any) fires from savePreferences before this.
        router.back();
      }
    } catch {
      // error is surfaced inline via the hook's error state
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Dietary */}
        <SectionHeading title="Dietary needs" />
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          {optionPairs.map(([a, b], rowIndex) => (
            <View key={rowIndex} style={{ flexDirection: 'row', gap: 12 }}>
              <SelectionChip
                label={a.label}
                emoji={a.emoji}
                isSelected={dietaryRestrictions.includes(a.value)}
                onPress={() => toggleDietaryRestriction(a.value)}
              />
              {b ? (
                <SelectionChip
                  label={b.label}
                  emoji={b.emoji}
                  isSelected={dietaryRestrictions.includes(b.value)}
                  onPress={() => toggleDietaryRestriction(b.value)}
                />
              ) : (
                <View style={{ flex: 1 }} />
              )}
            </View>
          ))}
        </View>

        {/* Household */}
        <SectionHeading title="Household" />
        <View style={{ paddingHorizontal: 20 }}>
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

        {/* Budget */}
        <SectionHeading title="Budget" />
        <View style={{ paddingHorizontal: 20 }}>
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

        {error ? (
          <View
            style={{
              flexDirection: 'row',
              gap: 10,
              marginTop: 20,
              marginHorizontal: 20,
              borderRadius: 16,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: colors.dangerTint,
            }}
          >
            <Icon name="alert" color={colors.danger} size={18} />
            <Text style={{ flex: 1, fontFamily: fonts.body, color: colors.danger, fontSize: 14, lineHeight: 20 }}>
              {error}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Sticky save */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 12,
          backgroundColor: colors.cream,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <PrimaryButton
          label="Save Changes"
          onPress={handleSave}
          isLoading={isSaving}
          isDisabled={!canSave}
        />
      </View>
    </View>
  );
}
