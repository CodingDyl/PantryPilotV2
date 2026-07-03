import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SelectionChip from '@/components/onboarding/SelectionChip';
import PrimaryButton from '@/components/auth/PrimaryButton';
import { DIETARY_OPTIONS } from '@/constants/DietaryOptions';
import { useUserPreferenceStore } from '@/store/useUserPreferenceStore';
import { colors, fonts } from '@/constants/Theme';

// Split into pairs for the 2-column grid
function chunkPairs<T>(arr: T[]): [T, T | null][] {
  const pairs: [T, T | null][] = [];
  for (let i = 0; i < arr.length; i += 2) {
    pairs.push([arr[i]!, arr[i + 1] ?? null]);
  }
  return pairs;
}

export default function StepDietaryScreen() {
  const insets = useSafeAreaInsets();
  const { dietaryRestrictions, toggleDietaryRestriction } = useUserPreferenceStore();

  const optionPairs = chunkPairs(DIETARY_OPTIONS);

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingBottom: insets.bottom + 32 }}
      style={{ backgroundColor: colors.cream }}
      showsVerticalScrollIndicator={false}
    >
      {/* Heading */}
      <View style={{ marginTop: 24, marginBottom: 8 }}>
        <Text style={{ fontFamily: fonts.heading, fontSize: 32, lineHeight: 40, color: colors.green, letterSpacing: -0.5 }}>
          Any dietary{'\n'}needs?
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, marginTop: 8, lineHeight: 22 }}>
          We'll build every meal around you.
        </Text>
      </View>

      {/* Helper label */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, marginTop: 20, gap: 10 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
        <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: colors.faint, letterSpacing: 0.8, textTransform: 'uppercase' }}>
          Select all that apply
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      </View>

      {/* 2-column card grid */}
      <View style={{ gap: 12 }}>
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

      {/* Selection hint */}
      {dietaryRestrictions.length > 0 && (
        <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.accentDark, textAlign: 'center', marginTop: 20 }}>
          {dietaryRestrictions.includes('none')
            ? 'Great — no restrictions applied.'
            : `${dietaryRestrictions.length} preference${dietaryRestrictions.length > 1 ? 's' : ''} selected`}
        </Text>
      )}

      {/* CTA */}
      <View style={{ marginTop: 'auto', paddingTop: 28 }}>
        <PrimaryButton
          label="Continue"
          icon="arrow-right"
          onPress={() => router.push('/(onboarding)/step-household')}
          isDisabled={dietaryRestrictions.length === 0}
        />
      </View>
    </ScrollView>
  );
}
