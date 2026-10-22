export const TOAST_VARIANT = {
  INFO: "info",
  SUCCESS: "success",
  ERROR: "error",
  WARNING: "warning",
} as const;

export type ToastVariantType = (typeof TOAST_VARIANT)[keyof typeof TOAST_VARIANT];

export interface ToastOptions {
  id?: string;
  variant?: ToastVariantType;
  title: string;
  description?: string;
  duration?: number;
}

export interface ToastItemData extends ToastOptions {
  id: string;
  variant: ToastVariantType;
  createdAt: number;
}

export interface ToastContextValue {
  show: (options: ToastOptions) => string;
  success: (title: string, description?: string, duration?: number) => string;
  error: (title: string, description?: string, duration?: number) => string;
  info: (title: string, description?: string, duration?: number) => string;
  warning: (title: string, description?: string, duration?: number) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}
