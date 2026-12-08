"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../language-provider";
import { getTranslations } from "../../lib/translation";
import { useTheme } from "../theme-provider";

type Language = "ht" | "fr" | "en";

type SportsEvent = {
  id: string;
  title: string;
  competition: string | null;
  description: string | null;
  image: string | null;
  video_url: string | null;
  category: string | null;
  event_date: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
};

const categoryLabels: Record<string, Record<Language, string>> = {
  "Foutbòl": {
    ht: "Foutbòl",
    fr: "Football",
    en: "Football",
  },
  "Seleksyon Nasyonal": {
    ht: "Seleksyon Nasyonal",
    fr: "Sélection nationale",
    en: "National Team",
  },
  "Espò Fanm": {
    ht: "Espò Fanm",
    fr: "Sport féminin",
    en: "Women's Sports",
  },
  "Baskètbòl": {
    ht: "Baskètbòl",
    fr: "Basket-ball",
    en: "Basketball",
  },
  "Atletis": {
    ht: "Atletis",
    fr: "Athlétisme",
    en: "Athletics",
  },
  "Konpetisyon": {
    ht: "Konpetisyon",
    fr: "Compétitions",
    en: "Competitions",
  },
  "Lòt Espò": {
    ht: "Lòt Espò",
    fr: "Autres sports",
    en: "Other Sports",
  },
};

const content = {
  ht: {
    eyebrow: "HTIME ESPÒ",
    title: "Espò se pasyon, disiplin ak fyète",
    description:
      "Swiv dènye nouvèl, konpetisyon ak pèfòmans atlèt ayisyen yo. Dekouvri sa k ap pase nan mond espò a.",
    search: "Chèche yon nouvèl espòtif...",
    all: "Tout",
    latest: "DÈNYE NOUVÈL ESPÒ",
    featured: "AN VEDET",
    read: "Li plis",
    competition: "Konpetisyon",
    date: "Dat",
    watch: "Gade videyo",
    loading: "N ap chèche dènye nouvèl espò yo...",
    error: "Nou pa kapab chaje nouvèl espò yo kounye a.",
    empty: "Pa gen nouvèl espò ki disponib pou moman an.",
    noResults: "Pa gen rezilta ki koresponn ak rechèch ou a.",
    footer: "Fòme, Enfòme epi Enspire",
    rights: "Tout dwa rezève.",
    contact: "Kontak",
    privacy: "Konfidansyalite",
    terms: "Kondisyon itilizasyon",
  },
  fr: {
    eyebrow: "HTIME SPORT",
    title: "Le sport, une passion, une discipline et une fierté",
    description:
      "Suivez les dernières actualités, compétitions et performances des athlètes haïtiens. Découvrez ce qui se passe dans le monde du sport.",
    search: "Rechercher une actualité sportive...",
    all: "Tout",
    latest: "DERNIÈRES ACTUALITÉS SPORTIVES",
    featured: "À LA UNE",
    read: "Lire la suite",
    competition: "Compétition",
    date: "Date",
    watch: "Voir la vidéo",
    loading: "Recherche des dernières actualités sportives...",
    error: "Impossible de charger les actualités sportives pour le moment.",
    empty: "Aucune actualité sportive disponible pour le moment.",
    noResults: "Aucun résultat ne correspond à votre recherche.",
    footer: "Former, Informer et Inspirer",
    rights: "Tous droits réservés.",
    contact: "Contact",
    privacy: "Confidentialité",
    terms: "Conditions d'utilisation",
  },
  en: {
    eyebrow: "HTIME SPORTS",
    title: "Sports: passion, discipline and pride",
    description:
      "Follow the latest news, competitions and performances of Haitian athletes. Discover what's happening in the world of sports.",
    search: "Search sports news...",
    all: "All",
    latest: "LATEST SPORTS NEWS",
    featured: "FEATURED",
    read: "Read more",
    competition: "Competition",
    date: "Date",
    watch: "Watch video",
    loading: "Searching for the latest sports news...",
    error: "We cannot load sports news right now.",
    empty: "No sports news is currently available.",
    noResults: "No results match your search.",
    footer: "Educate, Inform and Inspire",
    rights: "All rights reserved.",
    contact: "Contact",
    privacy: "Privacy",
    terms: "Terms of use",
  },
};

