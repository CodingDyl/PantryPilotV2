import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';
import PrimaryButton from '@/components/auth/PrimaryButton';
import WeekGenerationLoadingView from '@/components/shared/WeekGenerationLoadingView';
import Icon from '@/components/shared/Icon';
import type { IconName } from '@/components/shared/Icon.types';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { WeeklyMenuEmptyStateProps } from './WeeklyMenuEmptyState.types';

const FEATURE_HINTS: { icon: IconName; label: string }[] = [
  { icon: 'plate', label: '7 dinners, fully planned' },
  { icon: 'bag', label: 'Pick n Pay & Checkers ingredients' },
  { icon: 'swap', label: "Swap any meal you don't like" },
];

export default function WeeklyMenuEmptyState({
  onGeneratePress,
  isGenerating,
  generationError,
}: WeeklyMenuEmptyStateProps) {
  const insets = useSafeAreaInsets();

  if (isGenerating) {
    return <WeekGenerationLoadingView />;
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.cream,
        paddingTop: insets.top + 32,
        paddingBottom: insets.bottom + 32,
        paddingHorizontal: 28,
      }}
    >
      {/* Logo badge */}
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: radius.pill,
            backgroundColor: colors.ivory,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: colors.border,
            ...shadow.sm,
          }}
        >
          <PantryPilotLogo size={52} color={colors.green} />
        </View>
      </View>

      {/* Heading */}
      <Text
        style={{
          fontFamily: fonts.heading,
          fontSize: 30,
          color: colors.green,
          textAlign: 'center',
          lineHeight: 38,
          marginBottom: 12,
        }}
      >
        {'Your week is\nwide open'}
      </Text>

      <Text
        style={{
          fontFamily: fonts.body,
          fontSize: 15,
          color: colors.muted,
          textAlign: 'center',
          lineHeight: 23,
          marginBottom: 30,
        }}
      >
        We'll plan 7 personalised dinners around your diet, household size, and budget.
      </Text>

      {/* Feature hints */}
      <View
        style={{
          backgroundColor: colors.ivory,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          paddingVertical: 6,
          marginBottom: 28,
          ...shadow.sm,
        }}
      >
        {FEATURE_HINTS.map((hint, i) => (
          <View
            key={hint.label}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 16,
              paddingVertical: 13,
              borderBottomWidth: i < FEATURE_HINTS.length - 1 ? 1 : 0,
              borderBottomColor: colors.border,
              gap: 14,
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: radius.md,
                backgroundColor: colors.greenTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={hint.icon} color={colors.green} size={19} />
            </View>
            <Text style={{ fontFamily: fonts.body, fontSize: 14.5, color: colors.ink, flex: 1 }}>
              {hint.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Error card */}
      {generationError ? (
        <View
          style={{
            backgroundColor: colors.dangerTint,
            borderRadius: radius.md,
            paddingHorizontal: 16,
            paddingVertical: 13,
            marginBottom: 16,
            flexDirection: 'row',
            gap: 11,
          }}
        >
          <Icon name="alert" color={colors.danger} size={19} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.danger, marginBottom: 2 }}>
              Generation failed
            </Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.danger, lineHeight: 18 }}>
              {generationError}
            </Text>
          </View>
        </View>
      ) : null}

      {/* CTA pinned to bottom */}
      <View style={{ marginTop: 'auto' }}>
        <PrimaryButton
          label={generationError ? 'Try Again' : 'Generate My Week'}
          onPress={onGeneratePress}
          icon={generationError ? 'swap' : 'sparkle'}
        />
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 12,
            color: colors.faint,
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          Takes about 30 seconds
        </Text>
      </View>
    </View>
  );
}
