"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../language-provider";
import { getTranslations } from "../../lib/translation";
import { useTheme } from "../theme-provider";

type Language = "ht" | "fr" | "en";

type Article = {
  id: string;
  title: string;
  slug: string;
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


function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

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
    pageTitle: "AKTYALITE",
    subtitle: "Enfòmasyon, analiz ak repòtaj sou Ayiti ak sou lemonn.",
    latest: "DÈNYE NOUVÈL YO",
    featured: "GWO ATIK JOUNEN AN",
    all: "TOUT",
    search: "Chèche yon nouvèl...",
    searchButton: "CHÈCHE",
    read: "LI ATIK LA",
    author: "Pa",
    loading: "N ap chaje dènye nouvèl yo...",
    empty: "Pa gen atik ki koresponn",
    emptyDescription: "Eseye yon lòt mo oswa chwazi yon lòt kategori.",
    reset: "Reyajiste rechèch la",
    noImage: "Pa gen imaj disponib",
    results: "atik jwenn",
    footerSections: "SEKSYON HTIME",
    footerMore: "PLIS ENFÒMASYON",
    footerContact: "Kontakte HTIME",
    footerLanguage: "LANG",
    copyright: "Tout dwa rezève.",
    privacy: "Konfidansyalite",
    terms: "Kondisyon itilizasyon",
    haiti: "AYITI",
    mission: "Fòme, Enfòme epi Enspire.",
  },
  fr: {
    pageTitle: "ACTUALITÉS",
    subtitle: "Informations, analyses et reportages sur Haïti et le monde.",
    latest: "DERNIÈRES ACTUALITÉS",
    featured: "À LA UNE",
    all: "TOUT",
    search: "Rechercher une actualité...",
    searchButton: "RECHERCHER",
    read: "LIRE L'ARTICLE",
    author: "Par",
    loading: "Chargement des dernières actualités...",
    empty: "Aucun article correspondant",
    emptyDescription: "Essayez un autre mot ou choisissez une autre catégorie.",
    reset: "Réinitialiser la recherche",
    noImage: "Aucune image disponible",
    results: "articles trouvés",
    footerSections: "SECTIONS HTIME",
    footerMore: "PLUS D'INFORMATIONS",
    footerContact: "Contacter HTIME",
    footerLanguage: "LANGUE",
    copyright: "Tous droits réservés.",
    privacy: "Confidentialité",
    terms: "Conditions d'utilisation",
    haiti: "HAÏTI",
    mission: "Former, Informer et Inspirer.",
  },
  en: {
    pageTitle: "NEWS",
    subtitle: "Information, analysis and reports about Haiti and the world.",
    latest: "LATEST NEWS",
    featured: "TOP STORY",
    all: "ALL",
    search: "Search for news...",
    searchButton: "SEARCH",
    read: "READ ARTICLE",
    author: "By",
    loading: "Loading the latest news...",
    empty: "No matching articles",
    emptyDescription: "Try another search term or choose another category.",
    reset: "Reset search",
    noImage: "No image available",
    results: "articles found",
    footerSections: "HTIME SECTIONS",
    footerMore: "MORE INFORMATION",
    footerContact: "Contact HTIME",
    footerLanguage: "LANGUAGE",
    copyright: "All rights reserved.",
    privacy: "Privacy",
    terms: "Terms of use",
    haiti: "HAITI",
    mission: "Educate, Inform and Inspire.",
  },
};

function getArticleTitle(article: Article, language: Language) {
  if (language === "fr") return article.title_fr || article.title;
  if (language === "en") return article.title_en || article.title;
  return article.title;
}

function getArticleDescription(article: Article, language: Language) {
  if (language === "fr") {
    return article.description_fr || article.description || "";
  }

  if (language === "en") {
    return article.description_en || article.description || "";
  }

  return article.description || "";
}

