"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SocialLinks } from "@/components/social-links";
import { useLanguage } from "@/app/language-provider";
import { useTheme } from "@/app/theme-provider";
import { getTranslations } from "@/lib/translation";

type Language = "ht" | "fr" | "en";

const navigation = [
  { key: "news", href: "/tout-nouvel" },
  { key: "interviews", href: "/entervyou" },
  { key: "videos", href: "/videyo" },
  { key: "shows", href: "/emisyon" },
  { key: "documentaries", href: "/dokimante" },
  { key: "culture", href: "/kilti" },
  { key: "sports", href: "/espo" },
  { key: "education", href: "/edikasyon" },
  { key: "tourism", href: "/touris" },
  { key: "sources", href: "/sous-htime" },
  { key: "contact", href: "/kontak" },
];

const footerText = {
  ht: {
    sections: "SEKSYON NOU YO",
    more: "PLIS SEKSYON",
    language: "LANG",
    contact: "KONTAK",
    privacy: "RÈGLEMAN SOU VI PRIVE",
    terms: "KONDISYON ITILIZASYON",
    haiti: "AYITI",
    copyright: "Tout dwa rezève.",
  },
  fr: {
    sections: "NOS RUBRIQUES",
    more: "AUTRES RUBRIQUES",
    language: "LANGUES",
    contact: "CONTACT",
    privacy: "POLITIQUE DE CONFIDENTIALITÉ",
    terms: "CONDITIONS D'UTILISATION",
    haiti: "HAÏTI",
    copyright: "Tous droits réservés.",
  },
  en: {
    sections: "OUR SECTIONS",
    more: "MORE SECTIONS",
    language: "LANGUAGES",
    contact: "CONTACT",
    privacy: "PRIVACY POLICY",
    terms: "TERMS OF USE",
    haiti: "HAITI",
    copyright: "All rights reserved.",
  },
};

