"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getTranslations } from "../../lib/translation";
import { useLanguage } from "../language-provider";
import { useTheme } from "../theme-provider";

type Language = "ht" | "fr" | "en";

type Show = {
  id: string;
  title: string;
  description: string;
  host: string;
  image: string;
  videoUrl: string;
  schedule: string;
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
    title: "Emisyon",
    intro: "Dekouvri pwogram HTIME yo. Konvèsasyon, deba ak istwa ki fòme, enfòme epi enspire.",
    eyebrow: "HTIME ORIGINALS",
    heroLabel: "NAN LINYÈ",
    heroTitle: "Vwa, lide ak istwa ki konekte nou ak Ayiti.",
    heroDescription: "Plonje nan pwogram nou yo. Dekouvri pèsonalite, sijè ak istwa ki merite atansyon ou.",
    search: "Chèche yon emisyon",
    placeholder: "Ekri tit, kategori oswa non animatè a...",
    all: "Tout emisyon",
    latest: "Dènye emisyon yo",
    shows: "emisyon",
    watch: "Gade emisyon an",
    host: "Animatè",
    schedule: "Orè",
    loading: "Ap chaje emisyon yo...",
    error: "Nou pa kapab chaje emisyon yo. Tanpri eseye ankò.",
    retry: "Eseye ankò",
    empty: "Pa gen emisyon ki pibliye pou kounye a.",
    noResults: "Pa gen emisyon ki koresponn ak rechèch sa a.",
    tryAgain: "Eseye yon lòt mo oswa chwazi yon lòt kategori.",
    reset: "Reyajiste rechèch la",
    about: "Plis pase emisyon. Yon misyon.",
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
    featured: "EMISYON AN VEDÈT",
    discover: "Dekouvri pwogram yo",
    noImage: "HTIME",
    watchNow: "GADE KOUNYE A",
  },
  fr: {
    title: "Émissions",
    intro: "Découvrez les programmes HTIME. Conversations, débats et histoires pour former, informer et inspirer.",
    eyebrow: "HTIME ORIGINALS",
    heroLabel: "À LA UNE",
    heroTitle: "Des voix, des idées et des histoires qui nous relient à Haïti.",
    heroDescription: "Plongez dans nos programmes. Découvrez des personnalités, des sujets et des histoires qui méritent votre attention.",
    search: "Rechercher une émission",
    placeholder: "Saisissez un titre, une catégorie ou un animateur...",
    all: "Toutes les émissions",
    latest: "Dernières émissions",
    shows: "émissions",
    watch: "Regarder l'émission",
    host: "Présentateur",
    schedule: "Horaire",
    loading: "Chargement des émissions...",
    error: "Impossible de charger les émissions. Veuillez réessayer.",
    retry: "Réessayer",
    empty: "Aucune émission publiée pour le moment.",
    noResults: "Aucune émission ne correspond à votre recherche.",
    tryAgain: "Essayez un autre mot ou choisissez une autre catégorie.",
    reset: "Réinitialiser la recherche",
    about: "Plus qu'une émission. Une mission.",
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
    featured: "ÉMISSION À LA UNE",
    discover: "Découvrir les programmes",
    noImage: "HTIME",
    watchNow: "REGARDER",
  },
  en: {
    title: "Shows",
    intro: "Discover HTIME programs. Conversations, debates and stories that educate, inform and inspire.",
    eyebrow: "HTIME ORIGINALS",
    heroLabel: "FEATURED",
    heroTitle: "Voices, ideas and stories that connect us to Haiti.",
    heroDescription: "Explore our programs. Discover people, topics and stories that deserve your attention.",
    search: "Search for a show",
    placeholder: "Enter a title, category or host...",
    all: "All shows",
    latest: "Latest shows",
    shows: "shows",
    watch: "Watch the show",
    host: "Host",
    schedule: "Schedule",
    loading: "Loading shows...",
    error: "We couldn't load the shows. Please try again.",
    retry: "Try again",
    empty: "No shows have been published yet.",
    noResults: "No shows match your search.",
    tryAgain: "Try another keyword or choose another category.",
    reset: "Reset search",
    about: "More than a show. A mission.",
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
    featured: "FEATURED SHOW",
    discover: "Discover our programs",
    noImage: "HTIME",
    watchNow: "WATCH NOW",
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

export default function EmissionsPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const pageText = labels[language] || labels.ht;
  const siteText = getTranslations(language);
  const isDark = theme === "dark";

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: siteText[item.key as keyof typeof siteText].toUpperCase(),
  }));

  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState<{ date: string; time: string } | null>(null);

  useEffect(() => {
    const updateClock = () => setDateTime(getHaitiDateTime(language));
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, [language]);

  async function loadShows() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from("shows")
        .select("id,title,description,host,image,video_url,schedule,category,created_at,status")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setShows(
        (data || []).map((show) => ({
          id: show.id,
          title: show.title || "",
          description: show.description || "",
          host: show.host || "",
          image: show.image || "",
          videoUrl: show.video_url || "",
          schedule: show.schedule || "",
          category: show.category || "Emisyon",
          createdAt: show.created_at || "",
        }))
      );
    } catch (loadError) {
      console.error("Erè chajman emisyon yo:", loadError);
      setError(pageText.error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchShows() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();
        const { data, error: queryError } = await supabase
          .from("shows")
          .select("id,title,description,host,image,video_url,schedule,category,created_at,status")
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (queryError) throw queryError;
        if (!active) return;

        setShows(
          (data || []).map((show) => ({
            id: show.id,
            title: show.title || "",
            description: show.description || "",
            host: show.host || "",
            image: show.image || "",
            videoUrl: show.video_url || "",
            schedule: show.schedule || "",
            category: show.category || "Emisyon",
            createdAt: show.created_at || "",
          }))
        );
      } catch (loadError) {
        console.error("Erè chajman emisyon yo:", loadError);
        if (active) setError(pageText.error);
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchShows();
    return () => {
      active = false;
    };
  }, [pageText.error]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(shows.map((show) => show.category).filter(Boolean))
    );
    return ["TOUT", ...unique];
  }, [shows]);

  const filteredShows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return shows.filter((show) => {
      const matchesCategory =
        activeCategory === "TOUT" || show.category === activeCategory;

      const searchableText = [
        show.title,
        show.description,
        show.host,
        show.category,
        show.schedule,
      ].join(" ").toLocaleLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [shows, search, activeCategory]);

  const featuredShow = shows[0] || null;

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
          {featuredShow?.image ? (
            <img
              src={featuredShow.image}
              alt={featuredShow.title}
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
              {pageText.featured}
            </p>

            {featuredShow ? (
              <>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                  {featuredShow.category}
                </p>
                <h3 className="max-w-2xl text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
                  {featuredShow.title}
                </h3>
                {featuredShow.description && (
                  <p className="mt-5 line-clamp-3 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
                    {featuredShow.description}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  {featuredShow.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedShow(featuredShow)}
                      className="inline-flex items-center gap-3 rounded-lg bg-red-600 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-700"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                      {pageText.watchNow}
                    </button>
                  )}
                  {featuredShow.host && (
                    <span className="text-xs font-semibold text-gray-300">
                      {pageText.host}: {featuredShow.host}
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
            <label htmlFor="show-search" className="mb-2 block text-xs font-black uppercase tracking-wider">
              {pageText.search}
            </label>
            <div className={`flex items-center gap-3 rounded-xl border ${border} ${isDark ? "bg-[#191919]" : "bg-white"} px-4 py-1 transition focus-within:border-red-600`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-red-600" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                id="show-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={pageText.placeholder}
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-gray-500"
              />
            </div>
          </div>
          <p className={`pb-2 text-xs font-bold uppercase tracking-wider ${muted}`}>
            {filteredShows.length} {pageText.shows}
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
            {filteredShows.length} {pageText.shows}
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
              onClick={() => void loadShows()}
              className="mt-5 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              {pageText.retry}
            </button>
          </div>
        ) : filteredShows.length === 0 ? (
          <div className={`rounded-xl border ${border} px-5 py-20 text-center`}>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-600/10 text-3xl font-black text-red-600">
              H.
            </div>
            <h3 className="text-xl font-black">
              {shows.length === 0 ? pageText.empty : pageText.noResults}
            </h3>
            <p className={`mt-3 text-sm ${muted}`}>
              {shows.length === 0 ? pageText.aboutText : pageText.tryAgain}
            </p>
            {shows.length > 0 && (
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
            {filteredShows.map((show, index) => (
              <article
                key={show.id}
                className={`group overflow-hidden rounded-xl border ${card} transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                  isDark ? "hover:shadow-black/30" : "hover:shadow-gray-300/60"
                }`}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#171717]">
                  {show.image ? (
                    <img
                      src={show.image}
                      alt={show.title}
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
                    {show.category}
                  </span>

                  {show.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setSelectedShow(show)}
                      aria-label={`${pageText.watch}: ${show.title}`}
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
                    {show.category}
                  </p>
                  <h3 className="mb-3 text-xl font-black leading-snug transition group-hover:text-red-600">
                    {show.title}
                  </h3>

                  {show.description && (
                    <p className={`mb-5 line-clamp-3 text-sm leading-6 ${muted}`}>
                      {show.description}
                    </p>
                  )}

                  <div className={`space-y-2 border-t ${border} pt-4`}>
                    {show.host && (
                      <p className={`text-xs ${muted}`}>
                        {pageText.host}: <span className="font-bold">{show.host}</span>
                      </p>
                    )}
                    {show.schedule && (
                      <p className={`text-xs ${muted}`}>
                        {pageText.schedule}: <span className="font-bold">{show.schedule}</span>
                      </p>
                    )}
                  </div>

                  {show.videoUrl ? (
                    <button
                      type="button"
                      onClick={() => setSelectedShow(show)}
                      className="mt-5 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-red-600 transition hover:gap-3 hover:text-red-700"
                    >
                      {pageText.watch}
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </button>
                  ) : (
                    <p className="mt-5 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      {show.schedule || pageText.title}
                    </p>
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
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>



      {selectedShow && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
          onClick={() => setSelectedShow(null)}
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
                  {selectedShow.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShow(null)}
                aria-label={pageText.closeVideo}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-2xl transition hover:bg-red-600"
              >
                ×
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {getEmbedUrl(selectedShow.videoUrl) ? (
                <iframe
                  src={getEmbedUrl(selectedShow.videoUrl) || ""}
                  title={selectedShow.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video
                  src={selectedShow.videoUrl}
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