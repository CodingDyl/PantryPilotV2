import { View, Text } from 'react-native';
import { colors, fonts, radius } from '@/constants/Theme';
import type { RecipeStepListProps } from './RecipeStepList.types';

export default function RecipeStepList({ steps }: RecipeStepListProps) {
  return (
    <View style={{ paddingHorizontal: 20, gap: 14 }}>
      {steps.map((step, index) => (
        <View key={index} style={{ flexDirection: 'row', gap: 14 }}>
          {/* Number badge + connector rail */}
          <View style={{ alignItems: 'center', width: 32 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: radius.pill,
                backgroundColor: colors.green,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.onDark }}>
                {index + 1}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View style={{ flex: 1, width: 2, backgroundColor: colors.border, marginTop: 4 }} />
            )}
          </View>

          <Text
            style={{
              flex: 1,
              fontFamily: fonts.body,
              fontSize: 15,
              color: colors.ink,
              lineHeight: 23,
              paddingBottom: index < steps.length - 1 ? 6 : 0,
              paddingTop: 4,
            }}
          >
            {step}
          </Text>
        </View>
      ))}
    </View>
  );
}
