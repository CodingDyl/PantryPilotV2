import type { ToastType } from '@/hooks/useToast';

export interface ToastNotificationProps {
  message: string | null;
  type: ToastType;
  onHide: () => void;
}
