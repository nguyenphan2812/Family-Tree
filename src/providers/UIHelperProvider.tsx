"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { toast, ToastProvider } from "@/src/features/toast";
import { ToastOptions } from "@/src/features/toast/types";
import { useTranslation } from "@/src/i18n";
import { getFirestoreErrorKey } from "@/src/lib/firestore-error";

export type UIHelperContextValue = {
  handleError: (error: unknown, fallbackMessage?: string) => void;
  handleSuccess: (text1: string, text2?: string) => void;
  showInfo: (text1: string, text2?: string) => void;
  showWarning: (text1: string, text2?: string) => void;
  showToast: (options: ToastOptions) => string;
};

const UIHelperContext = createContext<UIHelperContextValue | undefined>(undefined);

export function useUIHelper(): UIHelperContextValue {
  const ctx = useContext(UIHelperContext);
  if (!ctx) {
    throw new Error("useUIHelper must be used within a UIHelperProvider");
  }
  return ctx;
}

function UIHelperInnerProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation("common");

  const getErrorMessage = useCallback((error: unknown, fallback?: string): string => {
    const defaultFallback = fallback || t("errors.generic");
    if (!error) return defaultFallback;
    if (typeof error === "string") return error;
    if (error instanceof Error) {
      const fbErr = error as { code?: string; message?: string };
      // Skip user cancellations
      if (
        fbErr?.code === "auth/popup-closed-by-user" ||
        fbErr?.code === "auth/cancelled-popup-request"
      ) {
        return "";
      }
      const firestoreKey = getFirestoreErrorKey(error);
      if (firestoreKey) {
        return t(`errors.${firestoreKey}`);
      }
      return error.message || defaultFallback;
    }
    if (typeof error === "object" && "message" in error) {
      return String((error as { message: unknown }).message) || defaultFallback;
    }
    return defaultFallback;
  }, [t]);

  const handleError = useCallback((error: unknown, fallbackMessage?: string) => {
    const message = getErrorMessage(error, fallbackMessage);
    if (!message) return;
    toast.error(message);
  }, [getErrorMessage]);

  const handleSuccess = useCallback((text1: string, text2?: string) => {
    toast.success(text1, text2);
  }, []);

  const showInfo = useCallback((text1: string, text2?: string) => {
    toast.info(text1, text2);
  }, []);

  const showWarning = useCallback((text1: string, text2?: string) => {
    toast.warning(text1, text2);
  }, []);

  const showToast = useCallback((options: ToastOptions) => {
    return toast.show(options);
  }, []);

  const value = useMemo<UIHelperContextValue>(
    () => ({
      handleError,
      handleSuccess,
      showInfo,
      showWarning,
      showToast,
    }),
    [handleError, handleSuccess, showInfo, showWarning, showToast]
  );

  return (
    <UIHelperContext.Provider value={value}>
      {children}
    </UIHelperContext.Provider>
  );
}

export function UIHelperProvider({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <UIHelperInnerProvider>{children}</UIHelperInnerProvider>
    </ToastProvider>
  );
}
