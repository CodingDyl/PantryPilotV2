import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/constants/Theme';
import type { OnboardingProgressBarProps } from './OnboardingProgressBar.types';

export default function OnboardingProgressBar({ currentStep, totalSteps }: OnboardingProgressBarProps) {
  const insets = useSafeAreaInsets();
  const safeStep = Math.max(0, currentStep);

  return (
    <View style={{ paddingHorizontal: 24, paddingTop: insets.top + 16, paddingBottom: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 12, letterSpacing: 1, color: colors.faint }}>
          STEP {safeStep + 1} OF {totalSteps}
        </Text>
        <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.accentDark }}>
          {Math.round(((safeStep + 1) / totalSteps) * 100)}%
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: totalSteps }, (_, i) => {
          let bgColor: string = colors.sand;
          if (i < safeStep) bgColor = colors.green;
          else if (i === safeStep) bgColor = colors.accent;

          return <View key={i} style={{ height: 6, flex: 1, borderRadius: 999, backgroundColor: bgColor }} />;
        })}
      </View>
    </View>
  );
}
