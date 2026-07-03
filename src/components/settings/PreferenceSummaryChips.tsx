import { View, Text } from 'react-native';
import SelectionChip from '@/components/onboarding/SelectionChip';
import { colors, fonts } from '@/constants/Theme';
import type { PreferenceSummaryChipsProps } from './PreferenceSummaryChips.types';

/**
 * Read-only chip display of current preferences. Reuses the onboarding
 * SelectionChip in its display-only variant so the visual language is identical
 * to where the user first chose these values.
 */
export default function PreferenceSummaryChips({
  items,
  emptyLabel = 'None set',
}: PreferenceSummaryChipsProps) {
  if (items.length === 0) {
    return (
      <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.muted }}>{emptyLabel}</Text>
    );
  }

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {items.map((item) => (
        <View key={item.label} style={{ width: '47%' }}>
          <SelectionChip label={item.label} emoji={item.emoji} isSelected isDisplayOnly />
        </View>
      ))}
    </View>
  );
}
