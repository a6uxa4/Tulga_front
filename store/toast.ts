'use client';

import { create } from 'zustand';

export type ToastTone = 'success' | 'error' | 'info';

type Toast = { id: string; title: string; tone: ToastTone };

type ToastState = {
  toasts: Toast[];
  push: (title: string, tone?: ToastTone) => void;
  dismiss: (id: string) => void;
};

export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (title, tone = 'info') => {
    const id = crypto.randomUUID();
    set((state) => ({ toasts: [...state.toasts, { id, title, tone }].slice(-3) }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }));
    }, 3800);
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
}));

export function toast(title: string, tone: ToastTone = 'info'): void {
  useToasts.getState().push(title, tone);
}