function formatDate(value: string, language: Language) {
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

function getCategoryName(category: string, language: Language) {
  const normalized = category.toUpperCase();

  const translations: Record<string, Record<Language, string>> = {
    AYITI: { ht: "AYITI", fr: "HAÏTI", en: "HAITI" },
    INTERNATIONAL: {
      ht: "ENTÈNASYONAL",
      fr: "INTERNATIONAL",
      en: "INTERNATIONAL",
    },
    ENTÈNASYONAL: {
      ht: "ENTÈNASYONAL",
      fr: "INTERNATIONAL",
      en: "INTERNATIONAL",
    },
    KILTI: { ht: "KILTI", fr: "CULTURE", en: "CULTURE" },
    ESPÒ: { ht: "ESPÒ", fr: "SPORT", en: "SPORTS" },
    SPORT: { ht: "ESPÒ", fr: "SPORT", en: "SPORTS" },
    ESPORT: { ht: "ESPÒ", fr: "SPORT", en: "SPORTS" },
    POLITIK: { ht: "POLITIK", fr: "POLITIQUE", en: "POLITICS" },
    EKONOMI: { ht: "EKONOMI", fr: "ÉCONOMIE", en: "ECONOMY" },
    EDIKASYON: { ht: "EDIKASYON", fr: "ÉDUCATION", en: "EDUCATION" },
    TOURIS: { ht: "TOURIS", fr: "TOURISME", en: "TOURISM" },
    SANTE: { ht: "SANTE", fr: "SANTÉ", en: "HEALTH" },
    TEKNOLOJI: { ht: "TEKNOLOJI", fr: "TECHNOLOGIE", en: "TECHNOLOGY" },
  };

  return translations[normalized]?.[language] || category.toUpperCase();
}

export default function AllNewsPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = getTranslations(language);
  const text = labels[language];

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState({ date: "", time: "" });

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: String(t[item.key as keyof typeof t]).toUpperCase(),
  }));

  useEffect(() => {
    let cancelled = false;

    async function loadArticles() {
      setLoading(true);

      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("articles")
          .select(
            "id, title, slug, description, image_url, category, author, created_at, title_fr, description_fr, title_en, description_en"
          )
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Erè pandan chajman atik HTIME:", error);
          return;
        }

        if (!cancelled) {
          setArticles((data || []) as Article[]);
        }
      } catch (error) {
        console.error("Pwoblèm koneksyon ak Supabase:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadArticles();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();

      setDateTime({
        date: new Intl.DateTimeFormat(
          language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT",
          {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "America/Port-au-Prince",
          }
        ).format(now),
        time: new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: "America/Port-au-Prince",
        }).format(now),
      });
    };

    updateClock();
    const interval = window.setInterval(updateClock, 30000);

    return () => window.clearInterval(interval);
  }, [language]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        articles
          .map((article) => article.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    );

    return ["TOUT", ...unique];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return articles.filter((article) => {
      const categoryMatches =
        activeCategory === "TOUT" || article.category === activeCategory;

      const searchableText = [
        article.title,
        article.description || "",
        article.title_fr || "",
        article.description_fr || "",
        article.title_en || "",
        article.description_en || "",
        article.category || "",
        article.author || "",
      ]
        .join(" ")
        .toLocaleLowerCase();

      return categoryMatches && (!query || searchableText.includes(query));
    });
  }, [articles, activeCategory, search]);

  const featuredArticle = filteredArticles[0];
  const remainingArticles = filteredArticles.slice(1);

  const isDark = theme === "dark";

  return (
    <main
      className={`min-h-screen overflow-x-hidden ${
        isDark
          ? "bg-neutral-950 text-neutral-100"
          : "bg-white text-neutral-900"
      }`}
    >
      {/* BAR ENFÒMASYON */}


      {/* HEADER HTIME */}


      {/* TIT AKTYALITE */}
      <section className="mx-auto max-w-7xl px-5 pb-7 pt-10">
        <div className="border-b-4 border-red-700 pb-5">
          <p className="mb-2 text-xs font-black tracking-[0.25em] text-red-700">
            HTIME / {text.pageTitle}
          </p>

          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
                {text.pageTitle}
                <span className="text-red-700">.</span>
              </h2>
              <p className={`mt-3 max-w-2xl text-sm leading-7 ${
                isDark ? "text-neutral-400" : "text-neutral-600"
              }`}>
                {text.subtitle}
              </p>
            </div>

            <p className="text-xs font-bold text-neutral-500">
              {articles.length} {text.results}
            </p>
          </div>
        </div>
      </section>

      {/* RECHÈCH AK KATEGORI */}
      <section className="mx-auto max-w-7xl px-5 pb-8">
        <div className="flex flex-col gap-5">
          <form
            onSubmit={(event) => event.preventDefault()}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={text.search}
              aria-label={text.search}
              className={`min-h-12 flex-1 border px-4 text-sm outline-none transition focus:border-red-700 focus:ring-1 focus:ring-red-700 ${
                isDark
                  ? "border-neutral-700 bg-neutral-900 text-white placeholder:text-neutral-500"
                  : "border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400"
              }`}
            />

            <button
              type="submit"
              className="min-h-12 bg-red-700 px-7 text-xs font-black tracking-wider text-white transition hover:bg-red-800"
            >
              {text.searchButton}
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`border px-4 py-2 text-[11px] font-black tracking-wider transition ${
                  activeCategory === category
                    ? "border-red-700 bg-red-700 text-white"
                    : isDark
                      ? "border-neutral-700 text-neutral-300 hover:border-red-700 hover:text-red-400"
                      : "border-neutral-300 text-neutral-600 hover:border-red-700 hover:text-red-700"
                }`}
              >
                {category === "TOUT"
                  ? text.all
                  : getCategoryName(category, language)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* GWO ATIK AK LÒT NOUVÈL YO */}
      <section className="mx-auto max-w-7xl px-5 pb-16">
        {loading ? (
          <div className="py-24 text-center">
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-neutral-200 border-t-red-700" />
            <p className="text-sm text-neutral-500">{text.loading}</p>
          </div>
        ) : featuredArticle ? (
          <>
            <div className="mb-6 flex items-center gap-3">
              <span className="h-7 w-1.5 bg-red-700" />
              <h3 className="text-sm font-black tracking-[0.15em]">
                {text.featured}
              </h3>
            </div>

            <Link
              href={`/atik/${featuredArticle.slug}`}
              className={`group mb-12 grid overflow-hidden border transition hover:shadow-xl md:grid-cols-2 ${
                isDark
                  ? "border-neutral-800 bg-neutral-900"
                  : "border-neutral-200 bg-white"
              }`}
            >
              <div className="relative min-h-[260px] overflow-hidden bg-neutral-200 md:min-h-[420px]">
                {featuredArticle.image_url ? (
                  <img
                    src={featuredArticle.image_url}
                    alt={getArticleTitle(featuredArticle, language)}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] items-center justify-center bg-neutral-200 text-sm font-semibold text-neutral-500">
                    {text.noImage}
                  </div>
                )}

                <span className="absolute left-5 top-5 bg-red-700 px-4 py-2 text-[10px] font-black tracking-wider text-white">
                  {getCategoryName(featuredArticle.category || "AYITI", language)}
                </span>
              </div>

              <div className="flex flex-col justify-center p-7 sm:p-10">
                <p className="mb-4 text-xs font-bold uppercase tracking-widest text-red-700">
                  {formatDate(featuredArticle.created_at, language)}
                </p>

                <h3 className="text-2xl font-black leading-tight transition group-hover:text-red-700 sm:text-4xl">
                  {getArticleTitle(featuredArticle, language)}
                </h3>

                <p className={`mt-5 text-sm leading-7 ${
                  isDark ? "text-neutral-400" : "text-neutral-600"
                }`}>
                  {getArticleDescription(featuredArticle, language)}
                </p>

                {featuredArticle.author && (
                  <p className="mt-5 text-xs font-semibold text-neutral-500">
                    {text.author} {featuredArticle.author}
                  </p>
                )}

                <span className="mt-8 inline-flex w-fit items-center justify-center rounded-md bg-red-700 px-7 py-3.5 text-xs font-black tracking-wider text-white shadow-md transition duration-300 hover:bg-red-800 hover:shadow-lg">
                  {text.read}
                </span>
              </div>
            </Link>

            {remainingArticles.length > 0 && (
              <>
                <div className="mb-6 flex items-center justify-between border-b pb-4"
                  style={{ borderColor: isDark ? "#404040" : "#e5e5e5" }}
                >
                  <div className="flex items-center gap-3">
                    <span className="h-7 w-1.5 bg-red-700" />
                    <h3 className="text-sm font-black tracking-[0.15em]">
                      {text.latest}
                    </h3>
                  </div>
                  <span className="text-xs text-neutral-500">
                    {remainingArticles.length} {text.results}
                  </span>
                </div>

                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingArticles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/atik/${article.slug}`}
                      className={`group flex flex-col overflow-hidden border transition hover:-translate-y-1 hover:shadow-xl ${
                        isDark
                          ? "border-neutral-800 bg-neutral-900"
                          : "border-neutral-200 bg-white"
                      }`}
                    >
                      <div className="relative h-56 overflow-hidden bg-neutral-200">
                        {article.image_url ? (
                          <img
                            src={article.image_url}
                            alt={getArticleTitle(article, language)}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm font-semibold text-neutral-500">
                            {text.noImage}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <p className="mb-3 text-[10px] font-black tracking-widest text-red-700">
                          {getCategoryName(article.category || "AYITI", language)}
                        </p>

                        <h4 className="text-xl font-black leading-snug transition group-hover:text-red-700">
                          {getArticleTitle(article, language)}
                        </h4>

                        <p className={`mt-3 line-clamp-3 text-sm leading-6 ${
                          isDark ? "text-neutral-400" : "text-neutral-600"
                        }`}>
                          {getArticleDescription(article, language)}
                        </p>

                        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4 mt-5"
                          style={{ borderColor: isDark ? "#404040" : "#f0f0f0" }}
                        >
                          <span className="text-[11px] text-neutral-500">
                            {formatDate(article.created_at, language)}
                          </span>

                          <span className="inline-flex items-center justify-center rounded-md bg-red-700 px-5 py-2.5 text-xs font-black tracking-wider text-white shadow-sm transition duration-300 hover:bg-red-800 hover:shadow-md">
                            {text.read}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className={`border px-5 py-20 text-center ${
            isDark
              ? "border-neutral-800 bg-neutral-900"
              : "border-neutral-200 bg-neutral-50"
          }`}>
            <h3 className="text-2xl font-black">{text.empty}</h3>
            <p className="mt-3 text-sm text-neutral-500">
              {text.emptyDescription}
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("TOUT");
              }}
              className="mt-6 bg-red-700 px-6 py-3 text-xs font-black tracking-wider text-white transition hover:bg-red-800"
            >
              {text.reset}
            </button>
          </div>
        )}
      </section>

      {/* FOOTER HTIME */}

    </main>
  );
}
