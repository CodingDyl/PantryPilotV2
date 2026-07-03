import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthInputField from '@/components/auth/AuthInputField';
import PrimaryButton from '@/components/auth/PrimaryButton';
import { useAccountMutations } from '@/hooks/useAccountMutations';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { showToast } from '@/lib/feedback/showToast';
import { colors, fonts } from '@/constants/Theme';

const MIN_PASSWORD_LENGTH = 8; // Appwrite's floor — enforced client-side for UX only.

function isUnauthorized(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 401
  );
}

function serverMessageOf(err: unknown): string | null {
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const msg = (err as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return null;
}

export default function ChangePasswordScreen() {
  const insets = useSafeAreaInsets();
  const { isProcessing, updatePassword } = useAccountMutations();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [currentError, setCurrentError] = useState<string | undefined>();
  const [newError, setNewError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);

  const canSubmit =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    confirmPassword.length > 0 &&
    !isProcessing;

  const handleSubmit = async () => {
    setCurrentError(undefined);
    setNewError(undefined);
    setConfirmError(undefined);
    setGeneralError(null);

    // Client-side validation — a convenience gate, never the security boundary.
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setNewError(`Use at least ${MIN_PASSWORD_LENGTH} characters`);
      return;
    }
    if (newPassword === currentPassword) {
      setNewError('New password must be different from your current one');
      return;
    }
    if (confirmPassword !== newPassword) {
      setConfirmError('Passwords do not match');
      return;
    }

    try {
      await updatePassword(newPassword, currentPassword);
      // No password data in the payload.
      AnalyticsService.track('password_changed');
      showToast('Password changed');
      router.back();
    } catch (err) {
      if (isUnauthorized(err)) {
        setCurrentError('Current password is incorrect');
      } else {
        // Appwrite's server-side validation is authoritative — surface it.
        setGeneralError(serverMessageOf(err) ?? 'Could not change your password. Please try again.');
      }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <AuthInputField
          label="Current password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Enter current password"
          isPassword
          errorMessage={currentError}
        />
        <AuthInputField
          label="New password"
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="At least 8 characters"
          isPassword
          errorMessage={newError}
        />
        <AuthInputField
          label="Confirm new password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter new password"
          isPassword
          errorMessage={confirmError}
        />

        {generalError ? (
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.danger, marginTop: 4 }}>
            {generalError}
          </Text>
        ) : null}
      </ScrollView>

      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 12,
          backgroundColor: colors.cream,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <PrimaryButton
          label="Change Password"
          onPress={handleSubmit}
          isLoading={isProcessing}
          isDisabled={!canSubmit}
        />
      </View>
    </View>
  );
}
