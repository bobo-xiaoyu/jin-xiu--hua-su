import { create } from 'zustand';

interface ToastState {
  message: string | null;
  type: 'success' | 'error' | 'info';
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  type: 'info',
  showToast: (msg, type = 'info') => {
    set({ message: msg, type });
    setTimeout(() => set({ message: null }), 2000);
  },
  hideToast: () => set({ message: null }),
}));