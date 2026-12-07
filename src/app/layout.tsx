
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

import { LanguageProvider } from "./language-provider";
import { ThemeProvider } from "./theme-provider";

export const metadata: Metadata = {
  title: "HTIME | Konekte Ak Ayiti",
  description: "Fòme, Enfòme epi Enspire. Konekte Ak Ayiti.",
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
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
