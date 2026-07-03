import { useState, useCallback } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ProfileHeaderCard from '@/components/settings/ProfileHeaderCard';
import SettingsSectionGroup from '@/components/settings/SettingsSectionGroup';
import SettingsNavigationRow from '@/components/settings/SettingsNavigationRow';
import DangerZoneRow from '@/components/settings/DangerZoneRow';
import AppVersionFooter from '@/components/shared/AppVersionFooter';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';
import { useUserAuthSession } from '@/hooks/useUserAuthSession';
import { AppwritePreferencesService } from '@/lib/appwrite/AppwritePreferencesService';
import { DIETARY_OPTIONS, HOUSEHOLD_OPTIONS, BUDGET_OPTIONS } from '@/constants/DietaryOptions';
import type { UserPreferences } from '@/types/UserPreferences.types';
import { colors, fonts, radius, shadow } from '@/constants/Theme';

const DIETARY_LABELS: Record<string, string> = Object.fromEntries(
  DIETARY_OPTIONS.map((o) => [o.value, o.label]),
);
const HOUSEHOLD_LABELS: Record<string, string> = Object.fromEntries(
  HOUSEHOLD_OPTIONS.map((o) => [o.value, o.label]),
);
const BUDGET_LABELS: Record<string, string> = Object.fromEntries(
  BUDGET_OPTIONS.map((o) => [o.value, o.label]),
);

function dietarySummary(prefs: UserPreferences | null): string {
  if (!prefs || prefs.dietaryRestrictions.length === 0) return 'None set';
  return prefs.dietaryRestrictions.map((r) => DIETARY_LABELS[r] ?? r).join(', ');
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, refreshSession } = useUserAuthSession();
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      if (user) {
        AppwritePreferencesService.getPreferencesByUserId(user.$id).then((saved) => {
          if (!cancelled) setPrefs(saved);
        });
      }
      return () => {
        cancelled = true;
      };
    }, [user]),
  );

  const householdValue = prefs?.householdSize ? HOUSEHOLD_LABELS[prefs.householdSize] ?? '—' : '—';
  const budgetValue = prefs?.budgetTier ? BUDGET_LABELS[prefs.budgetTier] ?? '—' : '—';

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.green,
          paddingTop: insets.top + 18,
          paddingBottom: 28,
          paddingHorizontal: 20,
          borderBottomLeftRadius: radius.xl,
          borderBottomRightRadius: radius.xl,
          ...shadow.md,
        }}
      >
        {/* Brand row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 18 }}>
          <PantryPilotLogo size={22} color={colors.onDark} />
          <Text style={{ fontFamily: fonts.heading, fontSize: 17, color: colors.onDarkMuted, letterSpacing: 0.2 }}>
            Pantry Pilot
          </Text>
        </View>

        <Text style={{ fontFamily: fonts.heading, fontSize: 30, color: colors.onDark, lineHeight: 36 }}>
          Profile
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 22,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {user ? (
          <View style={{ marginBottom: 26 }}>
            <ProfileHeaderCard
              name={user.name ?? ''}
              email={user.email ?? ''}
              memberSinceISO={user.$createdAt ?? ''}
            />
          </View>
        ) : null}

        <SettingsSectionGroup title="Your Preferences">
          <SettingsNavigationRow
            icon="leaf"
            label="Dietary"
            value={dietarySummary(prefs)}
            onPress={() => router.push('/settings/edit-preferences')}
          />
          <SettingsNavigationRow
            icon="users"
            label="Household"
            value={householdValue}
            onPress={() => router.push('/settings/edit-preferences')}
          />
          <SettingsNavigationRow
            icon="bag"
            label="Budget"
            value={budgetValue}
            onPress={() => router.push('/settings/edit-preferences')}
          />
        </SettingsSectionGroup>

        <SettingsSectionGroup title="Account">
          <SettingsNavigationRow
            icon="user"
            label="Name & Email"
            onPress={() => router.push('/settings/edit-profile')}
          />
          <SettingsNavigationRow
            icon="lock"
            label="Password"
            onPress={() => router.push('/settings/change-password')}
          />
        </SettingsSectionGroup>

        <View style={{ marginBottom: 26 }}>
          <DangerZoneRow onLogoutSuccess={refreshSession} />
        </View>

        <AppVersionFooter />
      </ScrollView>
    </View>
  );
}
