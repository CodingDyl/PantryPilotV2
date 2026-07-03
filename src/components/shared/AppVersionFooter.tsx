import { Text } from 'react-native';
import * as Application from 'expo-application';
import { colors, fonts } from '@/constants/Theme';

/**
 * Quiet version footer. Reads the native application version; falls back to a
 * static string in environments where it is unavailable (e.g. web preview).
 */
export default function AppVersionFooter() {
  const version = Application.nativeApplicationVersion ?? '1.0.0';

  return (
    <Text
      accessibilityRole="text"
      style={{
        fontFamily: fonts.body,
        fontSize: 12,
        color: colors.muted,
        textAlign: 'center',
        marginVertical: 24,
      }}
    >
      Pantry Pilot v{version}
    </Text>
  );
}
