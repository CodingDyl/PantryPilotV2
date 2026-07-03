import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  message: string | null;
  type: ToastType;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
}

export const useToast = create<ToastState>((set) => ({
  message: null,
  type: 'info',
  showToast(message, type = 'info') {
    set({ message, type });
    setTimeout(() => set({ message: null }), 3500);
  },
  hideToast() {
    set({ message: null });
  },
}));
