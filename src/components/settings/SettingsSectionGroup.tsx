import { Children, Fragment } from 'react';
import { View, Text } from 'react-native';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { SettingsSectionGroupProps } from './SettingsSectionGroup.types';

export default function SettingsSectionGroup({ title, children }: SettingsSectionGroupProps) {
  const rows = Children.toArray(children);

  return (
    <View style={{ marginBottom: 26 }}>
      <Text
        style={{
          fontFamily: fonts.medium,
          fontSize: 11,
          color: colors.green,
          letterSpacing: 1.3,
          textTransform: 'uppercase',
          marginBottom: 10,
          paddingHorizontal: 2,
        }}
      >
        {title}
      </Text>

      <View
        style={{
          backgroundColor: colors.ivory,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
          ...shadow.sm,
        }}
      >
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <View
                style={{
                  height: 1,
                  backgroundColor: colors.border,
                  marginHorizontal: 16,
                }}
              />
            )}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}
