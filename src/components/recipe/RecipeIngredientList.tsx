import { View, Text } from 'react-native';
import { colors, fonts, radius } from '@/constants/Theme';
import type { RecipeIngredientListProps } from './RecipeIngredientList.types';

export default function RecipeIngredientList({ ingredients }: RecipeIngredientListProps) {
  return (
    <View
      style={{
        marginHorizontal: 20,
        backgroundColor: colors.ivory,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
      }}
    >
      {ingredients.map((ingredient, index) => (
        <View
          key={index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 13,
            paddingHorizontal: 16,
            borderBottomWidth: index < ingredients.length - 1 ? 1 : 0,
            borderBottomColor: colors.border,
          }}
        >
          <View
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: colors.accent,
              marginRight: 14,
              flexShrink: 0,
            }}
          />
          <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.ink, flex: 1, lineHeight: 21 }}>
            {ingredient}
          </Text>
        </View>
      ))}
    </View>
  );
}
