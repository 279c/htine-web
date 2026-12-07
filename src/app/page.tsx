
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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

const videos = [
  {
    id: "video-1",
    title: "Gwo rankont ak pèsonalite ayisyen",
    type: "ENTÈVYOU",
    image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200",
    href: "/entervyou",
  },
  {
    id: "video-2",
    title: "Dekouvèt ak istwa peyi nou",
    type: "DOKIMANTÈ",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
    href: "/dokimante",
  },
  {
    id: "video-3",
    title: "Repòtaj espesyal HTIME",
    type: "REPÒTAJ",
    image: "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=900",
    href: "/videyo",
  },
];

const interviews = [
  {
    id: "interview-1",
    title: "Dekouvri istwa ak vizyon pèsonalite ayisyen yo",
    guest: "Pèsonalite ayisyen",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=900",
  },
  {
    id: "interview-2",
    title: "Pawòl, eksperyans ak refleksyon",
    guest: "Envite HTIME",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
  },
  {
    id: "interview-3",
    title: "Yon konvèsasyon sou lavni Ayiti",
    guest: "Envite espesyal",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900",
  },
  {
    id: "interview-4",
    title: "Pwojè ak inisyativ k ap fè diferans",
    guest: "Envite HTIME",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=900",
  },
];

const documentaries = [
  {
    id: "documentary-1",
    title: "Ayiti: istwa, memwa ak idantite",
    description: "Yon vwayaj nan istwa, kilti ak patrimwàn peyi nou.",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900",
  },
  {
    id: "documentary-2",
    title: "Dekouvri richès natirèl Ayiti",
    description: "Dekouvri peyizaj, lanati ak bèl kote peyi nou genyen.",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",
  },
  {
    id: "documentary-3",
    title: "Kilti ak tradisyon ayisyen",
    description: "Yon dekouvèt sou tradisyon ak richès kiltirèl nou.",
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900",
  },
];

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

const sourceStories = [
  {
    id: "source-1",
    title: "Analiz ak gwo dosye sou Ayiti",
    description: "Dekouvri analiz, ankèt ak piblikasyon espesyal HTIME.",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900",
  },
  {
    id: "source-2",
    title: "Konprann reyalite peyi a",
    description: "Enfòmasyon ak refleksyon sou sijè ki enpòtan yo.",
    image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900",
  },
  {
    id: "source-3",
    title: "Dosye espesyal HTIME",
    description: "Piblikasyon espesyal pou fòme, enfòme epi enspire.",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900",
  },
];

function getNewsTitle(article: NewsArticle, language: Language) {
  if (language === "fr") return article.title_fr || article.title;
  if (language === "en") return article.title_en || article.title;
  return article.title;
}

