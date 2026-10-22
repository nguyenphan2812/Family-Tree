"use client";

import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { auth, googleProvider } from "../../../lib/firebase";
import { toast } from "@/src/features/toast";
import { useTranslation } from "@/src/i18n";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const isSigningInRef = useRef(false);
  const isLoggingOutRef = useRef(false);
  const { t } = useTranslation("auth");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = () => {
    if (isSigningInRef.current) return;
    isSigningInRef.current = true;

    // Call signInWithPopup synchronously to retain Safari's user activation context
    const popupPromise = signInWithPopup(auth, googleProvider);
    setIsSigningIn(true);

    popupPromise
      .then((res) => {
        if (res.user?.email) {
          toast.success(t("auth:loginSuccess"), t("auth:welcomeUser", { email: res.user.email }));
        }
      })
      .catch((err: unknown) => {
        const authErr = err as { code?: string; message?: string };
        // Ignore user-initiated cancellation or duplicate popup clicks
        if (
          authErr?.code === "auth/popup-closed-by-user" ||
          authErr?.code === "auth/cancelled-popup-request"
        ) {
          return;
        }
        toast.error(t("auth:loginFailed"), authErr?.message || t("auth:loginFailedDefault"));
      })
      .finally(() => {
        isSigningInRef.current = false;
        setIsSigningIn(false);
      });
  };

  const logOut = async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;
    try {
      await signOut(auth);
      toast.info(t("auth:logoutSuccess"));
    } catch (err: unknown) {
      toast.error(t("auth:logoutFailed"), (err as Error)?.message);
    } finally {
      isLoggingOutRef.current = false;
    }
  };

  return { user, loading, isSigningIn, signIn, logOut };
}