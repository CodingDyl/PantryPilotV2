import { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthInputField from '@/components/auth/AuthInputField';
import PrimaryButton from '@/components/auth/PrimaryButton';
import PasswordConfirmModal from '@/components/settings/PasswordConfirmModal';
import { useUserAuthSession } from '@/hooks/useUserAuthSession';
import { useAccountMutations } from '@/hooks/useAccountMutations';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { showToast } from '@/lib/feedback/showToast';
import { colors } from '@/constants/Theme';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isUnauthorized(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 401
  );
}

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useUserAuthSession();
  const { isProcessing, updateName, updateEmail } = useAccountMutations();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [modalError, setModalError] = useState<string | undefined>();
  const [isSavingName, setIsSavingName] = useState(false);

  const nameChanged = name.trim() !== (user?.name ?? '');
  const emailChanged = email.trim().toLowerCase() !== (user?.email ?? '').toLowerCase();
  const canSave = (nameChanged || emailChanged) && name.trim().length > 0;

  const handleSave = async () => {
    setFormError(null);
    setEmailError(undefined);

    if (emailChanged && !EMAIL_REGEX.test(email.trim())) {
      setEmailError('Enter a valid email address');
      return;
    }

    // Name is low-risk — save it directly first (covers name-only and both-changed).
    if (nameChanged) {
      setIsSavingName(true);
      try {
        await updateName(name.trim());
        AnalyticsService.track('profile_name_updated');
      } catch {
        setFormError('Could not update your name. Please try again.');
        setIsSavingName(false);
        return;
      }
      setIsSavingName(false);
    }

    // Email is high-risk — gate behind the password confirmation modal.
    if (emailChanged) {
      setModalError(undefined);
      setShowPasswordModal(true);
      return;
    }

    // Name-only change completed.
    showToast('Profile updated');
    router.back();
  };

  const handleConfirmEmail = async (currentPassword: string) => {
    setModalError(undefined);
    try {
      await updateEmail(email.trim(), currentPassword);
      AnalyticsService.track('profile_email_updated');
      setShowPasswordModal(false);
      // updateEmail already refreshed the session — the in-memory user is current.
      showToast('Email updated');
      router.back();
    } catch (err) {
      const appwriteErr = err as { code?: number; type?: string };
      if (isUnauthorized(err)) {
        setModalError('Incorrect password');
      } else if (appwriteErr.code === 409 || appwriteErr.type === 'user_already_exists') {
        setModalError('This email address is already in use by another account.');
      } else {
        setModalError('Could not update email. Please try again.');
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
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          autoCapitalize="words"
        />
        <AuthInputField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@email.com"
          errorMessage={emailError ?? formError ?? undefined}
        />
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
          label="Save"
          onPress={handleSave}
          isLoading={isSavingName}
          isDisabled={!canSave}
        />
      </View>

      <PasswordConfirmModal
        isVisible={showPasswordModal}
        title="Confirm your password"
        description="For your security, enter your current password to change your email address."
        onConfirm={handleConfirmEmail}
        onCancel={() => setShowPasswordModal(false)}
        isProcessing={isProcessing}
        errorMessage={modalError}
      />
    </View>
  );
}
