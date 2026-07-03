import { View, Text } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius } from '@/constants/Theme';
import type { RecipeMetaBadgeProps } from './RecipeMetaBadge.types';

export default function RecipeMetaBadge({ icon, label, value }: RecipeMetaBadgeProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        backgroundColor: colors.ivory,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        paddingVertical: 14,
        paddingHorizontal: 10,
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: radius.pill,
          backgroundColor: colors.greenTint,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 8,
        }}
      >
        <Icon name={icon} color={colors.green} size={18} strokeWidth={2.1} />
      </View>
      <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.ink, marginBottom: 2 }}>
        {value}
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.muted }}>{label}</Text>
    </View>
  );
}
