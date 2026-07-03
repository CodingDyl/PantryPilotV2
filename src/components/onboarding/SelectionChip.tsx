import { Pressable, Text, View } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { SelectionChipProps } from './SelectionChip.types';

export default function SelectionChip({
  label,
  emoji,
  isSelected,
  onPress,
  isDisplayOnly = false,
}: SelectionChipProps) {
  return (
    <Pressable
      onPress={isDisplayOnly ? undefined : onPress}
      disabled={isDisplayOnly}
      accessibilityState={isDisplayOnly ? undefined : { selected: isSelected }}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 116,
        backgroundColor: isSelected ? colors.green : colors.ivory,
        borderRadius: radius.lg,
        borderWidth: 1.5,
        borderColor: isSelected ? colors.green : colors.border,
        paddingVertical: 18,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: !isDisplayOnly && pressed ? 0.96 : 1 }],
        ...(isSelected ? shadow.md : shadow.sm),
      })}
    >
      {isSelected && (
        <View
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 22,
            height: 22,
            borderRadius: radius.pill,
            backgroundColor: colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" color={colors.onDark} size={13} strokeWidth={2.8} />
        </View>
      )}

      {/* Emoji in a soft tile so it reads as a considered element, not clip-art */}
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radius.md,
          backgroundColor: isSelected ? 'rgba(255,255,255,0.12)' : colors.greenTint,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 10,
        }}
      >
        <Text style={{ fontSize: 28 }}>{emoji}</Text>
      </View>

      <Text
        style={{
          fontFamily: fonts.medium,
          fontSize: 13,
          color: isSelected ? colors.onDark : colors.ink,
          textAlign: 'center',
          lineHeight: 18,
        }}
        numberOfLines={2}
      >
        {label}
      </Text>
    </Pressable>
  );
}
