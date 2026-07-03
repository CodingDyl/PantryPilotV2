import { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, fonts, radius } from '@/constants/Theme';
import type { PasswordConfirmModalProps } from './PasswordConfirmModal.types';

/**
 * Reusable re-authentication gate. Any sensitive account mutation routes through
 * this modal to collect the current password.
 *
 * SECURITY: the entered password lives ONLY in this component's local state for
 * the lifetime of the modal. It is never lifted into Zustand/AsyncStorage, never
 * logged, and never included in analytics. It is cleared when the modal closes
 * and on unmount.
 */
export default function PasswordConfirmModal({
  isVisible,
  title,
  description,
  onConfirm,
  onCancel,
  isProcessing,
  errorMessage,
}: PasswordConfirmModalProps) {
  const [password, setPassword] = useState('');

  // Clear the secret whenever the modal is dismissed, and on unmount.
  useEffect(() => {
    if (!isVisible) setPassword('');
  }, [isVisible]);
  useEffect(() => {
    return () => setPassword('');
  }, []);

  const canConfirm = password.length > 0 && !isProcessing;

  const handleConfirm = () => {
    if (!canConfirm) return;
    void onConfirm(password);
  };

  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(19, 19, 7, 0.5)',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
          }}
        >
          <View
            accessibilityViewIsModal
            style={{
              width: '100%',
              backgroundColor: colors.cream,
              borderRadius: 16,
              padding: 22,
            }}
          >
            <Text style={{ fontFamily: fonts.heading, fontSize: 20, color: colors.green }}>
              {title}
            </Text>
            <Text
              style={{
                fontFamily: fonts.body,
                fontSize: 14,
                lineHeight: 20,
                color: colors.muted,
                marginTop: 6,
                marginBottom: 16,
              }}
            >
              {description}
            </Text>

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Current password"
              placeholderTextColor={colors.faint}
              secureTextEntry
              autoComplete="current-password"
              textContentType="password"
              autoFocus
              autoCapitalize="none"
              onSubmitEditing={handleConfirm}
              accessibilityLabel="Current password"
              style={{
                fontFamily: fonts.body,
                fontSize: 16,
                color: colors.ink,
                backgroundColor: colors.ivory,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: errorMessage ? colors.accentDark : colors.border,
                paddingHorizontal: 14,
                paddingVertical: 14,
              }}
            />

            {errorMessage ? (
              <Text
                style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.accentDark, marginTop: 8 }}
              >
                {errorMessage}
              </Text>
            ) : null}

            <Pressable
              onPress={handleConfirm}
              disabled={!canConfirm}
              accessibilityRole="button"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                height: 52,
                borderRadius: radius.md,
                backgroundColor: colors.green,
                opacity: canConfirm ? 1 : 0.42,
                marginTop: 18,
              }}
            >
              {isProcessing ? (
                <ActivityIndicator color={colors.onDark} />
              ) : (
                <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.onDark }}>
                  Confirm
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={onCancel}
              disabled={isProcessing}
              accessibilityRole="button"
              hitSlop={8}
              style={{ alignItems: 'center', paddingVertical: 12, marginTop: 4 }}
            >
              <Text style={{ fontFamily: fonts.medium, fontSize: 15, color: colors.muted }}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
