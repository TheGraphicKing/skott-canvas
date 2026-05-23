import { create } from "zustand";

export interface ToastItem {
  id: string;
  message: string;
  type: "info" | "success" | "error" | "warning";
  action?: { label: string; onClick: () => void };
  duration: number;
}

interface ToastStore {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, "id">) => string;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    return id;
  },
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toast(
  message: string,
  options?: {
    type?: ToastItem["type"];
    action?: ToastItem["action"];
    duration?: number;
  }
): string {
  const hasAction = !!options?.action;
  return useToastStore.getState().addToast({
    message,
    type: options?.type ?? "info",
    action: options?.action,
    duration: options?.duration ?? (hasAction ? 12000 : 6000),
  });
}
