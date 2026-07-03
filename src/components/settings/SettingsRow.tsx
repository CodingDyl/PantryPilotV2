import { View, Text, Pressable } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius } from '@/constants/Theme';
import type { SettingsRowProps } from './SettingsRow.types';

export default function SettingsRow({
  label,
  value,
  onPress,
  isDestructive,
  icon,
  showChevron,
}: SettingsRowProps) {
  const tint = isDestructive ? colors.danger : colors.green;
  const tintBg = isDestructive ? colors.dangerTint : colors.greenTint;
  const labelColor = isDestructive ? colors.danger : colors.ink;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        opacity: pressed ? 0.75 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 14,
        paddingHorizontal: 14,
        backgroundColor: colors.ivory,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 10,
      })}
    >
      {icon && (
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.pill,
            backgroundColor: tintBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} color={tint} size={18} strokeWidth={2} />
        </View>
      )}

      <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 15, color: labelColor }}>{label}</Text>

      {value ? (
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.muted, maxWidth: '55%' }} numberOfLines={1}>
          {value}
        </Text>
      ) : null}

      {showChevron && <Icon name="chevron-right" color={colors.faint} size={18} strokeWidth={2.2} />}
    </Pressable>
  );
}