function getNewsDescription(article: NewsArticle, language: Language) {
  if (language === "fr") return article.description_fr || article.description || "";
  if (language === "en") return article.description_en || article.description || "";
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
    <div className="mb-8 flex flex-col justify-between gap-2 border-l-4 border-red-700 pl-4 sm:flex-row sm:items-end">
      <div>
        <h2
          className={`font-serif text-2xl font-black tracking-tight sm:text-3xl ${
            light ? "text-white" : "text-neutral-950"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`mt-2 text-sm ${light ? "text-neutral-400" : "text-neutral-500"}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function NewsCard({
  article,
  language,
}: {
  article: NewsArticle;
  language: Language;
}) {
  const title = getNewsTitle(article, language);
  const description = getNewsDescription(article, language);

  return (
    <article className="group min-w-0 overflow-hidden border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/atik/${article.slug}`} className="block aspect-[16/10] overflow-hidden bg-neutral-100">
        {article.image_url ? (
          <img
            src={article.image_url}
            alt={title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            HTIME
          </div>
        )}
      </Link>

      <div className="p-5">
        <p className="text-xs font-black uppercase tracking-wider text-red-700">
          {article.category || "HTIME"}
        </p>

        <h3 className="mt-3 line-clamp-2 font-serif text-xl font-bold leading-snug text-neutral-950 transition group-hover:text-red-700">
          <Link href={`/atik/${article.slug}`}>{title}</Link>
        </h3>

        {description && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-600">
            {description}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-neutral-100 pt-4 text-xs text-neutral-500">
          <span className="truncate">{article.author || "HTIME"}</span>
          <span>
            {new Date(article.created_at).toLocaleDateString(
              language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT",
              { timeZone: "America/Port-au-Prince", day: "numeric", month: "short" }
            )}
          </span>
        </div>

        <Link
          href={`/atik/${article.slug}`}
          className="mt-4 inline-flex items-center gap-2 text-xs font-black tracking-wider text-red-700 hover:text-red-900"
        >
          {language === "fr" ? "LIRE LA SUITE" : language === "en" ? "READ MORE" : "LI PLIS"}
          <span>→</span>
        </Link>
      </div>
    </article>
  );
}

function SideNews({
  article,
  language,
}: {
  article: NewsArticle;
  language: Language;
}) {
  return (
    <Link
      href={`/atik/${article.slug}`}
      className="group grid grid-cols-[112px_1fr] gap-4 border-b border-neutral-200 pb-4 transition hover:text-red-700 sm:grid-cols-[140px_1fr]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
        {article.image_url ? (
          <img
            src={article.image_url}
            alt={getNewsTitle(article, language)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-neutral-400">
            HTIME
          </div>
        )}
      </div>

      <div className="min-w-0 py-1">
        <p className="text-[10px] font-black uppercase tracking-wider text-red-700">
          {article.category || "HTIME"}
        </p>
        <h3 className="mt-2 line-clamp-3 font-serif text-base font-bold leading-snug text-neutral-900 group-hover:text-red-700 sm:text-lg">
          {getNewsTitle(article, language)}
        </h3>
        <p className="mt-2 text-xs text-neutral-500">
          {new Date(article.created_at).toLocaleDateString(
            language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT",
            { timeZone: "America/Port-au-Prince", day: "numeric", month: "short" }
          )}
        </p>
      </div>
    </Link>
  );
}

function FeatureStory({
  title,
  description,
  image,
  href,
  label,
  button,
}: {
  title: string;
  description: string;
  image: string;
  href: string;
  label: string;
  button: string;
}) {
  return (
    <article className="grid overflow-hidden border border-neutral-200 bg-white md:grid-cols-2">
      <Link href={href} className="group relative block min-h-[260px] overflow-hidden bg-neutral-200 md:min-h-[390px]">
        <img
          src={image}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-col justify-center p-6 sm:p-9">
        <p className="text-xs font-black tracking-widest text-red-700">{label}</p>
        <h3 className="mt-4 font-serif text-2xl font-black leading-tight text-neutral-950 sm:text-3xl">
          {title}
        </h3>
        <p className="mt-4 text-sm leading-7 text-neutral-600">{description}</p>
        <Link
          href={href}
          className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800"
        >
          {button} <span className="text-base">→</span>
        </Link>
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
          .limit(20);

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

  const text = {
    ht: {
      flash: "FLASH ENFO",
      flashDescription: "Rete konekte ak HTIME pou dènye enfòmasyon sou Ayiti ak sou mond lan.",
      headline: "GWO TIT JOUNEN AN",
      headlineSubtitle: "Enfòmasyon ki enpòtan pou ou",
      loadingNews: "Ap chaje dènye nouvèl yo...",
      welcome: "Byenveni sou HTIME",
      welcomeDescription: "Nouvèl ki pi resan yo ap parèt isit la lè ekip HTIME la pibliye yo.",
      fullArticle: "LI ATIK KONPLÈ A",
      latestNews: "DÈNYE NOUVÈL YO",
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
      specialInterview: "ENTÈVYOU",
      appointment: "RANDEVOU AK HTIME",
      interviewDescription: "Dekouvri lide, eksperyans, temwayaj ak pwojè moun k ap fè diferans nan sosyete a.",
      watchInterviews: "GADE ENTÈVYOU YO",
      documentaries: "DÈNYE DOKIMANTÈ",
      documentariesSubtitle: "Istwa, dekouvèt ak patrimwàn pou tout jenerasyon",
      documentaryHTIME: "DOKIMANTÈ HTIME",
      allDocumentaries: "TOUT DOKIMANTÈ YO",
      shows: "EMISYON HTIME",
      showsSubtitle: "Randevou ou ak pwogram HTIME yo",
      watchShow: "GADE EMISYON AN",
      allShows: "TOUT EMISYON YO",
      culture: "KILTI",
      sports: "ESPÒ",
      education: "EDIKASYON",
      tourism: "TOURIS",
      sources: "SOUS-HTIME",
      discoverMore: "DEKOUVRI PLIS",
      allCulture: "TOUT NOUVÈL KILTI YO",
      allSports: "TOUT NOUVÈL ESPÒ YO",
      allEducation: "TOUT NOUVÈL EDIKASYON YO",
      allTourism: "TOUT DESTINASYON YO",
      allSources: "TOUT PIBLIKASYON YO",
      discoverHaiti: "DEKOUVRI PLIS SOU AYITI",
      discoverSubtitle: "Kilti, espò, edikasyon ak touris",
      welcomeHTIME: "BYENVINI SOUS-HTIME",
      presentation: "HTIME se yon platfòm medya dijital ki la pou fòme, enfòme epi enspire. Nou konekte Ayiti ak dyaspora a atravè nouvèl, entèvyou, repòtaj, kilti, edikasyon, espò ak touris.",
      footerSections: "SEKSYON NOU YO",
      footerLanguage: "LANG",
      footerContact: "KONTAK",
      privacy: "RÈGLEMAN SOU VI PRIVE",
      terms: "KONDISYON ITILIZASYON",
      haiti: "AYITI",
      copyright: "Tout dwa rezève.",
      showTitle: "Dekouvri pwogram ak emisyon HTIME yo",
      showDescription: "Rete konekte ak emisyon ki pote enfòmasyon, konesans ak bèl konvèsasyon pou tout moun.",
      cultureDescription: "Mizik, atizay, tradisyon ak patrimwàn.",
      sportsDescription: "Nouvèl espòtif ak pèfòmans atlèt nou yo.",
      educationDescription: "Konesans, fòmasyon ak opòtinite.",
      tourismDescription: "Dekouvri bèl kote ak richès Ayiti.",
    },
    fr: {
      flash: "INFO FLASH",
      flashDescription: "Restez connecté à HTIME pour les dernières informations sur Haïti et le monde.",
      headline: "À LA UNE DU JOUR",
      headlineSubtitle: "Les informations importantes pour vous",
      loadingNews: "Chargement des dernières actualités...",
      welcome: "Bienvenue sur HTIME",
      welcomeDescription: "Les nouvelles les plus récentes apparaîtront ici lorsque l'équipe HTIME les publiera.",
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
      specialInterview: "INTERVIEW",
      appointment: "RENDEZ-VOUS AVEC HTIME",
      interviewDescription: "Découvrez les idées, les expériences, les témoignages et les projets des personnes qui font la différence dans la société.",
      watchInterviews: "REGARDER LES INTERVIEWS",
      documentaries: "DERNIERS DOCUMENTAIRES",
      documentariesSubtitle: "Histoire, découvertes et patrimoine pour toutes les générations",
      documentaryHTIME: "DOCUMENTAIRE HTIME",
      allDocumentaries: "TOUS LES DOCUMENTAIRES",
      shows: "ÉMISSIONS HTIME",
      showsSubtitle: "Vos rendez-vous avec les programmes HTIME",
      watchShow: "REGARDER L'ÉMISSION",
      allShows: "TOUTES LES ÉMISSIONS",
      culture: "CULTURE",
      sports: "SPORTS",
      education: "ÉDUCATION",
      tourism: "TOURISME",
      sources: "SOUS-HTIME",
      discoverMore: "DÉCOUVRIR",
      allCulture: "TOUTES LES ACTUALITÉS CULTURELLES",
      allSports: "TOUTES LES ACTUALITÉS SPORTIVES",
      allEducation: "TOUTES LES ACTUALITÉS ÉDUCATIVES",
      allTourism: "TOUTES LES DESTINATIONS",
      allSources: "TOUTES LES PUBLICATIONS",
      discoverHaiti: "DÉCOUVRIR HAÏTI",
      discoverSubtitle: "Culture, sports, éducation et tourisme",
      welcomeHTIME: "BIENVENUE SUR HTIME",
      presentation: "HTIME est une plateforme médiatique numérique qui vise à former, informer et inspirer. Nous connectons Haïti et sa diaspora à travers l'actualité, les interviews, les reportages, la culture, l'éducation, le sport et le tourisme.",
      footerSections: "NOS RUBRIQUES",
      footerLanguage: "LANGUES",
      footerContact: "CONTACT",
      privacy: "POLITIQUE DE CONFIDENTIALITÉ",
      terms: "CONDITIONS D'UTILISATION",
      haiti: "HAÏTI",
      copyright: "Tous droits réservés.",
      showTitle: "Découvrez les programmes et émissions HTIME",
      showDescription: "Restez connectés aux émissions qui apportent information, connaissances et conversations enrichissantes.",
      cultureDescription: "Musique, art, traditions et patrimoine.",
      sportsDescription: "Actualités sportives et performances de nos athlètes.",
      educationDescription: "Connaissances, formation et opportunités.",
      tourismDescription: "Découvrez les beaux endroits et les richesses d'Haïti.",
    },
    en: {
      flash: "BREAKING",
      flashDescription: "Stay connected with HTIME for the latest information about Haiti and the world.",
      headline: "TODAY'S HEADLINES",
      headlineSubtitle: "Important information for you",
      loadingNews: "Loading the latest news...",
      welcome: "Welcome to HTIME",
      welcomeDescription: "The latest stories will appear here when the HTIME team publishes them.",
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
      specialInterview: "INTERVIEW",
      appointment: "MEET HTIME",
      interviewDescription: "Discover ideas, experiences, testimonies and projects from people making a difference in society.",
      watchInterviews: "WATCH INTERVIEWS",
      documentaries: "LATEST DOCUMENTARIES",
      documentariesSubtitle: "History, discoveries and heritage for every generation",
      documentaryHTIME: "HTIME DOCUMENTARY",
      allDocumentaries: "ALL DOCUMENTARIES",
      shows: "HTIME SHOWS",
      showsSubtitle: "Your appointments with HTIME programs",
      watchShow: "WATCH THE SHOW",
      allShows: "ALL SHOWS",
      culture: "CULTURE",
      sports: "SPORTS",
      education: "EDUCATION",
      tourism: "TOURISM",
      sources: "SOUS-HTIME",
      discoverMore: "DISCOVER MORE",
      allCulture: "ALL CULTURE NEWS",
      allSports: "ALL SPORTS NEWS",
      allEducation: "ALL EDUCATION NEWS",
      allTourism: "ALL DESTINATIONS",
      allSources: "ALL PUBLICATIONS",
      discoverHaiti: "DISCOVER HAITI",
      discoverSubtitle: "Culture, sports, education and tourism",
      welcomeHTIME: "WELCOME TO HTIME",
      presentation: "HTIME is a digital media platform dedicated to educating, informing and inspiring. We connect Haiti and its diaspora through news, interviews, reports, culture, education, sports and tourism.",
      footerSections: "OUR SECTIONS",
      footerLanguage: "LANGUAGES",
      footerContact: "CONTACT",
      privacy: "PRIVACY POLICY",
      terms: "TERMS OF USE",
      haiti: "HAITI",
      copyright: "All rights reserved.",
      showTitle: "Discover HTIME programs and shows",
      showDescription: "Stay connected with programs bringing information, knowledge and meaningful conversations.",
      cultureDescription: "Music, art, traditions and heritage.",
      sportsDescription: "Sports news and our athletes' performances.",
      educationDescription: "Knowledge, training and opportunities.",
      tourismDescription: "Discover Haiti's beautiful places and treasures.",
    },
  }[language];

  const featuredArticle = newsArticles[0];
  const sideArticles = newsArticles.slice(1, 4);
  const latestArticles = newsArticles.slice(0, 8);

  const categoryArticles = useMemo(() => {
    const match = (category: string) =>
      newsArticles.filter((article) =>
        (article.category || "").toLowerCase().includes(category)
      );

    return {
      culture: match("kilti").slice(0, 4),
      sports: match("espò").slice(0, 4),
      education: match("edikasyon").slice(0, 4),
      tourism: match("touris").slice(0, 4),
    };
  }, [newsArticles]);

  const categoryFallback = {
    ht: {
      culture: "Mizik, atizay, tradisyon ak patrimwàn ayisyen.",
      sports: "Nouvèl espòtif ak pèfòmans atlèt nou yo.",
      education: "Konesans, fòmasyon ak opòtinite pou tout jenerasyon.",
      tourism: "Dekouvri bèl kote ak richès natirèl Ayiti.",
    },
    fr: {
      culture: "Musique, art, traditions et patrimoine haïtien.",
      sports: "Actualités sportives et performances de nos athlètes.",
      education: "Connaissances, formation et opportunités pour tous.",
      tourism: "Découvrez les beaux endroits et les richesses naturelles d'Haïti.",
    },
    en: {
      culture: "Haitian music, art, traditions and heritage.",
      sports: "Sports news and our athletes' performances.",
      education: "Knowledge, training and opportunities for everyone.",
      tourism: "Discover Haiti's beautiful places and natural treasures.",
    },
  }[language];

  const categoryConfig = [
    {
      id: "culture",
      title: text.culture,
      href: "/kilti",
      articles: categoryArticles.culture,
      image: categories[0].image,
      description: categoryFallback.culture,
      all: text.allCulture,
      layout: "side",
    },
    {
      id: "sports",
      title: text.sports,
      href: "/espo",
      articles: categoryArticles.sports,
      image: categories[1].image,
      description: categoryFallback.sports,
      all: text.allSports,
      layout: "feature",
    },
    {
      id: "education",
      title: text.education,
      href: "/edikasyon",
      articles: categoryArticles.education,
      image: categories[2].image,
      description: categoryFallback.education,
      all: text.allEducation,
      layout: "side",
    },
  ];

  return (
    <main id="akèy" className="min-h-screen overflow-x-hidden bg-white text-neutral-900">
      {/* BAR ENFÒMASYON */}
      <div className="bg-neutral-950 px-4 py-2 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 text-xs sm:flex-row">
          <p className="font-medium">
            HTIME — {t.mission}
          </p>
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

      {/* HEADER */}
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
              aria-label={menuOpen ? "Fèmen meni navigasyon an" : "Louvri meni navigasyon an"}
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
                key={item.name}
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
                    language === lang ? "bg-red-700 text-white" : "bg-neutral-100 text-neutral-700"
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

      {/* FLASH ENFO */}
      <section className="mx-auto max-w-7xl px-5 pt-6">
        <Link
          href="/tout-nouvel"
          className="flex flex-col gap-3 border border-red-700 sm:flex-row sm:items-stretch sm:gap-0"
        >
          <div className="flex shrink-0 items-center justify-center gap-2 bg-red-700 px-5 py-4 text-white">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            <span className="text-sm font-black tracking-wider">{text.flash}</span>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-3">
            <p className="text-sm font-bold leading-6 text-neutral-800">
              {text.flashDescription}
            </p>
            <span className="shrink-0 text-lg font-black text-red-700">→</span>
          </div>
        </Link>
      </section>

      {/* GWO NOUVÈL: GWO ATIK AGOCH, LÒT NOUVÈL ADWAT */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <SectionTitle title={text.headline} subtitle={text.headlineSubtitle} />

        {newsLoading ? (
          <div className="py-12 text-center text-neutral-500">{text.loadingNews}</div>
        ) : !featuredArticle ? (
          <div className="border border-neutral-200 bg-neutral-50 p-10 text-center">
            <h3 className="font-serif text-2xl font-bold">{text.welcome}</h3>
            <p className="mt-3 text-sm text-neutral-600">{text.welcomeDescription}</p>
          </div>
        ) : (
          <div className="grid gap-7 lg:grid-cols-[1.65fr_1fr]">
            <article className="group overflow-hidden border border-neutral-200 bg-white">
              <Link
                href={`/atik/${featuredArticle.slug}`}
                className="block aspect-[16/10] overflow-hidden bg-neutral-100"
              >
                {featuredArticle.image_url ? (
                  <img
                    src={featuredArticle.image_url}
                    alt={getNewsTitle(featuredArticle, language)}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-neutral-400">HTIME</div>
                )}
              </Link>

              <div className="p-6 sm:p-8">
                <p className="text-xs font-black uppercase tracking-widest text-red-700">
                  {featuredArticle.category || "HTIME"}
                </p>
                <h3 className="mt-3 font-serif text-2xl font-black leading-tight text-neutral-950 sm:text-4xl">
                  <Link href={`/atik/${featuredArticle.slug}`} className="transition hover:text-red-700">
                    {getNewsTitle(featuredArticle, language)}
                  </Link>
                </h3>
                {getNewsDescription(featuredArticle, language) && (
                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-neutral-600 sm:text-base">
                    {getNewsDescription(featuredArticle, language)}
                  </p>
                )}
                <Link
                  href={`/atik/${featuredArticle.slug}`}
                  className="mt-6 inline-flex items-center gap-3 bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800"
                >
                  {text.fullArticle} <span className="text-base">→</span>
                </Link>
              </div>
            </article>

            <div className="flex flex-col gap-5">
              {sideArticles.length > 0 ? (
                sideArticles.map((article) => (
                  <SideNews key={article.id} article={article} language={language} />
                ))
              ) : (
                <div className="flex h-full min-h-48 items-center justify-center border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
                  {text.noNews}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* DÈNYE NOUVÈL: DE KOLÒN */}
      <section id="aktyalite" className="scroll-mt-28 bg-neutral-50 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle title={text.latestNews} subtitle={text.latestNewsSubtitle} />

          {newsLoading ? (
            <div className="py-10 text-center text-neutral-500">{text.loading}</div>
          ) : newsArticles.length === 0 ? (
            <p className="border border-neutral-200 bg-white p-8 text-center text-neutral-600">
              {text.noNews}
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {latestArticles.map((article) => (
                <NewsCard key={article.id} article={article} language={language} />
              ))}
            </div>
          )}

          <div className="mt-9 text-center">
            <Link
              href="/tout-nouvel"
              className="inline-flex items-center gap-3 bg-red-700 px-7 py-3 text-xs font-black text-white transition hover:bg-red-800"
            >
              {text.allNews} <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* HTIME VIDEYO: YON GWO VIDEYO AGOCH, LÒT YO ADWAT */}
      <section id="videyo" className="scroll-mt-28 bg-neutral-950 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle title={text.videos} subtitle={text.videosSubtitle} light />

          <div className="grid gap-7 lg:grid-cols-[1.6fr_1fr]">
            <Link href={videos[0].href} className="group block">
              <div className="relative aspect-video overflow-hidden bg-neutral-800">
                <img
                  src={videos[0].image}
                  alt={videos[0].title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-700 text-2xl text-white shadow-xl transition group-hover:scale-110">
                    ▶
                  </span>
                </span>
              </div>
              <p className="mt-4 text-xs font-black tracking-widest text-red-400">{videos[0].type}</p>
              <h3 className="mt-2 font-serif text-2xl font-bold text-white transition group-hover:text-red-400 sm:text-3xl">
                {videos[0].title}
              </h3>
              <p className="mt-3 text-sm text-neutral-400">{text.videosSubtitle}</p>
            </Link>

            <div className="flex flex-col gap-5">
              {videos.slice(1).map((video) => (
                <Link key={video.id} href={video.href} className="group grid grid-cols-[120px_1fr] gap-4 sm:grid-cols-[150px_1fr]">
                  <div className="relative aspect-video overflow-hidden bg-neutral-800">
                    <img
                      src={video.image}
                      alt={video.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xl text-white">▶</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-black tracking-wider text-red-400">{video.type}</p>
                    <h3 className="mt-2 line-clamp-3 font-serif text-base font-bold text-white transition group-hover:text-red-400 sm:text-lg">
                      {video.title}
                    </h3>
                    <span className="mt-3 inline-block text-xs font-bold text-neutral-400">{text.watch} →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-9">
            <Link href="/videyo" className="inline-block border border-white px-6 py-3 text-xs font-black text-white transition hover:bg-white hover:text-neutral-950">
              {text.allVideos} →
            </Link>
          </div>
        </div>
      </section>

      {/* ENTÈVYOU: PLIZYÈ KAT */}
      <section id="entervyou" className="scroll-mt-28 mx-auto max-w-7xl px-5 py-14">
        <SectionTitle title={text.latestInterviews} subtitle={text.interviewsSubtitle} />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {interviews.map((interview) => (
            <Link key={interview.id} href="/entervyou" className="group block">
              <article className="overflow-hidden border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={interview.image}
                    alt={interview.guest}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 bg-red-700 px-3 py-2 text-[10px] font-black text-white">
                    {text.specialInterview}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs font-bold text-red-700">{interview.guest}</p>
                  <h3 className="mt-2 line-clamp-3 font-serif text-lg font-bold leading-snug text-neutral-900 transition group-hover:text-red-700">
                    {interview.title}
                  </h3>
                  <span className="mt-4 inline-block text-xs font-black text-red-700">{text.watch} →</span>
                </div>
              </article>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link href="/entervyou" className="inline-block bg-red-700 px-7 py-3 text-xs font-black text-white transition hover:bg-red-800">
            {text.watchInterviews} →
          </Link>
        </div>
      </section>

      {/* DOKIMANTÈ: PLIZYÈ KAT */}
      <section id="dokimante" className="scroll-mt-28 bg-neutral-950 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle title={text.documentaries} subtitle={text.documentariesSubtitle} light />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {documentaries.map((documentary) => (
              <Link key={documentary.id} href="/dokimante" className="group block">
                <article>
                  <div className="relative aspect-[16/10] overflow-hidden bg-neutral-800">
                    <img
                      src={documentary.image}
                      alt={documentary.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-700 text-xl text-white">
                        ▶
                      </span>
                    </span>
                  </div>
                  <p className="mt-4 text-xs font-black tracking-wider text-red-400">{text.documentaryHTIME}</p>
                  <h3 className="mt-2 font-serif text-xl font-bold text-white transition group-hover:text-red-400">
                    {documentary.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-400">{documentary.description}</p>
                </article>
              </Link>
            ))}
          </div>

          <div className="mt-9 text-center">
            <Link href="/dokimante" className="inline-block border border-white px-7 py-3 text-xs font-black text-white transition hover:bg-white hover:text-neutral-950">
              {text.allDocumentaries} →
            </Link>
          </div>
        </div>
      </section>

      {/* EMISYON: YON GWO EMISYON PRENSIPAL */}
      <section id="emisyon" className="scroll-mt-28 mx-auto max-w-7xl px-5 py-14">
        <SectionTitle title={text.shows} subtitle={text.showsSubtitle} />

        <FeatureStory
          title={text.showTitle}
          description={text.showDescription}
          image="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1400"
          href="/emisyon"
          label="HTIME ORIGINAL"
          button={text.watchShow}
        />

        <div className="mt-8 text-center">
          <Link href="/emisyon" className="inline-block border border-red-700 px-7 py-3 text-xs font-black text-red-700 transition hover:bg-red-700 hover:text-white">
            {text.allShows} →
          </Link>
        </div>
      </section>

      {/* KILTI: YON GWO ATIK AK LÒT ATIK SOU KOTE */}
      {categoryConfig.filter((category) => category.id === "culture").map((category) => (
        <section key={category.id} id="kilti" className="scroll-mt-28 bg-neutral-50 py-14">
          <div className="mx-auto max-w-7xl px-5">
            <SectionTitle title={category.title} subtitle={text.discoverSubtitle} />

            {category.articles.length > 0 ? (
              <div className="grid gap-7 lg:grid-cols-[1.5fr_1fr]">
                <NewsCard article={category.articles[0]} language={language} />
                <div className="flex flex-col gap-5">
                  {category.articles.slice(1, 4).map((article) => (
                    <SideNews key={article.id} article={article} language={language} />
                  ))}
                </div>
              </div>
            ) : (
              <FeatureStory
                title={category.title}
                description={category.description}
                image={category.image}
                href={category.href}
                label="HTIME KILTI"
                button={text.discoverMore}
              />
            )}

            <div className="mt-8">
              <Link href={category.href} className="inline-block bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800">
                {text.allCulture} →
              </Link>
            </div>
          </div>
        </section>
      ))}

      {/* ESPÒ: YON GWO NOUVÈL PRENSIPAL */}
      {categoryConfig.filter((category) => category.id === "sports").map((category) => (
        <section key={category.id} id="espo" className="scroll-mt-28 mx-auto max-w-7xl px-5 py-14">
          <SectionTitle title={category.title} subtitle={text.discoverSubtitle} />

          {category.articles.length > 0 ? (
            <NewsCard article={category.articles[0]} language={language} />
          ) : (
            <FeatureStory
              title={category.title}
              description={category.description}
              image={category.image}
              href={category.href}
              label="HTIME ESPÒ"
              button={text.discoverMore}
            />
          )}

          <div className="mt-8">
            <Link href={category.href} className="inline-block bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800">
              {text.allSports} →
            </Link>
          </div>
        </section>
      ))}

      {/* EDUKASYON: YON GWO ATIK AK LÒT ATIK SOU KOTE */}
      {categoryConfig.filter((category) => category.id === "education").map((category) => (
        <section key={category.id} id="edikasyon" className="scroll-mt-28 bg-neutral-50 py-14">
          <div className="mx-auto max-w-7xl px-5">
            <SectionTitle title={category.title} subtitle={text.discoverSubtitle} />

            {category.articles.length > 0 ? (
              <div className="grid gap-7 lg:grid-cols-[1.5fr_1fr]">
                <NewsCard article={category.articles[0]} language={language} />
                <div className="flex flex-col gap-5">
                  {category.articles.slice(1, 4).map((article) => (
                    <SideNews key={article.id} article={article} language={language} />
                  ))}
                </div>
              </div>
            ) : (
              <FeatureStory
                title={category.title}
                description={category.description}
                image={category.image}
                href={category.href}
                label="HTIME EDIKASYON"
                button={text.discoverMore}
              />
            )}

            <div className="mt-8">
              <Link href={category.href} className="inline-block bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800">
                {text.allEducation} →
              </Link>
            </div>
          </div>
        </section>
      ))}

      {/* TOURIS: PLIZYÈ DESTINASYON AN KAT */}
      <section id="touris" className="scroll-mt-28 mx-auto max-w-7xl px-5 py-14">
        <SectionTitle title={text.tourism} subtitle={text.discoverSubtitle} />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/touris" className="group block overflow-hidden border border-neutral-200 bg-white">
            <div className="aspect-[4/3] overflow-hidden">
              <img src={categories[3].image} alt="Touris Ayiti" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-4">
              <h3 className="font-serif text-lg font-bold">{text.tourism}</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{text.tourismDescription}</p>
              <span className="mt-3 inline-block text-xs font-black text-red-700">{text.discoverMore} →</span>
            </div>
          </Link>

          <Link href="/touris" className="group block overflow-hidden border border-neutral-200 bg-white">
            <div className="aspect-[4/3] overflow-hidden">
              <img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900" alt="Dekouvri lanati" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-4">
              <h3 className="font-serif text-lg font-bold">{language === "ht" ? "Lanati ak peyizaj" : language === "fr" ? "Nature et paysages" : "Nature and landscapes"}</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{text.tourismDescription}</p>
              <span className="mt-3 inline-block text-xs font-black text-red-700">{text.discoverMore} →</span>
            </div>
          </Link>

          <Link href="/touris" className="group block overflow-hidden border border-neutral-200 bg-white">
            <div className="aspect-[4/3] overflow-hidden">
              <img src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900" alt="Achitekti ak patrimwàn" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-4">
              <h3 className="font-serif text-lg font-bold">{language === "ht" ? "Achitekti ak patrimwàn" : language === "fr" ? "Architecture et patrimoine" : "Architecture and heritage"}</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{text.tourismDescription}</p>
              <span className="mt-3 inline-block text-xs font-black text-red-700">{text.discoverMore} →</span>
            </div>
          </Link>

          <Link href="/touris" className="group block overflow-hidden border border-neutral-200 bg-white">
            <div className="aspect-[4/3] overflow-hidden">
              <img src="https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=900" alt="Eksperyans vwayaj" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-4">
              <h3 className="font-serif text-lg font-bold">{language === "ht" ? "Eksperyans vwayaj" : language === "fr" ? "Expériences de voyage" : "Travel experiences"}</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{text.tourismDescription}</p>
              <span className="mt-3 inline-block text-xs font-black text-red-700">{text.discoverMore} →</span>
            </div>
          </Link>
        </div>

        <div className="mt-8">
          <Link href="/touris" className="inline-block bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800">
            {text.allTourism} →
          </Link>
        </div>
      </section>

      {/* SOUS-HTIME: YON GWO PIBLIKASYON AK LÒT SOU KOTE */}
      <section id="sous-htime" className="scroll-mt-28 bg-neutral-50 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle title={text.sources} subtitle={text.discoverSubtitle} />

          <div className="grid gap-7 lg:grid-cols-[1.5fr_1fr]">
            <Link href="/sous-htime" className="group block overflow-hidden border border-neutral-200 bg-white">
              <div className="aspect-[16/9] overflow-hidden">
                <img
                  src={sourceStories[0].image}
                  alt={sourceStories[0].title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 sm:p-8">
                <p className="text-xs font-black tracking-widest text-red-700">SOUS-HTIME</p>
                <h3 className="mt-3 font-serif text-2xl font-black leading-tight transition group-hover:text-red-700 sm:text-3xl">
                  {sourceStories[0].title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-neutral-600">{sourceStories[0].description}</p>
                <span className="mt-5 inline-block text-xs font-black text-red-700">{text.discoverMore} →</span>
              </div>
            </Link>

            <div className="flex flex-col gap-5">
              {sourceStories.slice(1).map((story) => (
                <Link key={story.id} href="/sous-htime" className="group grid grid-cols-[120px_1fr] gap-4 border-b border-neutral-200 pb-5 sm:grid-cols-[145px_1fr]">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img src={story.image} alt={story.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black tracking-widest text-red-700">SOUS-HTIME</p>
                    <h3 className="mt-2 font-serif text-base font-bold leading-snug transition group-hover:text-red-700 sm:text-lg">{story.title}</h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-500">{story.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <Link href="/sous-htime" className="inline-block bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800">
              {text.allSources} →
            </Link>
          </div>
        </div>
      </section>

      {/* PREZANTASYON HTIME */}
      <section className="bg-white px-5 py-16">
        <div className="mx-auto max-w-4xl border-y-2 border-red-700 py-10 text-center">
          <h2 className="font-serif text-3xl font-black sm:text-4xl">{text.welcomeHTIME}</h2>
          <p className="mt-5 text-base leading-8 text-neutral-600 sm:text-lg">{text.presentation}</p>
          <p className="mt-6 text-sm font-black tracking-widest text-red-700">{t.slogan.toUpperCase()}</p>
        </div>
      </section>

      {/* FOOTER MODÈL C */}
      <footer className="border-t-4 border-red-700 bg-white text-neutral-800">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="text-4xl font-black tracking-tighter text-red-700">
              HTIME<span className="text-neutral-950">.</span>
            </Link>
            <p className="mt-3 text-xs font-bold tracking-widest text-neutral-500">{t.slogan.toUpperCase()}</p>
            <p className="mt-4 max-w-xs text-sm leading-7 text-neutral-600">{t.mission}</p>

            <div className="mt-6 flex items-center gap-3">
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full bg-red-700 text-sm font-black text-white transition hover:bg-red-800">f</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-red-700 text-sm font-black text-white transition hover:bg-red-800">ig</a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube" className="flex h-10 w-10 items-center justify-center rounded-full bg-red-700 text-sm font-black text-white transition hover:bg-red-800">▶</a>
              <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok" className="flex h-10 w-10 items-center justify-center rounded-full bg-red-700 text-sm font-black text-white transition hover:bg-red-800">♪</a>
            </div>
          </div>

          <div>
            <h3 className="border-b border-red-200 pb-3 text-sm font-black tracking-wider">{text.footerSections}</h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-600">
              {translatedNavigation.slice(0, 7).map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="transition hover:text-red-700">{item.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="border-b border-red-200 pb-3 text-sm font-black tracking-wider">
              {language === "ht" ? "PLIS SEKSYON" : language === "fr" ? "AUTRES RUBRIQUES" : "MORE SECTIONS"}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-600">
              {translatedNavigation.slice(7).map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="transition hover:text-red-700">{item.name}</Link>
                </li>
              ))}
              <li><Link href="/kontak" className="transition hover:text-red-700">{text.footerContact}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="border-b border-red-200 pb-3 text-sm font-black tracking-wider">{text.footerLanguage}</h3>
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

            <h3 className="mt-7 border-b border-red-200 pb-3 text-sm font-black tracking-wider">{text.footerContact}</h3>
            <Link href="/kontak" className="mt-4 inline-block text-sm font-bold text-red-700 hover:text-red-900">
              {text.footerContact} HTIME →
            </Link>
          </div>
        </div>

        <div className="border-t border-neutral-200 bg-neutral-50 px-5 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center text-xs text-neutral-500 sm:flex-row sm:text-left">
            <p>© 2026 HTIME. {text.copyright}</p>
            <div className="flex flex-wrap justify-center gap-5">
              <Link href="/kontak" className="hover:text-red-700">{text.privacy}</Link>
              <Link href="/kontak" className="hover:text-red-700">{text.terms}</Link>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}


