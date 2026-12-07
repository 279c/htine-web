"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "./language-provider";
import { getTranslations } from "../lib/translation";
import { useTheme } from "./theme-provider";

type Language = "ht" | "fr" | "en";

type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  author: string | null;
  created_at: string;
  title_fr: string | null;
  description_fr: string | null;
  title_en: string | null;
  description_en: string | null;
};

const categories = [
  {
    id: "kilti",
    name: "Kilti",
    description: "Mizik, atizay, tradisyon ak patrimwàn.",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900",
    href: "/kilti",
  },
  {
    id: "espo",
    name: "Espò",
    description: "Nouvèl espòtif ak pèfòmans atlèt nou yo.",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900",
    href: "/espo",
  },
  {
    id: "edikasyon",
    name: "Edikasyon",
    description: "Konesans, fòmasyon ak opòtinite.",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900",
    href: "/edikasyon",
  },
  {
    id: "touris",
    name: "Touris",
    description: "Dekouvri bèl kote ak richès Ayiti.",
    image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=900",
    href: "/touris",
  },
];

const videos = [
  {
    id: "entervyou",
    title: "Gwo rankont ak pèsonalite ayisyen",
    type: "ENTÈVYOU",
    image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900",
    href: "/entervyou",
  },
  {
    id: "dokimante",
    title: "Dekouvèt ak istwa peyi nou",
    type: "DOKIMANTÈ",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
    href: "/dokimante",
  },
  {
    id: "repotaj",
    title: "Repòtaj espesyal HTIME",
    type: "REPÒTAJ",
    image: "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=900",
    href: "/videyo",
  },
];

const documentaries = [
  {
    id: "istwa-ayiti",
    title: "Ayiti: istwa, memwa ak idantite",
    description: "Yon vwayaj nan istwa, kilti ak patrimwàn peyi nou.",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900",
  },
  {
    id: "riches-natirel",
    title: "Dekouvri richès natirèl Ayiti",
    description: "Dekouvri peyizaj, lanati ak bèl kote peyi nou genyen.",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",
  },
  {
    id: "kilti-tradisyon",
    title: "Kilti ak tradisyon ayisyen",
    description: "Yon dekouvèt sou tradisyon ak richès kiltirèl nou.",
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900",
  },
];

const navigation = [
  { key: "news", name: "AKTYALITE", href: "/tout-nouvel" },
  { key: "interviews", name: "ENTÈVYOU", href: "/entervyou" },
  { key: "videos", name: "VIDEYO", href: "/videyo" },
  { key: "shows", name: "EMISYON", href: "/emisyon" },
  { key: "documentaries", name: "DOKIMANTÈ", href: "/dokimante" },
  { key: "culture", name: "KILTI", href: "/kilti" },
  { key: "sports", name: "ESPÒ", href: "/espo" },
  { key: "education", name: "EDIKASYON", href: "/edikasyon" },
  { key: "tourism", name: "TOURIS", href: "/touris" },
  { key: "sources", name: "SOUS-HTIME", href: "/sous-htime" },
  { key: "contact", name: "KONTAK", href: "/kontak" },
];

function getNewsTitle(article: NewsArticle, language: Language) {
  if (language === "fr") return article.title_fr || article.title;
  if (language === "en") return article.title_en || article.title;
  return article.title;
}

