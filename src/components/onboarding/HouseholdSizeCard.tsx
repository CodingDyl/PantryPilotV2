import { Pressable, Text, View } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { HouseholdSizeCardProps } from './HouseholdSizeCard.types';

export default function HouseholdSizeCard({
  emoji,
  label,
  description,
  isSelected,
  onPress,
}: HouseholdSizeCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: radius.lg,
        paddingHorizontal: 16,
        paddingVertical: 15,
        backgroundColor: isSelected ? colors.green : colors.ivory,
        borderWidth: 1.5,
        borderColor: isSelected ? colors.green : colors.border,
        transform: [{ scale: pressed ? 0.985 : 1 }],
        ...(isSelected ? shadow.md : shadow.sm),
      })}
    >
      <View
        style={{
          width: 46,
          height: 46,
          borderRadius: radius.md,
          backgroundColor: isSelected ? 'rgba(255,255,255,0.12)' : colors.greenTint,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 14,
        }}
      >
        <Text style={{ fontSize: 24 }}>{emoji}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: fonts.heading,
            fontSize: 16,
            color: isSelected ? colors.onDark : colors.ink,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 13,
            lineHeight: 18,
            marginTop: 2,
            color: isSelected ? colors.onDarkMuted : colors.muted,
          }}
        >
          {description}
        </Text>
      </View>

      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: isSelected ? 0 : 1.5,
          borderColor: colors.borderStrong,
          backgroundColor: isSelected ? colors.accent : 'transparent',
        }}
      >
        {isSelected && <Icon name="check" color={colors.onDark} size={14} strokeWidth={2.8} />}
      </View>
    </Pressable>
  );
}
