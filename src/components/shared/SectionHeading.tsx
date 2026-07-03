import { View, Text } from 'react-native';
import { colors, fonts } from '@/constants/Theme';
import type { SectionHeadingProps } from './SectionHeading.types';

export default function SectionHeading({ title }: SectionHeadingProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 26,
        marginBottom: 14,
        paddingHorizontal: 20,
      }}
    >
      <View style={{ width: 3, height: 18, borderRadius: 2, backgroundColor: colors.accent }} />
      <Text style={{ fontFamily: fonts.heading, fontSize: 18, color: colors.green }}>{title}</Text>
    </View>
  );
}
