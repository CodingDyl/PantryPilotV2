import { useState, useCallback } from 'react';
import { useUserAuthSession } from './useUserAuthSession';
import { AppwriteAccountService } from '@/lib/appwrite/AppwriteAccountService';

interface UseAccountMutationsResult {
  isProcessing: boolean;
  /** Update the display name. Low-risk — no re-authentication. */
  updateName: (name: string) => Promise<void>;
  /** Update the email. Requires the current password; refreshes the session after. */
  updateEmail: (email: string, currentPassword: string) => Promise<void>;
  /** Update the password. Requires the current password. */
  updatePassword: (newPassword: string, currentPassword: string) => Promise<void>;
}

/**
 * Orchestrates authenticated account credential changes. Each method re-throws
 * the underlying Appwrite error verbatim so screens can surface exact feedback
 * (e.g. a 401 for a wrong current password). No password value is ever stored
 * or logged here — it flows straight through to Appwrite.
 */
export function useAccountMutations(): UseAccountMutationsResult {
  const { refreshSession } = useUserAuthSession();
  const [isProcessing, setIsProcessing] = useState(false);

  const updateName = useCallback(
    async (name: string) => {
      setIsProcessing(true);
      try {
        await AppwriteAccountService.updateUserName({ name });
        // Keep the in-memory user object in sync with the new name.
        await refreshSession();
      } finally {
        setIsProcessing(false);
      }
    },
    [refreshSession],
  );

  const updateEmail = useCallback(
    async (email: string, currentPassword: string) => {
      setIsProcessing(true);
      try {
        await AppwriteAccountService.updateUserEmail({ email, currentPassword });
        // Appwrite may have altered session/verification state — never trust the
        // stale in-memory user object after an email change.
        await refreshSession();
      } finally {
        setIsProcessing(false);
      }
    },
    [refreshSession],
  );

  const updatePassword = useCallback(async (newPassword: string, currentPassword: string) => {
    setIsProcessing(true);
    try {
      await AppwriteAccountService.updateUserPassword({ newPassword, currentPassword });
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return { isProcessing, updateName, updateEmail, updatePassword };
}
