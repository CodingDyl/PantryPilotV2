import { Stack } from 'expo-router';
import { colors, fonts } from '@/constants/Theme';

export default function SettingsStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.green },
        headerTintColor: colors.onDark,
        headerTitleStyle: { fontFamily: fonts.medium, fontSize: 16 },
        headerBackTitle: '',
        contentStyle: { backgroundColor: colors.cream },
      }}
    >
      <Stack.Screen name="edit-preferences" options={{ title: 'Edit Preferences' }} />
      <Stack.Screen name="edit-profile" options={{ title: 'Name & Email' }} />
      <Stack.Screen name="change-password" options={{ title: 'Change Password' }} />
    </Stack>
  );
}
