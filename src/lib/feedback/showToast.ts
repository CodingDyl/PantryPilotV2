import { useToast } from '@/hooks/useToast';
import type { ToastType } from '@/hooks/useToast';

export function showToast(message: string, type: ToastType = 'info'): void {
  useToast.getState().showToast(message, type);
}
