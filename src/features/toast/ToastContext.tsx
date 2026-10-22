"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { ToastContextValue, ToastItemData, ToastOptions, TOAST_VARIANT } from "./types";
import { ToastContainer } from "./ToastContainer";

const ToastContext = createContext<ToastContextValue | null>(null);

let externalShow: ((options: ToastOptions) => string) | null = null;
let externalDismiss: ((id: string) => void) | null = null;
let externalDismissAll: (() => void) | null = null;

export const toast = {
  show: (options: ToastOptions): string => {
    if (externalShow) return externalShow(options);
    console.warn("ToastProvider is not mounted yet.");
    return "";
  },
  success: (title: string, description?: string, duration?: number): string => {
    return toast.show({ variant: TOAST_VARIANT.SUCCESS, title, description, duration });
  },
  error: (title: string, description?: string, duration?: number): string => {
    return toast.show({ variant: TOAST_VARIANT.ERROR, title, description, duration });
  },
  info: (title: string, description?: string, duration?: number): string => {
    return toast.show({ variant: TOAST_VARIANT.INFO, title, description, duration });
  },
  warning: (title: string, description?: string, duration?: number): string => {
    return toast.show({ variant: TOAST_VARIANT.WARNING, title, description, duration });
  },
  dismiss: (id: string) => {
    externalDismiss?.(id);
  },
  dismissAll: () => {
    externalDismissAll?.();
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  const show = useCallback((options: ToastOptions): string => {
    const id = options.id || `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newToast: ToastItemData = {
      ...options,
      id,
      variant: options.variant || TOAST_VARIANT.INFO,
      createdAt: Date.now(),
    };

    setToasts((prev) => [...prev.slice(-4), newToast]); // Keep at most 5 toasts on screen
    return id;
  }, []);

  const success = useCallback(
    (title: string, description?: string, duration?: number) =>
      show({ variant: TOAST_VARIANT.SUCCESS, title, description, duration }),
    [show]
  );

  const error = useCallback(
    (title: string, description?: string, duration?: number) =>
      show({ variant: TOAST_VARIANT.ERROR, title, description, duration }),
    [show]
  );

  const info = useCallback(
    (title: string, description?: string, duration?: number) =>
      show({ variant: TOAST_VARIANT.INFO, title, description, duration }),
    [show]
  );

  const warning = useCallback(
    (title: string, description?: string, duration?: number) =>
      show({ variant: TOAST_VARIANT.WARNING, title, description, duration }),
    [show]
  );

  useEffect(() => {
    externalShow = show;
    externalDismiss = dismiss;
    externalDismissAll = dismissAll;
    return () => {
      externalShow = null;
      externalDismiss = null;
      externalDismissAll = null;
    };
  }, [show, dismiss, dismissAll]);

  const value = useMemo<ToastContextValue>(
    () => ({ show, success, error, info, warning, dismiss, dismissAll }),
    [show, success, error, info, warning, dismiss, dismissAll]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    return toast as ToastContextValue;
  }
  return context;
}
