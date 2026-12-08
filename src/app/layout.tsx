
import type { Metadata } from "next";
import { Suspense } from "react";
import type { ReactNode } from "react";
import "./globals.css";

import { LanguageProvider } from "./language-provider";
import { ThemeProvider } from "./theme-provider";
import { PublicSiteShell } from "@/components/public-site-shell";

export const metadata: Metadata = {
  title: "HTIME | Konekte Ak Ayiti",
  description: "Fòme, Enfòme epi Enspire. Konekte Ak Ayiti.",
  icons: {
    icon: "/htime-logo.webp",
    shortcut: "/htime-logo.webp",
    apple: "/htime-logo.webp",
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="ht" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <LanguageProvider>
            <Suspense fallback={children}>
              <PublicSiteShell>{children}</PublicSiteShell>
            </Suspense>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
