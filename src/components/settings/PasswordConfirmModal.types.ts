export interface PasswordConfirmModalProps {
  isVisible: boolean;
  /** e.g. "Confirm your password". */
  title: string;
  /** Context for why re-authentication is required. */
  description: string;
  onConfirm: (currentPassword: string) => Promise<void>;
  onCancel: () => void;
  isProcessing: boolean;
  /** e.g. "Incorrect password". Rendered below the field. */
  errorMessage?: string;
}
