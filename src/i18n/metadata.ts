import { cookies } from "next/headers";
import viCommon from "./locales/vi/common.json";
import enCommon from "./locales/en/common.json";

export const LOCALE_COOKIE_KEY = "ft_locale";

export async function getServerLocale(): Promise<"vi" | "en"> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LOCALE_COOKIE_KEY)?.value;
  return value === "en" ? "en" : "vi";
}

export async function getLocaleMetadata() {
  const locale = await getServerLocale();
  const meta = locale === "en" ? enCommon.meta : viCommon.meta;
  return { locale, meta };
}