function getHaitiDateTime(language: Language) {
  const now = new Date();
  const locale =
    language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT";

  const date = new Intl.DateTimeFormat(locale, {
    timeZone: "America/Port-au-Prince",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  const time = new Intl.DateTimeFormat(locale, {
    timeZone: "America/Port-au-Prince",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);

  return { date, time };
}

function PublicHeader() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = getTranslations(language);
  const text = footerText[language];

  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState<{
    date: string;
    time: string;
  } | null>(null);

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: t[item.key as keyof typeof t].toUpperCase(),
  }));

  useEffect(() => {
    const updateClock = () => setDateTime(getHaitiDateTime(language));
    updateClock();

    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, [language]);

  return (
    <>
      <div className="bg-neutral-950 px-4 py-2 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 text-xs sm:flex-row">
          <p className="font-medium">HTIME — {t.mission}</p>
          <div className="flex items-center gap-3 font-semibold text-neutral-300">
            <span>{dateTime?.date || text.haiti}</span>
            <span className="text-neutral-600">|</span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              {dateTime?.time || "--:--"}
              <span className="text-neutral-400">{text.haiti}</span>
            </span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex items-center justify-between gap-4 py-4">
            <Link href="/" aria-label="HTIME Home" className="shrink-0">
              <h1 className="text-4xl font-black tracking-tighter text-red-700">
                HTIME<span className="text-neutral-900">.</span>
              </h1>
              <p className="text-[10px] font-bold tracking-[0.2em] text-neutral-500">
                {t.slogan.toUpperCase()}
              </p>
            </Link>

            <div className="hidden items-center gap-3 sm:flex">
              <div className="flex items-center gap-2 text-xs font-bold">
                {(["ht", "fr", "en"] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    aria-pressed={language === lang}
                    className={`rounded px-2 py-2 transition ${
                      language === lang
                        ? "bg-red-700 text-white"
                        : "text-neutral-500 hover:bg-red-50 hover:text-red-700"
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Chanje mòd afichaj"
                title={theme === "light" ? "Aktive mòd nwa" : "Aktive mòd klè"}
                className="flex h-9 w-9 items-center justify-center rounded-full text-red-700 transition hover:bg-red-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M6.35 17.65l-1.42 1.42M19.07 4.93l-1.42 1.42" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={
                menuOpen
                  ? "Fèmen meni navigasyon an"
                  : "Louvri meni navigasyon an"
              }
              aria-expanded={menuOpen}
              aria-controls="navigation-principale"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-300 text-2xl font-bold text-neutral-800 transition hover:border-red-700 hover:text-red-700 md:hidden"
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>

          <nav
            id="navigation-principale"
            className={`${menuOpen ? "flex" : "hidden"} max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain flex-col gap-4 border-t border-neutral-100 py-4 text-xs font-black tracking-wide md:max-h-none md:overflow-visible md:flex md:flex-row md:flex-wrap md:items-center md:gap-x-6`}
          >
            {translatedNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="transition hover:text-red-700"
              >
                {item.name}
              </Link>
            ))}

            <div className="flex items-center gap-2 border-t border-neutral-100 pt-3 sm:hidden">
              {(["ht", "fr", "en"] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded px-3 py-2 ${
                    language === lang
                      ? "bg-red-700 text-white"
                      : "bg-neutral-100 text-neutral-700"
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Chanje mòd afichaj"
                title={theme === "light" ? "Aktive mòd nwa" : "Aktive mòd klè"}
                className="flex h-9 w-9 items-center justify-center rounded-full text-red-700 transition hover:bg-red-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M6.35 17.65l-1.42 1.42M19.07 4.93l-1.42 1.42" />
                </svg>
              </button>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}

function PublicFooter() {
  const { language, setLanguage } = useLanguage();
  const t = getTranslations(language);
  const text = footerText[language];

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: t[item.key as keyof typeof t].toUpperCase(),
  }));

  return (
    <footer className="border-t-4 border-red-700 bg-white text-neutral-800">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Link
            href="/"
            className="text-4xl font-black tracking-tighter text-red-700"
          >
            HTIME<span className="text-neutral-950">.</span>
          </Link>
          <p className="mt-3 text-xs font-bold tracking-widest text-neutral-500">
            {t.slogan.toUpperCase()}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-7 text-neutral-600">
            {t.mission}
          </p>
          <SocialLinks />
        </div>

        <div>
          <h3 className="border-b border-red-200 pb-3 text-sm font-black tracking-wider">
            {text.sections}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-neutral-600">
            {translatedNavigation.slice(0, 7).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition hover:text-red-700"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="border-b border-red-200 pb-3 text-sm font-black tracking-wider">
            {text.more}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-neutral-600">
            {translatedNavigation.slice(7).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition hover:text-red-700"
                >
                  {item.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/kontak"
                className="transition hover:text-red-700"
              >
                {text.contact}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="border-b border-red-200 pb-3 text-sm font-black tracking-wider">
            {text.language}
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {(["ht", "fr", "en"] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                aria-pressed={language === lang}
                className={`border px-3 py-2 text-xs font-black transition ${
                  language === lang
                    ? "border-red-700 bg-red-700 text-white"
                    : "border-neutral-300 text-neutral-600 hover:border-red-700 hover:text-red-700"
                }`}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          <h3 className="mt-7 border-b border-red-200 pb-3 text-sm font-black tracking-wider">
            {text.contact}
          </h3>
          <Link
            href="/kontak"
            className="mt-4 inline-flex w-fit items-center justify-center rounded-md bg-red-700 px-5 py-3 text-xs font-black text-white shadow-sm transition duration-300 hover:bg-red-800"
          >
            {text.contact} HTIME
          </Link>
        </div>
      </div>

      <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-xs text-neutral-500 sm:flex-row sm:text-left">
          <p>© 2026 HTIME. {text.copyright}</p>
          <div className="flex flex-wrap justify-center gap-5">
            <Link href="/kontak" className="hover:text-red-700">
              {text.privacy}
            </Link>
            <Link href="/kontak" className="hover:text-red-700">
              {text.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PublicSiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const isExcluded =
    !pathname ||
    pathname === "/" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api");

  if (isExcluded) {
    return <>{children}</>;
  }

  return (
    <>
      <PublicHeader />
      {children}
      <PublicFooter />
    </>
  );
}