function formatDate(value: string | null, language: Language) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const locale =
    language === "fr"
      ? "fr-FR"
      : language === "en"
        ? "en-US"
        : "ht-HT";

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function SportsPage() {
  const supabase = createClient();
  const { language } = useLanguage();
  const { theme } = useTheme();

  const currentLanguage = (language || "ht") as Language;
  const t = content[currentLanguage];
  const translations = getTranslations(currentLanguage);

  const [events, setEvents] = useState<SportsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tout");
  const [dateTime, setDateTime] = useState("");
  const [currentYear, setCurrentYear] = useState("");

  useEffect(() => {
    setDateTime(
      new Intl.DateTimeFormat(
        currentLanguage === "fr"
          ? "fr-FR"
          : currentLanguage === "en"
            ? "en-US"
            : "ht-HT",
        {
          dateStyle: "full",
          timeStyle: "short",
          timeZone: "America/Port-au-Prince",
        }
      ).format(new Date())
    );

    setCurrentYear(String(new Date().getFullYear()));
  }, [currentLanguage]);

  useEffect(() => {
    let active = true;

    async function loadSports() {
      setLoading(true);
      setError(false);

      const { data, error: queryError } = await supabase
        .from("sports")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (!active) return;

      if (queryError) {
        console.error("Erreur chargement sports:", queryError);
        setError(true);
        setEvents([]);
      } else {
        setEvents((data || []) as SportsEvent[]);
      }

      setLoading(false);
    }

    loadSports();

    return () => {
      active = false;
    };
  }, [supabase]);

  const categories = useMemo(() => {
    const values = Array.from(
      new Set(
        events
          .map((event) => event.category)
          .filter((category): category is string => Boolean(category))
      )
    );

    return ["Tout", ...values];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === "Tout" ||
        event.category === selectedCategory;

      const searchableText = [
        event.title,
        event.competition,
        event.description,
        event.category,
        event.event_date,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [events, search, selectedCategory]);

  const featuredEvent = filteredEvents[0];
  const remainingEvents = filteredEvents.slice(1);

  const navItems = [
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

  const [menuOpen, setMenuOpen] = useState(false);

  const isDark = theme === "dark";

  const pageBg = isDark ? "bg-[#101010] text-white" : "bg-[#f8f8f8] text-[#171717]";
  const cardBg = isDark ? "bg-[#1b1b1b]" : "bg-white";
  const mutedText = isDark ? "text-gray-400" : "text-gray-600";
  const borderColor = isDark ? "border-white/10" : "border-black/10";

  return (
    <main className={`min-h-screen ${pageBg}`}>




      <section className="relative overflow-hidden bg-[#171717]">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=2000&q=85"
            alt="Estad espòtif"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            <span className="mb-5 inline-flex border-l-4 border-[#b5121b] pl-3 text-xs font-black tracking-[0.25em] text-white">
              {t.eyebrow}
            </span>
            <h1 className="mb-6 text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              {t.title}
            </h1>
            <p className="max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">
              {t.description}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className={`flex flex-col gap-5 rounded-xl border ${borderColor} ${cardBg} p-5 md:flex-row md:items-center md:justify-between`}>
          <div>
            <span className="text-xs font-black tracking-[0.2em] text-[#b5121b]">
              {t.latest}
            </span>
            <h2 className="mt-2 text-2xl font-black">
              {currentLanguage === "fr"
                ? "L'actualité du sport"
                : currentLanguage === "en"
                  ? "Sports coverage"
                  : "Aktyalite espòtif"}
            </h2>
          </div>

          <div className="w-full md:max-w-md">
            <div className={`flex items-center gap-3 rounded-lg border ${borderColor} px-4 py-3`}>
              <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${mutedText}`} fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.search}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                selectedCategory === category
                  ? "bg-[#b5121b] text-white"
                  : `${cardBg} border ${borderColor} ${mutedText} hover:border-[#b5121b] hover:text-[#b5121b]`
              }`}
            >
              {category === "Tout"
                ? t.all
                : categoryLabels[category]?.[currentLanguage] || category}
            </button>
          ))}
        </div>

        {loading && (
          <div className={`mt-10 rounded-xl border ${borderColor} ${cardBg} p-12 text-center`}>
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-[#b5121b]/20 border-t-[#b5121b]" />
            <p className={mutedText}>{t.loading}</p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-xl border border-red-500/30 bg-red-500/5 p-10 text-center">
            <p className="font-semibold text-red-500">{t.error}</p>
          </div>
        )}

        {!loading && !error && filteredEvents.length === 0 && (
          <div className={`mt-10 rounded-xl border ${borderColor} ${cardBg} p-12 text-center`}>
            <p className={`text-lg font-semibold ${mutedText}`}>
              {events.length === 0 ? t.empty : t.noResults}
            </p>
          </div>
        )}

        {!loading && !error && featuredEvent && (
          <>
            <div className="mb-6 mt-12 flex items-center gap-3">
              <span className="h-7 w-1 rounded-full bg-[#b5121b]" />
              <h2 className="text-xl font-black tracking-wide">
                {t.featured}
              </h2>
            </div>

            <article className={`grid overflow-hidden rounded-xl border ${borderColor} ${cardBg} lg:grid-cols-2`}>
              <div className="relative min-h-[280px] bg-neutral-900">
                {featuredEvent.image ? (
                  <img
                    src={featuredEvent.image}
                    alt={featuredEvent.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#3b1013] to-[#111]">
                    <span className="text-7xl font-black text-white/20">H</span>
                  </div>
                )}
                <span className="absolute left-5 top-5 rounded bg-[#b5121b] px-4 py-2 text-xs font-black text-white">
                  {featuredEvent.category
                    ? categoryLabels[featuredEvent.category]?.[currentLanguage] || featuredEvent.category
                    : t.featured}
                </span>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-9">
                <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#b5121b]">
                  {featuredEvent.competition && (
                    <span>{featuredEvent.competition}</span>
                  )}
                  {featuredEvent.event_date && (
                    <span className={mutedText}>
                      {formatDate(featuredEvent.event_date, currentLanguage)}
                    </span>
                  )}
                </div>

                <h3 className="mb-4 text-2xl font-black leading-tight sm:text-3xl">
                  {featuredEvent.title}
                </h3>

                {featuredEvent.description && (
                  <p className={`mb-6 line-clamp-4 text-sm leading-7 ${mutedText}`}>
                    {featuredEvent.description}
                  </p>
                )}

                {featuredEvent.video_url && (
                  <a
                    href={featuredEvent.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-[#b5121b] hover:underline"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m9 6 10 6-10 6z" />
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                    {t.watch}
                  </a>
                )}

                <span className={`text-xs ${mutedText}`}>
                  {t.date}: {formatDate(featuredEvent.event_date || featuredEvent.created_at, currentLanguage)}
                </span>
              </div>
            </article>

            {remainingEvents.length > 0 && (
              <>
                <div className="mb-6 mt-14 flex items-center gap-3">
                  <span className="h-7 w-1 rounded-full bg-[#b5121b]" />
                  <h2 className="text-xl font-black tracking-wide">
                    {t.latest}
                  </h2>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingEvents.map((event) => (
                    <article
                      key={event.id}
                      className={`group overflow-hidden rounded-xl border ${borderColor} ${cardBg} transition hover:-translate-y-1 hover:shadow-xl`}
                    >
                      <div className="relative h-52 overflow-hidden bg-neutral-900">
                        {event.image ? (
                          <img
                            src={event.image}
                            alt={event.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#3b1013] to-[#111]">
                            <span className="text-6xl font-black text-white/20">H</span>
                          </div>
                        )}

                        {event.category && (
                          <span className="absolute bottom-3 left-3 rounded bg-[#b5121b] px-3 py-1.5 text-[10px] font-black text-white">
                            {categoryLabels[event.category]?.[currentLanguage] || event.category}
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        {event.competition && (
                          <p className="mb-2 text-xs font-bold text-[#b5121b]">
                            {event.competition}
                          </p>
                        )}

                        <h3 className="mb-3 text-lg font-black leading-snug">
                          {event.title}
                        </h3>

                        {event.description && (
                          <p className={`mb-4 line-clamp-3 text-sm leading-6 ${mutedText}`}>
                            {event.description}
                          </p>
                        )}

                        <div className={`border-t ${borderColor} pt-4`}>
                          <p className={`text-xs ${mutedText}`}>
                            {formatDate(event.event_date || event.created_at, currentLanguage)}
                          </p>

                          {event.video_url && (
                            <a
                              href={event.video_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#b5121b] hover:underline"
                            >
                              {t.watch}
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>


    </main>
  );
}