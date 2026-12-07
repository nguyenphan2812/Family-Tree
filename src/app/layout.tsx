import type { Metadata } from "next";
import "./globals.css";
import "@xyflow/react/dist/style.css";
import { ThemeProvider } from "@/src/providers/ThemeProvider";
import { UIHelperProvider } from "@/src/providers/UIHelperProvider";
import { getLocaleMetadata, getServerLocale } from "@/src/i18n/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getLocaleMetadata();
  return {
    title: meta.appTitle,
    description: meta.appDescription,
  };
}

const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('ft:theme:v1');
    var isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches) || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html lang={locale} className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
        <ThemeProvider>
          <UIHelperProvider>{children}</UIHelperProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
