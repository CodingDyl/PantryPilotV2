import { View, Text, Pressable } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius } from '@/constants/Theme';
import type { SettingsNavigationRowProps } from './SettingsNavigationRow.types';

export default function SettingsNavigationRow({
  icon,
  label,
  value,
  onPress,
}: SettingsNavigationRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={value ? `Edit ${label}, currently ${value}` : `Edit ${label}`}
    >
      {({ pressed }) => (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            minHeight: 56,
            paddingVertical: 12,
            paddingHorizontal: 16,
            backgroundColor: pressed ? colors.sage : 'transparent',
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: radius.pill,
              backgroundColor: colors.greenTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={icon} color={colors.green} size={17} strokeWidth={1.9} />
          </View>

          <Text
            style={{
              fontFamily: fonts.medium,
              fontSize: 15,
              color: colors.ink,
              marginLeft: 12,
            }}
            numberOfLines={1}
          >
            {label}
          </Text>

          <View style={{ flex: 1 }} />

          {value ? (
            <Text
              style={{
                fontFamily: fonts.body,
                fontSize: 14,
                color: colors.muted,
                marginRight: 6,
                maxWidth: '52%',
              }}
              numberOfLines={1}
            >
              {value}
            </Text>
          ) : null}

          <Icon name="chevron-right" color={colors.faint} size={17} strokeWidth={2.2} />
        </View>
      )}
    </Pressable>
  );
}