function getNewsDescription(article: NewsArticle, language: Language) {
  if (language === "fr") {
    return article.description_fr || article.description || "";
  }

  if (language === "en") {
    return article.description_en || article.description || "";
  }

  return article.description || "";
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

function SectionTitle({
  title,
  subtitle,
  light = false,
}: {
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-7 border-l-4 border-red-700 pl-4">
      <h2 className={`text-2xl font-black tracking-tight ${light ? "text-white" : "text-neutral-900"}`}>
        {title}
      </h2>

      {subtitle && (
        <p className={`mt-1 text-sm ${light ? "text-neutral-400" : "text-neutral-500"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

function UniformNewsCard({ article }: { article: NewsArticle }) {
  const { language } = useLanguage();
  const t = getTranslations(language);

  const articleTitle = getNewsTitle(article, language);
  const articleDescription = getNewsDescription(article, language);

  const readMore =
    language === "fr" ? "LIRE LA SUITE" :
    language === "en" ? "READ MORE" : "LI PLIS";

  const by =
    language === "fr" ? "Par" :
    language === "en" ? "By" : "Pa";

  const defaultDescription =
    language === "fr"
      ? "Découvrez plus d'informations sur ce sujet sur HTIME."
      : language === "en"
        ? "Discover more information about this topic on HTIME."
        : "Dekouvri plis enfòmasyon sou sijè sa a sou HTIME.";

  return (
    <article className="flex h-[500px] min-w-0 flex-col overflow-hidden border border-neutral-200 bg-white">
      <Link href={`/atik/${article.slug}`} className="block h-48 shrink-0 overflow-hidden bg-neutral-100">
        {article.image_url ? (
          <img
            src={article.image_url}
            alt={articleTitle}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-neutral-200 text-sm text-neutral-500">
            HTIME — {t.news.toUpperCase()}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="shrink-0 text-xs font-black tracking-wider text-red-700">
          {article.category || t.news.toUpperCase()}
        </p>

        <h3 className="mt-2 h-14 shrink-0 overflow-hidden text-lg font-bold leading-7">
          <Link href={`/atik/${article.slug}`} className="line-clamp-2 transition hover:text-red-700">
            {articleTitle}
          </Link>
        </h3>

        <p className="mt-2 h-[72px] shrink-0 overflow-hidden text-sm leading-6 text-neutral-600 line-clamp-3">
          {articleDescription || defaultDescription}
        </p>

        <div className="mt-auto">
          <p className="mb-3 truncate border-t border-neutral-100 pt-3 text-xs text-neutral-500">
            {by}{" "}
            <span className="font-bold text-neutral-800">
              {article.author || "HTIME"}
            </span>
          </p>

          <Link
            href={`/atik/${article.slug}`}
            className="flex w-full items-center justify-center gap-2 bg-red-700 px-4 py-3 text-xs font-black tracking-wider text-white transition hover:bg-red-800"
          >
            {readMore}
            <span className="text-base">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = getTranslations(language);

  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState<{ date: string; time: string } | null>(null);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: t[item.key as keyof typeof t].toUpperCase(),
  }));

  useEffect(() => {
    let cancelled = false;

    async function loadPublishedNews() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("articles")
          .select(
            "id, title, slug, description, image_url, category, author, created_at, title_fr, description_fr, title_en, description_en"
          )
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(10);

        if (error) {
          console.error("Erè chajman nouvèl HTIME:", error);
          return;
        }

        if (!cancelled) {
          setNewsArticles((data || []) as NewsArticle[]);
        }
      } catch (error) {
        console.error("Pwoblèm koneksyon ak Supabase:", error);
      } finally {
        if (!cancelled) setNewsLoading(false);
      }
    }

    void loadPublishedNews();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const updateClock = () => setDateTime(getHaitiDateTime(language));
    updateClock();

    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, [language]);

  function handleNavigation(targetId: string) {
    setMenuOpen(false);

    window.setTimeout(() => {
      const section = document.getElementById(targetId);

      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  }

  const featuredArticle = newsArticles[0];
  const otherArticles = newsArticles.slice(1);

  const featuredTitle = featuredArticle
    ? getNewsTitle(featuredArticle, language)
    : "";

  const featuredDescription = featuredArticle
    ? getNewsDescription(featuredArticle, language)
    : "";

  const text = {
    ht: {
      flash: "FLASH ENFO",
      flashDescription: "Rete konekte ak HTIME pou dènye enfòmasyon sou Ayiti ak sou mond lan.",
      headline: "GWO TIT JOUNEN AN",
      headlineSubtitle: "Enfòmasyon ki enpòtan pou ou",
      loadingNews: "Ap chaje dènye nouvèl yo...",
      welcome: "Byenveni sou HTIME",
      welcomeDescription: "Nouvo nouvèl ak atik yo ap parèt isit la lè ekip HTIME la pibliye yo.",
      fullArticle: "LI ATIK KONPLÈ A",
      latestNews: "DÈNYE AKTYALITE",
      latestNewsSubtitle: "Rete konekte ak sa k ap pase",
      loading: "Ap chaje nouvèl yo...",
      noNews: "Pa gen atik ki pibliye pou kounye a.",
      allNews: "TOUT NOUVÈL YO",
      videos: "HTIME VIDEYO",
      videosSubtitle: "Gade, dekouvri epi aprann",
      watch: "GADE",
      allVideos: "TOUT VIDEYO YO",
      latestInterviews: "DÈNYE ENTÈVYOU",
      interviewsSubtitle: "Pawòl, eksperyans ak refleksyon pèsonalite nou yo",
      specialInterview: "ENTÈVYOU ESPESYAL",
      appointment: "RANDEVOU AK HTIME",
      interviewDescription: "HTIME bay lapawòl ak moun k ap fè diferans nan sosyete a. Atravè entèvyou nou yo, dekouvri lide, eksperyans, temwayaj ak pwojè ki kapab fòme, enfòme epi enspire.",
      watchInterviews: "GADE ENTÈVYOU YO",
      documentaries: "DÈNYE DOKIMANTÈ",
      documentariesSubtitle: "Istwa, dekouvèt ak patrimwàn pou tout jenerasyon",
      featuredDocumentary: "DOKIMANTÈ AN VEDET",
      production: "PWODIKSYON HTIME",
      watchDocumentary: "GADE DOKIMANTÈ A",
      documentaryHTIME: "DOKIMANTÈ HTIME",
      discoverMore: "DEKOUVRI PLIS",
      allDocumentaries: "TOUT DOKIMANTÈ YO",
      discoverHaiti: "DEKOUVRI PLIS SOU AYITI",
      discoverSubtitle: "Kilti, espò, edikasyon ak touris",
      welcomeHTIME: "BYENVINI SOUS-HTIME",
      presentation: "HTIME se yon platfòm medya dijital ki la pou fòme, enfòme epi enspire. Nou konekte Ayiti ak dyaspora a atravè nouvèl, entèvyou, repòtaj, kilti, edikasyon, espò ak touris.",
      footerSections: "SEKSYON NOU YO",
      footerLanguage: "LANG",
      haiti: "AYITI",
    },
    fr: {
      flash: "INFO FLASH",
      flashDescription: "Restez connecté à HTIME pour les dernières informations sur Haïti et le monde.",
      headline: "À LA UNE DU JOUR",
      headlineSubtitle: "Les informations importantes pour vous",
      loadingNews: "Chargement des dernières actualités...",
      welcome: "Bienvenue sur HTIME",
      welcomeDescription: "Les nouvelles et les articles apparaîtront ici lorsque l'équipe HTIME les publiera.",
      fullArticle: "LIRE L'ARTICLE COMPLET",
      latestNews: "DERNIÈRES ACTUALITÉS",
      latestNewsSubtitle: "Restez connecté à l'actualité",
      loading: "Chargement des actualités...",
      noNews: "Aucun article publié pour le moment.",
      allNews: "TOUTES LES ACTUALITÉS",
      videos: "HTIME VIDÉOS",
      videosSubtitle: "Regardez, découvrez et apprenez",
      watch: "REGARDER",
      allVideos: "TOUTES LES VIDÉOS",
      latestInterviews: "DERNIÈRES INTERVIEWS",
      interviewsSubtitle: "Paroles, expériences et réflexions de nos personnalités",
      specialInterview: "INTERVIEW SPÉCIALE",
      appointment: "RENDEZ-VOUS AVEC HTIME",
      interviewDescription: "HTIME donne la parole aux personnes qui font la différence dans la société. À travers nos interviews, découvrez des idées, des expériences, des témoignages et des projets qui peuvent former, informer et inspirer.",
      watchInterviews: "REGARDER LES INTERVIEWS",
      documentaries: "DERNIERS DOCUMENTAIRES",
      documentariesSubtitle: "Histoire, découvertes et patrimoine pour toutes les générations",
      featuredDocumentary: "DOCUMENTAIRE À LA UNE",
      production: "PRODUCTION HTIME",
      watchDocumentary: "REGARDER LE DOCUMENTAIRE",
      documentaryHTIME: "DOCUMENTAIRE HTIME",
      discoverMore: "DÉCOUVRIR",
      allDocumentaries: "TOUS LES DOCUMENTAIRES",
      discoverHaiti: "DÉCOUVRIR HAÏTI",
      discoverSubtitle: "Culture, sports, éducation et tourisme",
      welcomeHTIME: "BIENVENUE SUR HTIME",
      presentation: "HTIME est une plateforme médiatique numérique qui vise à former, informer et inspirer. Nous connectons Haïti et sa diaspora à travers l'actualité, les interviews, les reportages, la culture, l'éducation, le sport et le tourisme.",
      footerSections: "NOS RUBRIQUES",
      footerLanguage: "LANGUES",
      haiti: "HAÏTI",
    },
    en: {
      flash: "BREAKING",
      flashDescription: "Stay connected with HTIME for the latest information about Haiti and the world.",
      headline: "TODAY'S HEADLINES",
      headlineSubtitle: "Important information for you",
      loadingNews: "Loading the latest news...",
      welcome: "Welcome to HTIME",
      welcomeDescription: "New stories and articles will appear here when the HTIME team publishes them.",
      fullArticle: "READ FULL ARTICLE",
      latestNews: "LATEST NEWS",
      latestNewsSubtitle: "Stay connected with what's happening",
      loading: "Loading news...",
      noNews: "No articles have been published yet.",
      allNews: "ALL NEWS",
      videos: "HTIME VIDEOS",
      videosSubtitle: "Watch, discover and learn",
      watch: "WATCH",
      allVideos: "ALL VIDEOS",
      latestInterviews: "LATEST INTERVIEWS",
      interviewsSubtitle: "Voices, experiences and reflections from our guests",
      specialInterview: "SPECIAL INTERVIEW",
      appointment: "MEET HTIME",
      interviewDescription: "HTIME gives a voice to people making a difference in society. Through our interviews, discover ideas, experiences, testimonies and projects that can educate, inform and inspire.",
      watchInterviews: "WATCH INTERVIEWS",
      documentaries: "LATEST DOCUMENTARIES",
      documentariesSubtitle: "History, discoveries and heritage for every generation",
      featuredDocumentary: "FEATURED DOCUMENTARY",
      production: "HTIME PRODUCTION",
      watchDocumentary: "WATCH DOCUMENTARY",
      documentaryHTIME: "HTIME DOCUMENTARY",
      discoverMore: "DISCOVER MORE",
      allDocumentaries: "ALL DOCUMENTARIES",
      discoverHaiti: "DISCOVER MORE ABOUT HAITI",
      discoverSubtitle: "Culture, sports, education and tourism",
      welcomeHTIME: "WELCOME TO HTIME",
      presentation: "HTIME is a digital media platform dedicated to educating, informing and inspiring. We connect Haiti and its diaspora through news, interviews, reports, culture, education, sports and tourism.",
      footerSections: "OUR SECTIONS",
      footerLanguage: "LANGUAGES",
      haiti: "HAITI",
    },
  }[language];

  const categoryTranslations = {
    ht: [
      ["Kilti", "Mizik, atizay, tradisyon ak patrimwàn."],
      ["Espò", "Nouvèl espòtif ak pèfòmans atlèt nou yo."],
      ["Edikasyon", "Konesans, fòmasyon ak opòtinite."],
      ["Touris", "Dekouvri bèl kote ak richès Ayiti."],
    ],
    fr: [
      ["Culture", "Musique, art, traditions et patrimoine."],
      ["Sports", "Actualités sportives et performances de nos athlètes."],
      ["Éducation", "Connaissances, formation et opportunités."],
      ["Tourisme", "Découvrez les beaux endroits et les richesses d'Haïti."],
    ],
    en: [
      ["Culture", "Music, art, traditions and heritage."],
      ["Sports", "Sports news and our athletes' performances."],
      ["Education", "Knowledge, training and opportunities."],
      ["Tourism", "Discover Haiti's beautiful places and treasures."],
    ],
  }[language];

  return (
    <main id="akèy" className="min-h-screen overflow-x-hidden bg-white text-neutral-900">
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

      <header className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between gap-4 border-b py-5">
          <Link href="/" aria-label="HTIME Home">
            <h1 className="text-4xl font-black tracking-tighter text-red-700">
              HTIME<span className="text-neutral-900">.</span>
            </h1>
            <p className="text-xs font-semibold tracking-widest text-neutral-500">
              {t.slogan.toUpperCase()}
            </p>
          </Link>

          <div className="flex items-center gap-4 text-xs font-bold">
            {(["ht", "fr", "en"] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                aria-pressed={language === lang}
                className={`border-b-2 pb-2 transition-colors ${
                  language === lang
                    ? "border-red-700 text-red-700"
                    : "border-transparent text-neutral-500 hover:text-red-700"
                }`}
              >
                {lang.toUpperCase()}
              </button>
            ))}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Aktive mòd nwa" : "Aktive mòd klè"}
              title={theme === "light" ? "Mòd nwa" : "Mòd klè"}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                theme === "light" ? "text-red-700 hover:bg-red-50" : "text-white hover:bg-neutral-800"
              }`}
            >
              {theme === "light" ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.42 1.42" />
                  <path d="m17.65 17.65 1.42 1.42" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.35 17.65-1.42 1.42" />
                  <path d="m19.07 4.93-1.42 1.42" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.463.402.807a6.5 6.5 0 0 0 8.268 8.268c.344-.215.829-.003.803.397Z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="border-b py-3">
          <div className="flex justify-end md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="navigation-principale"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-300 text-2xl font-bold transition hover:border-red-700 hover:text-red-700"
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>

          <nav
            id="navigation-principale"
            className={`${menuOpen ? "flex" : "hidden"} mt-4 flex-col gap-4 text-sm font-bold md:mt-0 md:flex md:flex-row md:flex-wrap md:gap-x-7 md:gap-y-3`}
          >
            {translatedNavigation.map((item) => (
              <Link key={item.name} href={item.href} onClick={() => setMenuOpen(false)} className="transition hover:text-red-700">
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 pt-5">
        <Link href="/tout-nouvel" className="flex flex-col gap-3 border border-red-700 sm:flex-row sm:items-stretch sm:gap-0">
          <div className="flex shrink-0 items-center justify-center gap-2 bg-red-700 px-5 py-4 text-white">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            <span className="text-sm font-black tracking-wider">{text.flash}</span>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-3">
            <p className="text-sm font-bold leading-6 text-neutral-800">{text.flashDescription}</p>
            <span className="shrink-0 text-lg font-black text-red-700">→</span>
          </div>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <SectionTitle title={text.headline} subtitle={text.headlineSubtitle} />

        {newsLoading ? (
          <div className="py-12 text-center text-neutral-500">{text.loadingNews}</div>
        ) : !featuredArticle ? (
          <div className="rounded-xl bg-neutral-100 p-10 text-center">
            <h3 className="text-xl font-bold">{text.welcome}</h3>
            <p className="mt-3 text-sm text-neutral-600">{text.welcomeDescription}</p>
          </div>
        ) : (
          <>
            <article className="grid overflow-hidden border border-neutral-200 md:grid-cols-2">
              <div className="relative min-h-[280px] overflow-hidden bg-neutral-200 md:min-h-[420px]">
                <Link href={`/atik/${featuredArticle.slug}`} className="absolute inset-0 block">
                  {featuredArticle.image_url ? (
                    <img src={featuredArticle.image_url} alt={featuredTitle} className="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-neutral-200 text-sm text-neutral-500">
                      HTIME — {t.news.toUpperCase()}
                    </div>
                  )}
                </Link>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-10">
                <p className="text-xs font-black tracking-widest text-red-700">
                  {featuredArticle.category || t.news.toUpperCase()}
                </p>

                <h3 className="editorial-title mt-4 text-3xl sm:text-4xl">
                  <Link href={`/atik/${featuredArticle.slug}`} className="transition hover:text-red-700">
                    {featuredTitle}
                  </Link>
                </h3>

                {featuredDescription && (
                  <p className="editorial-description mt-5">{featuredDescription}</p>
                )}

                <Link href={`/atik/${featuredArticle.slug}`} className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-sm font-black text-white transition hover:bg-red-800">
                  {text.fullArticle}
                  <span className="text-lg">→</span>
                </Link>
              </div>
            </article>

            {otherArticles.length > 0 && (
              <div className="mt-10 grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-4">
                {otherArticles.map((article) => (
                  <UniformNewsCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <section id="aktyalite" className="scroll-mt-6 mx-auto max-w-7xl px-5 py-12">
        <SectionTitle title={text.latestNews} subtitle={text.latestNewsSubtitle} />

        {newsLoading ? (
          <div className="py-10 text-center text-neutral-500">{text.loading}</div>
        ) : newsArticles.length === 0 ? (
          <p className="rounded-lg bg-neutral-100 p-8 text-center text-neutral-600">{text.noNews}</p>
        ) : (
          <div className="grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {newsArticles.slice(0, 8).map((article) => (
              <UniformNewsCard key={article.id} article={article} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/tout-nouvel" className="inline-block bg-red-700 px-7 py-3 text-sm font-bold text-white transition hover:bg-red-800">
            {text.allNews} →
          </Link>
        </div>
      </section>

      <section id="videyo" className="bg-neutral-950 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle title={text.videos} subtitle={text.videosSubtitle} light />
          <div className="grid gap-7 md:grid-cols-3">
            {videos.map((video) => (
              <Link key={video.id} href={video.href} className="group block">
                <article>
                  <div className="relative overflow-hidden">
                    <img src={video.image} alt={video.title} className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
                    <span className="absolute bottom-3 left-3 rounded bg-red-700 px-3 py-2 text-xs font-bold text-white">▶️ {text.watch}</span>
                  </div>
                  <p className="mt-4 text-xs font-black text-red-400">{video.type}</p>
                  <h3 className="mt-2 text-lg font-bold text-white transition group-hover:text-red-400">{video.title}</h3>
                </article>
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/videyo" className="inline-block border border-white px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-neutral-950">
              {text.allVideos} →
            </Link>
          </div>
        </div>
      </section>

      <section id="entervyou" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-14">
        <SectionTitle title={text.latestInterviews} subtitle={text.interviewsSubtitle} />
        <div className="grid overflow-hidden border border-neutral-200 md:grid-cols-2">
          <div className="relative min-h-[280px] overflow-hidden bg-neutral-200 md:min-h-[420px]">
            <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=1200" alt="HTIME interview" className="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-105" />
            <span className="absolute bottom-4 left-4 bg-red-700 px-4 py-2 text-xs font-black tracking-wider text-white">{text.specialInterview}</span>
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="text-xs font-black tracking-widest text-red-700">{text.appointment}</p>
            <h3 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
              {language === "ht"
                ? "Dekouvri istwa, vizyon ak eksperyans pèsonalite ayisyen yo"
                : language === "fr"
                  ? "Découvrez les histoires, les visions et les expériences des personnalités haïtiennes"
                  : "Discover the stories, visions and experiences of Haitian personalities"}
            </h3>
            <p className="mt-5 text-sm leading-7 text-neutral-600 sm:text-base">{text.interviewDescription}</p>
            <Link href="/entervyou" className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-sm font-black text-white transition hover:bg-red-800">
              {text.watchInterviews}<span className="text-lg">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section id="dokimante" className="bg-neutral-950 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle title={text.documentaries} subtitle={text.documentariesSubtitle} light />
          <Link href="/dokimante" className="group mb-8 grid overflow-hidden bg-neutral-900 md:grid-cols-2">
            <div className="relative min-h-[260px] overflow-hidden md:min-h-[380px]">
              <img src={documentaries[0].image} alt={documentaries[0].title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute bottom-4 left-4 bg-red-700 px-4 py-2 text-xs font-black text-white">{text.featuredDocumentary}</span>
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="text-xs font-black tracking-widest text-red-400">{text.production}</p>
              <h3 className="mt-4 text-2xl font-black leading-tight text-white sm:text-3xl">{documentaries[0].title}</h3>
              <p className="mt-4 text-sm leading-7 text-neutral-300">{documentaries[0].description}</p>
              <span className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-sm font-black text-white transition group-hover:bg-red-800">{text.watchDocumentary} →</span>
            </div>
          </Link>
          <div className="grid gap-7 sm:grid-cols-2">
            {documentaries.slice(1).map((documentary) => (
              <Link key={documentary.id} href="/dokimante" className="group block">
                <div className="overflow-hidden">
                  <img src={documentary.image} alt={documentary.title} className="h-56 w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <p className="mt-4 text-xs font-black tracking-wider text-red-400">{text.documentaryHTIME}</p>
                <h3 className="mt-2 text-xl font-bold text-white transition group-hover:text-red-400">{documentary.title}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-400">{documentary.description}</p>
                <span className="mt-4 inline-block text-sm font-bold text-red-400">{text.discoverMore} →</span>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/dokimante" className="inline-block border border-white px-7 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-neutral-950">{text.allDocumentaries} →</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14">
        <SectionTitle title={text.discoverHaiti} subtitle={text.discoverSubtitle} />
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <article key={category.name} className="group">
              <Link href={category.href} className="block">
                <img src={category.image} alt={categoryTranslations[index][0]} className="h-52 w-full object-cover transition duration-300 group-hover:brightness-90" />
                <h3 className="mt-4 text-xl font-black transition group-hover:text-red-700">{categoryTranslations[index][0]}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-600">{categoryTranslations[index][1]}</p>
                <span className="mt-3 inline-block text-sm font-bold text-red-700">{text.discoverMore} →</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-neutral-100 px-5 py-14">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-black">{text.welcomeHTIME}</h2>
          <p className="mt-5 text-lg leading-8 text-neutral-700">{text.presentation}</p>
          <p className="mt-5 font-black text-red-700">{t.slogan.toUpperCase()}</p>
        </div>
      </section>

      <footer className="bg-neutral-950 px-5 py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <Link href="/" className="text-3xl font-black text-red-600">HTIME.</Link>
            <p className="mt-3 text-sm text-neutral-300">{t.slogan}</p>
            <p className="mt-2 text-sm text-neutral-400">{t.mission}.</p>
          </div>
          <div>
            <h3 className="font-bold">{text.footerSections}</h3>
            <ul className="mt-4 space-y-2 text-sm text-neutral-300">
              {translatedNavigation.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="transition hover:text-red-400">{item.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold">{text.footerLanguage}</h3>
            <div className="mt-4 flex flex-col items-start gap-3 text-sm text-neutral-300">
              <button type="button" onClick={() => setLanguage("ht")} className={language === "ht" ? "font-bold text-red-400" : ""}>Kreyòl Ayisyen</button>
              <button type="button" onClick={() => setLanguage("fr")} className={language === "fr" ? "font-bold text-red-400" : ""}>Français</button>
              <button type="button" onClick={() => setLanguage("en")} className={language === "en" ? "font-bold text-red-400" : ""}>English</button>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-neutral-800 pt-6 text-center text-xs text-neutral-400">
          ©️ 2026 HTIME.{" "}
          {language === "ht" ? "Tout dwa rezève." : language === "fr" ? "Tous droits réservés." : "All rights reserved."}
        </div>
      </footer>
    </main>
  );
}