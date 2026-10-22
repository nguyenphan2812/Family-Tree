"use client";

import { useIsEditor } from "@/src/features/auth/hooks/useIsEditor";
import { GoogleSignInButton } from "@/src/features/auth/components/GoogleSignInButton";
import { useTranslation } from "@/src/i18n";

export default function AdminPage() {
  const { isEditor, loading, user } = useIsEditor();
  const { t } = useTranslation("auth");

  if (loading) {
    return <div className="p-8">{t("adminCheckingAccess")}</div>;
  }

  if (!user) {
    return (
      <div className="p-8 flex flex-col items-center gap-4">
        <p>{t("adminSignInPrompt")}</p>
        <GoogleSignInButton />
      </div>
    );
  }

  if (!isEditor) {
    return (
      <div className="p-8">
        <p>{t("adminNotApproved", { email: user.email })}</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-medium mb-4">{t("adminDashboardTitle")}</h1>
      <p>{t("adminHasAccess", { email: user.email })}</p>
    </div>
  );
}