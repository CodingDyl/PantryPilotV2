import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { PrimaryButtonProps } from './PrimaryButton.types';

export default function PrimaryButton({
  label,
  onPress,
  isLoading = false,
  isDisabled = false,
  icon,
  variant = 'primary',
}: PrimaryButtonProps) {
  const disabled = isDisabled || isLoading;
  const base = variant === 'accent' ? colors.accent : colors.green;
  const pressedColor = variant === 'accent' ? colors.accentDark : colors.greenDark;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 9,
        borderRadius: radius.md,
        backgroundColor: pressed ? pressedColor : base,
        height: 56,
        opacity: disabled ? 0.42 : 1,
        ...(disabled ? {} : shadow.sm),
      })}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.onDark} />
      ) : (
        <>
          {icon && (
            <View style={{ marginTop: -1 }}>
              <Icon name={icon} color={colors.onDark} size={19} strokeWidth={2.2} />
            </View>
          )}
          <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.onDark, letterSpacing: 0.2 }}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
