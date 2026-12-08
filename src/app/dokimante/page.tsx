"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getTranslations } from "../../lib/translation";
import { useLanguage } from "../language-provider";
import { useTheme } from "../theme-provider";

type Language = "ht" | "fr" | "en";

type Documentary = {
  id: string;
  title: string;
  description: string;
  image: string;
  videoUrl: string;
  director: string;
  duration: string;
  category: string;
  createdAt: string;
};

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

const labels = {
  ht: {
    title: "Dokimantè",
    intro: "Dekouvri dokimantè HTIME yo. Istwa, memwa, kilti ak temwayaj ki ede nou konprann Ayiti pi byen.",
    eyebrow: "HTIME ORIGINALS",
    heroLabel: "DOKIMANTÈ AN VEDÈT",
    heroTitle: "Rakonte istwa nou. Prezève memwa nou.",
    heroDescription: "Plonje nan istwa, temwayaj ak dokiman ki prezève patrimwàn nou pou jenerasyon k ap vini yo.",
    search: "Chèche yon dokimantè",
    placeholder: "Ekri yon tit, kategori oswa non reyalizatè...",
    all: "Tout dokimantè",
    latest: "Dènye dokimantè yo",
    documentaries: "dokimantè",
    watch: "Gade dokimantè a",
    director: "Reyalizatè",
    duration: "Dire",
    loading: "Ap chaje dokimantè yo...",
    error: "Nou pa kapab chaje dokimantè yo. Tanpri eseye ankò.",
    retry: "Eseye ankò",
    empty: "Pa gen dokimantè ki pibliye pou kounye a.",
    noResults: "Pa gen dokimantè ki koresponn ak rechèch sa a.",
    tryAgain: "Eseye yon lòt mo oswa chwazi yon lòt kategori.",
    reset: "Reyajiste rechèch la",
    about: "Plis pase dokimantè. Yon memwa.",
    aboutText: "HTIME se yon espas kote konesans, lide, talan ak istwa Ayiti jwenn plas yo. Nou la pou fòme, enfòme epi enspire.",
    explore: "Dekouvri tout nouvèl yo",
    footer: "Tout dwa rezève.",
    home: "Lòt lyen",
    privacy: "Konfidansyalite",
    terms: "Kondisyon itilizasyon",
    menu: "Louvri meni navigasyon an",
    close: "Fèmen meni navigasyon an",
    slogan: "Fòme, Enfòme epi Enspire",
    mission: "Fòme, Enfòme epi Enspire",
    haiti: "Ayiti",
    closeVideo: "Fèmen videyo a",
    videoUnsupported: "Navigatè ou a pa sipòte videyo sa a.",
    noImage: "HTIME",
    watchNow: "GADE KOUNYE A",
    category: "Kategori",
  },
  fr: {
    title: "Documentaires",
    intro: "Découvrez les documentaires HTIME. Des histoires, des mémoires, des cultures et des témoignages pour mieux comprendre Haïti.",
    eyebrow: "HTIME ORIGINALS",
    heroLabel: "DOCUMENTAIRE À LA UNE",
    heroTitle: "Raconter notre histoire. Préserver notre mémoire.",
    heroDescription: "Plongez dans les histoires, les témoignages et les documents qui préservent notre patrimoine pour les générations futures.",
    search: "Rechercher un documentaire",
    placeholder: "Saisissez un titre, une catégorie ou un réalisateur...",
    all: "Tous les documentaires",
    latest: "Derniers documentaires",
    documentaries: "documentaires",
    watch: "Regarder le documentaire",
    director: "Réalisateur",
    duration: "Durée",
    loading: "Chargement des documentaires...",
    error: "Impossible de charger les documentaires. Veuillez réessayer.",
    retry: "Réessayer",
    empty: "Aucun documentaire publié pour le moment.",
    noResults: "Aucun documentaire ne correspond à votre recherche.",
    tryAgain: "Essayez un autre mot ou choisissez une autre catégorie.",
    reset: "Réinitialiser la recherche",
    about: "Plus qu'un documentaire. Une mémoire.",
    aboutText: "HTIME est un espace où les connaissances, les idées, les talents et les histoires d'Haïti trouvent leur place. Notre mission : former, informer et inspirer.",
    explore: "Découvrir toutes les actualités",
    footer: "Tous droits réservés.",
    home: "Autres liens",
    privacy: "Confidentialité",
    terms: "Conditions d'utilisation",
    menu: "Ouvrir la navigation",
    close: "Fermer la navigation",
    slogan: "Former, Informer et Inspirer",
    mission: "Former, Informer et Inspirer",
    haiti: "Haïti",
    closeVideo: "Fermer la vidéo",
    videoUnsupported: "Votre navigateur ne prend pas en charge cette vidéo.",
    noImage: "HTIME",
    watchNow: "REGARDER",
    category: "Catégorie",
  },
  en: {
    title: "Documentaries",
    intro: "Discover HTIME documentaries. Stories, memories, culture and testimonies that help us understand Haiti better.",
    eyebrow: "HTIME ORIGINALS",
    heroLabel: "FEATURED DOCUMENTARY",
    heroTitle: "Tell our stories. Preserve our memories.",
    heroDescription: "Explore stories, testimonies and documents that preserve our heritage for future generations.",
    search: "Search documentaries",
    placeholder: "Enter a title, category or director...",
    all: "All documentaries",
    latest: "Latest documentaries",
    documentaries: "documentaries",
    watch: "Watch documentary",
    director: "Director",
    duration: "Duration",
    loading: "Loading documentaries...",
    error: "We couldn't load the documentaries. Please try again.",
    retry: "Try again",
    empty: "No documentaries have been published yet.",
    noResults: "No documentaries match your search.",
    tryAgain: "Try another keyword or choose another category.",
    reset: "Reset search",
    about: "More than documentaries. A legacy.",
    aboutText: "HTIME is a space where knowledge, ideas, talent and Haitian stories find their place. Our mission is to educate, inform and inspire.",
    explore: "Discover all the news",
    footer: "All rights reserved.",
    home: "Other links",
    privacy: "Privacy",
    terms: "Terms of use",
    menu: "Open navigation",
    close: "Close navigation",
    slogan: "Educate, Inform and Inspire",
    mission: "Educate, Inform and Inspire",
    haiti: "Haiti",
    closeVideo: "Close video",
    videoUnsupported: "Your browser does not support this video.",
    noImage: "HTIME",
    watchNow: "WATCH NOW",
    category: "Category",
  },
};

function getEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }

    if (host.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (parsed.pathname.startsWith("/embed/")) return url;
      if (parsed.pathname.startsWith("/shorts/")) {
        return `https://www.youtube.com/embed/${parsed.pathname.split("/")[2]}`;
      }
    }

    if (host.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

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

function formatDate(value: string, language: Language) {
  if (!value) return "";
  const locale =
    language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT";

  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Port-au-Prince",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export default function DocumentariesPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const pageText = labels[language] || labels.ht;
  const siteText = getTranslations(language);
  const isDark = theme === "dark";

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: siteText[item.key as keyof typeof siteText].toUpperCase(),
  }));

  const [documentaries, setDocumentaries] = useState<Documentary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [selectedDocumentary, setSelectedDocumentary] =
    useState<Documentary | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState<{ date: string; time: string } | null>(null);

  useEffect(() => {
    const updateClock = () => setDateTime(getHaitiDateTime(language));
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, [language]);

  async function loadDocumentaries() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from("documentaries")
        .select("id,title,description,image,video_url,director,duration,category,created_at,status")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setDocumentaries(
        (data || []).map((item) => ({
          id: item.id,
          title: item.title || "",
          description: item.description || "",
          image: item.image || "",
          videoUrl: item.video_url || "",
          director: item.director || "",
          duration: item.duration || "",
          category: item.category || "Istwa",
          createdAt: item.created_at || "",
        }))
      );
    } catch (loadError) {
      console.error("Erè chajman dokimantè yo:", loadError);
      setError(pageText.error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchDocumentaries() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();
        const { data, error: queryError } = await supabase
          .from("documentaries")
          .select("id,title,description,image,video_url,director,duration,category,created_at,status")
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (queryError) throw queryError;
        if (!active) return;

        setDocumentaries(
          (data || []).map((item) => ({
            id: item.id,
            title: item.title || "",
            description: item.description || "",
            image: item.image || "",
            videoUrl: item.video_url || "",
            director: item.director || "",
            duration: item.duration || "",
            category: item.category || "Istwa",
            createdAt: item.created_at || "",
          }))
        );
      } catch (loadError) {
        console.error("Erè chajman dokimantè yo:", loadError);
        if (active) setError(pageText.error);
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchDocumentaries();

    return () => {
      active = false;
    };
  }, [pageText.error]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(documentaries.map((item) => item.category).filter(Boolean))
    );
    return ["TOUT", ...unique];
  }, [documentaries]);

  const filteredDocumentaries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return documentaries.filter((item) => {
      const matchesCategory =
        activeCategory === "TOUT" || item.category === activeCategory;

      const searchableText = [
        item.title,
        item.description,
        item.director,
        item.duration,
        item.category,
      ]
        .join(" ")
        .toLocaleLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [documentaries, search, activeCategory]);

  const featuredDocumentary = documentaries[0] || null;

  const bg = isDark ? "bg-[#101010] text-white" : "bg-[#f7f7f7] text-gray-950";
  const muted = isDark ? "text-gray-400" : "text-gray-600";
  const border = isDark ? "border-white/10" : "border-gray-200";
  const card = isDark
    ? "border-white/10 bg-[#191919]"
    : "border-gray-200 bg-white";

  return (
    <main className={`min-h-screen ${bg}`}>




      <section className="mx-auto max-w-7xl px-5 pb-5 pt-10 md:pt-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-red-600">
              <span className="h-1 w-7 bg-red-600" />
              {pageText.eyebrow}
            </p>
            <h2 className="text-4xl font-black tracking-tight md:text-6xl">
              {pageText.title}<span className="text-red-600">.</span>
            </h2>
            <p className={`mt-3 max-w-2xl text-sm leading-7 md:text-base ${muted}`}>
              {pageText.intro}
            </p>
          </div>
          <div className="hidden items-center gap-2 border-b-2 border-red-600 pb-2 text-xs font-black uppercase tracking-widest md:flex">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            HTIME MEDIA
          </div>
        </div>

        <div className="relative isolate mb-14 min-h-[440px] overflow-hidden rounded-2xl bg-[#111] text-white md:min-h-[510px]">
          {featuredDocumentary?.image ? (
            <img
              src={featuredDocumentary.image}
              alt={featuredDocumentary.title}
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_75%_35%,#5a1515,transparent_35%),linear-gradient(120deg,#171717,#080808)]" />
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/80 to-black/15" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-transparent to-black/10" />

          <div className="flex min-h-[440px] flex-col justify-end p-7 md:min-h-[510px] md:max-w-3xl md:p-14">
            <p className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-red-500/50 bg-red-600/15 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-red-300">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              {pageText.heroLabel}
            </p>

            {featuredDocumentary ? (
              <>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                  {featuredDocumentary.category}
                </p>
                <h3 className="max-w-2xl text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
                  {featuredDocumentary.title}
                </h3>
                {featuredDocumentary.description && (
                  <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
                    {featuredDocumentary.description}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  {featuredDocumentary.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedDocumentary(featuredDocumentary)}
                      className="inline-flex items-center gap-3 rounded-lg bg-red-600 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      {pageText.watchNow}
                    </button>
                  )}
                  {featuredDocumentary.director && (
                    <span className="text-xs font-semibold text-gray-300">
                      {pageText.director}: {featuredDocumentary.director}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <>
                <h3 className="max-w-2xl text-4xl font-black leading-tight md:text-6xl">
                  {pageText.heroTitle}
                </h3>
                <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
                  {pageText.heroDescription}
                </p>
              </>
            )}
          </div>

          <div className="absolute right-7 top-7 hidden select-none text-8xl font-black tracking-tighter text-white/10 md:block">
            H.
          </div>
        </div>

        <div className="mb-10 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <label htmlFor="documentary-search" className="mb-2 block text-xs font-black uppercase tracking-wider">
              {pageText.search}
            </label>
            <div className={`flex items-center gap-3 rounded-xl border ${border} ${isDark ? "bg-[#191919]" : "bg-white"} px-4 py-1 transition focus-within:border-red-600`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-red-600" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                id="documentary-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={pageText.placeholder}
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-500"
              />
            </div>
          </div>
          <p className={`pb-2 text-xs font-bold uppercase tracking-wider ${muted}`}>
            {filteredDocumentaries.length} {pageText.documentaries}
          </p>
        </div>

        <div className="mb-12 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-5 py-2.5 text-[11px] font-black uppercase tracking-wider transition ${
                  active
                    ? "bg-red-600 text-white shadow-md shadow-red-600/20"
                    : `border ${border} ${muted} hover:border-red-600 hover:text-red-600`
                }`}
              >
                {category === "TOUT" ? pageText.all : category}
              </button>
            );
          })}
        </div>

        <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b-2 border-red-600 pb-4">
          <div>
            <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-red-600">
              HTIME
            </p>
            <h2 className="text-2xl font-black tracking-tight md:text-3xl">
              {pageText.latest}
            </h2>
          </div>
          <span className={`text-xs font-bold ${muted}`}>
            {filteredDocumentaries.length} {pageText.documentaries}
          </span>
        </div>

        {loading ? (
          <div className={`rounded-xl border ${border} py-24 text-center ${muted}`}>
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
            {pageText.loading}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-300 px-5 py-16 text-center">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadDocumentaries()}
              className="mt-5 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              {pageText.retry}
            </button>
          </div>
        ) : filteredDocumentaries.length === 0 ? (
          <div className={`rounded-xl border ${border} px-5 py-20 text-center`}>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-600/10 text-3xl font-black text-red-600">
              H.
            </div>
            <h3 className="text-xl font-black">
              {documentaries.length === 0 ? pageText.empty : pageText.noResults}
            </h3>
            <p className={`mt-3 text-sm ${muted}`}>
              {documentaries.length === 0 ? pageText.aboutText : pageText.tryAgain}
            </p>
            {documentaries.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("TOUT");
                }}
                className="mt-5 text-sm font-bold text-red-600 hover:underline"
              >
                {pageText.reset}
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocumentaries.map((item, index) => (
              <article
                key={item.id}
                className={`group overflow-hidden rounded-xl border ${card} transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                  isDark ? "hover:shadow-black/30" : "hover:shadow-gray-300/60"
                }`}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#171717]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      loading={index > 2 ? "lazy" : "eager"}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_center,#4a1717,#111)]">
                      <span className="text-6xl font-black tracking-tighter text-red-600/80">
                        H.
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />

                  <span className="absolute left-4 top-4 rounded bg-red-600 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-white">
                    {item.category}
                  </span>

                  {item.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedDocumentary(item)}
                      aria-label={`${pageText.watch}: ${item.title}`}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/70 bg-red-600 text-white shadow-xl transition duration-300 group-hover:scale-110 group-hover:bg-red-700">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </button>
                  )}

                  <span className="absolute bottom-4 right-4 text-[10px] font-black tracking-[0.2em] text-white/70">
                    HTIME
                  </span>
                </div>

                <div className="p-5 md:p-6">
                  <p className="mb-3 text-[10px] font-black uppercase tracking-[0.18em] text-red-600">
                    {item.category}
                  </p>
                  <h3 className="mb-3 text-xl font-black leading-snug transition group-hover:text-red-600">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className={`mb-5 line-clamp-3 text-sm leading-6 ${muted}`}>
                      {item.description}
                    </p>
                  )}

                  <div className={`space-y-2 border-t ${border} pt-4`}>
                    {item.director && (
                      <p className={`text-xs ${muted}`}>
                        {pageText.director}: <span className="font-bold">{item.director}</span>
                      </p>
                    )}
                    {item.duration && (
                      <p className={`text-xs ${muted}`}>
                        {pageText.duration}: <span className="font-bold">{item.duration}</span>
                      </p>
                    )}
                    {item.createdAt && (
                      <p className={`text-xs ${muted}`}>
                        {formatDate(item.createdAt, language)}
                      </p>
                    )}
                  </div>

                  {item.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedDocumentary(item)}
                      className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-red-600 transition hover:text-red-700"
                    >
                      {pageText.watch}
                      <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 pt-10">
        <div className="relative overflow-hidden rounded-2xl bg-[#101010] px-7 py-12 text-white md:px-14 md:py-16">
          <div className="absolute -right-10 -top-16 select-none text-[220px] font-black leading-none text-white/[0.035]">
            H.
          </div>
          <div className="relative max-w-2xl">
            <p className="mb-4 text-[10px] font-black uppercase tracking-[0.25em] text-red-500">
              HTIME | KONEKTE AK AYITI
            </p>
            <h2 className="text-3xl font-black leading-tight md:text-5xl">
              {pageText.about}
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300">
              {pageText.aboutText}
            </p>
            <Link
              href="/tout-nouvel"
              className="mt-8 inline-flex items-center gap-3 rounded-lg bg-red-600 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-700"
            >
              {pageText.explore}
            </Link>
          </div>
        </div>
      </section>



      {selectedDocumentary && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDocumentary(null)}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 bg-[#151515] px-5 py-4 text-white">
              <div className="min-w-0">
                <p className="mb-1 text-[9px] font-black uppercase tracking-[0.2em] text-red-500">
                  HTIME
                </p>
                <h2 className="line-clamp-2 text-sm font-bold md:text-base">
                  {selectedDocumentary.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocumentary(null)}
                aria-label={pageText.closeVideo}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-2xl transition hover:bg-red-600"
              >
                ×
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {getEmbedUrl(selectedDocumentary.videoUrl) ? (
                <iframe
                  src={getEmbedUrl(selectedDocumentary.videoUrl) || ""}
                  title={selectedDocumentary.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video
                  src={selectedDocumentary.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full"
                >
                  {pageText.videoUnsupported}
                </video>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}