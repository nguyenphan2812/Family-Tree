"use client";

import { useEffect, useState } from "react";
import { ToastItemData, TOAST_VARIANT } from "./types";
import { useTranslation } from "@/src/i18n";

interface ToastItemProps {
  toast: ToastItemData;
  onDismiss: (id: string) => void;
}

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const duration = toast.duration ?? 3500;
    if (duration <= 0) return;

    const timer = setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => onDismiss(toast.id), 200);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => onDismiss(toast.id), 200);
  };

  const variantStyles = {
    [TOAST_VARIANT.SUCCESS]: {
      stripeBg: "bg-emerald-500",
      iconColor: "text-emerald-500 dark:text-emerald-400",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    [TOAST_VARIANT.ERROR]: {
      stripeBg: "bg-rose-500",
      iconColor: "text-rose-500 dark:text-rose-400",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
    [TOAST_VARIANT.WARNING]: {
      stripeBg: "bg-amber-500",
      iconColor: "text-amber-500 dark:text-amber-400",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    [TOAST_VARIANT.INFO]: {
      stripeBg: "bg-sky-500",
      iconColor: "text-sky-500 dark:text-sky-400",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  }[toast.variant];

  const { t } = useTranslation("common");

  return (
    <div
      role="alert"
      onClick={handleClose}
      className={`pointer-events-auto group relative flex items-stretch w-full max-w-sm rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700/80 shadow-2xl backdrop-blur-md overflow-hidden cursor-pointer transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-600 ${
        isClosing ? "opacity-0 translate-x-4 scale-95" : "opacity-100 translate-x-0 scale-100 animate-in slide-in-from-top-2 fade-in"
      }`}
    >
      {/* Left colored stripe inspired by react-native-seeder */}
      <div className={`w-1.5 shrink-0 ${variantStyles.stripeBg}`} />

      {/* Main content body */}
      <div className="flex-1 flex items-start gap-3 p-3.5 pl-3">
        <div className={`shrink-0 mt-0.5 ${variantStyles.iconColor}`}>
          {variantStyles.icon}
        </div>

        <div className="flex-1 min-w-0 pr-1">
          <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
            {toast.title}
          </h4>
          {toast.description && (
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug line-clamp-2">
              {toast.description}
            </p>
          )}
        </div>

        <button
          type="button"
          aria-label={t("buttons.close")}

          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
          className="shrink-0 -mr-1 -mt-1 p-1 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
