"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../language-provider";
import { getTranslations } from "../../lib/translation";
import { useTheme } from "../theme-provider";

type Language = "ht" | "fr" | "en";

type CultureArticle = {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  image: string | null;
  author: string | null;
  category: string | null;
  status: string;
  created_at: string;
  title_fr?: string | null;
  description_fr?: string | null;
  title_en?: string | null;
  description_en?: string | null;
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
    pageTitle: "KILTI",
    subtitle:
      "Dekouvri richès kilti ayisyen an atravè mizik, atizay, literati, tradisyon ak patrimwàn.",
    eyebrow: "KILTI AYISYÈN",
    heroTitle: "Kilti nou se memwa nou, se idantite nou.",
    heroDescription:
      "HTIME mete limyè sou kreyatè, tradisyon ak ekspresyon kiltirèl ki fè Ayiti viv.",
    latest: "DÈNYE NAN KILTI",
    search: "Chèche yon atik kilti...",
    all: "TOUT",
    results: "atik jwenn",
    loading: "N ap chaje atik kilti yo...",
    empty: "Pa gen atik kilti ki pibliye pou kounye a.",
    emptySearch: "Pa gen atik ki koresponn ak rechèch ou a.",
    emptyDescription:
      "Lè nouvo atik kilti pibliye, w ap jwenn yo nan seksyon sa a.",
    reset: "Reyajiste rechèch la",
    noImage: "Pa gen imaj disponib",
    author: "Pa",
    readMore: "Dekouvri atik la",
    mission: "Fòme, Enfòme epi Enspire.",
    haiti: "AYITI",
    footerSections: "SEKSYON HTIME",
    footerMore: "PLIS ENFÒMASYON",
    footerContact: "Kontakte HTIME",
    footerLanguage: "LANG",
    copyright: "Tout dwa rezève.",
    privacy: "Konfidansyalite",
    terms: "Kondisyon itilizasyon",
    error: "Nou pa kapab chaje atik kilti yo. Tanpri eseye ankò.",
  },
  fr: {
    pageTitle: "CULTURE",
    subtitle:
      "Découvrez la richesse de la culture haïtienne à travers la musique, l'art, la littérature, les traditions et le patrimoine.",
    eyebrow: "CULTURE HAÏTIENNE",
    heroTitle: "Notre culture est notre mémoire et notre identité.",
    heroDescription:
      "HTIME met en lumière les créateurs, les traditions et les expressions culturelles qui font vivre Haïti.",
    latest: "DERNIÈRES PUBLICATIONS CULTURELLES",
    search: "Rechercher un article culturel...",
    all: "TOUT",
    results: "articles trouvés",
    loading: "Chargement des articles culturels...",
    empty: "Aucun article culturel n'est publié pour le moment.",
    emptySearch: "Aucun article ne correspond à votre recherche.",
    emptyDescription:
      "Les nouveaux articles culturels apparaîtront dans cette section dès leur publication.",
    reset: "Réinitialiser la recherche",
    noImage: "Aucune image disponible",
    author: "Par",
    readMore: "Découvrir l'article",
    mission: "Former, Informer et Inspirer.",
    haiti: "HAÏTI",
    footerSections: "SECTIONS HTIME",
    footerMore: "PLUS D'INFORMATIONS",
    footerContact: "Contacter HTIME",
    footerLanguage: "LANGUE",
    copyright: "Tous droits réservés.",
    privacy: "Confidentialité",
    terms: "Conditions d'utilisation",
    error: "Impossible de charger les articles culturels. Veuillez réessayer.",
  },
  en: {
    pageTitle: "CULTURE",
    subtitle:
      "Discover the richness of Haitian culture through music, art, literature, traditions and heritage.",
    eyebrow: "HAITIAN CULTURE",
    heroTitle: "Our culture is our memory and our identity.",
    heroDescription:
      "HTIME highlights the creators, traditions and cultural expressions that keep Haiti alive.",
    latest: "LATEST IN CULTURE",
    search: "Search cultural articles...",
    all: "ALL",
    results: "articles found",
    loading: "Loading cultural articles...",
    empty: "No cultural articles have been published yet.",
    emptySearch: "No articles match your search.",
    emptyDescription:
      "New cultural articles will appear in this section when published.",
    reset: "Reset search",
    noImage: "No image available",
    author: "By",
    readMore: "Discover the article",
    mission: "Educate, Inform and Inspire.",
    haiti: "HAITI",
    footerSections: "HTIME SECTIONS",
    footerMore: "MORE INFORMATION",
    footerContact: "Contact HTIME",
    footerLanguage: "LANGUAGE",
    copyright: "All rights reserved.",
    privacy: "Privacy",
    terms: "Terms of use",
    error: "Unable to load cultural articles. Please try again.",
  },
};

function getArticleTitle(article: CultureArticle, language: Language) {
  if (language === "fr") {
    return article.title_fr || article.title;
  }

  if (language === "en") {
    return article.title_en || article.title;
  }

  return article.title;
}

function getArticleDescription(
  article: CultureArticle,
  language: Language
) {
  if (language === "fr") {
    return article.description_fr || article.description || "";
  }

  if (language === "en") {
    return article.description_en || article.description || "";
  }

  return article.description || "";
}

function formatDate(value: string, language: Language) {
  if (!value) return "";

  const locale =
    language === "fr"
      ? "fr-FR"
      : language === "en"
        ? "en-US"
        : "ht-HT";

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
  const normalized = category.trim().toLocaleLowerCase();

  const categories: Record<string, Record<Language, string>> = {
    mizik: { ht: "MIZIK", fr: "MUSIQUE", en: "MUSIC" },
    atizay: { ht: "ATIZAY", fr: "ART", en: "ART" },
    literati: { ht: "LITERATI", fr: "LITTÉRATURE", en: "LITERATURE" },
    dans: { ht: "DANS", fr: "DANSE", en: "DANCE" },
    tradisyon: { ht: "TRADISYON", fr: "TRADITIONS", en: "TRADITIONS" },
    gastronomi: { ht: "GASTRONOMI", fr: "GASTRONOMIE", en: "GASTRONOMY" },
    "patrimwàn": { ht: "PATRIMWÀN", fr: "PATRIMOINE", en: "HERITAGE" },
    sinema: { ht: "SINEMA", fr: "CINÉMA", en: "CINEMA" },
    "evènman kiltirèl": {
      ht: "EVÈNMAN KILTIRÈL",
      fr: "ÉVÉNEMENTS CULTURELS",
      en: "CULTURAL EVENTS",
    },
    festival: { ht: "FESTIVAL", fr: "FESTIVALS", en: "FESTIVALS" },
  };

  return categories[normalized]?.[language] || category.toLocaleUpperCase();
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="h-6 w-6"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="h-6 w-6"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export default function CulturePage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = getTranslations(language);
  const text = labels[language];

  const [articles, setArticles] = useState<CultureArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState({ date: "", time: "" });
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const isDark = theme === "dark";

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: String(t[item.key as keyof typeof t]).toUpperCase(),
  }));

  useEffect(() => {
    let cancelled = false;

    async function loadArticles() {
      setLoading(true);
      setLoadError(false);

      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("culture_articles")
          .select("*")
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (!cancelled) {
          setArticles((data || []) as CultureArticle[]);
        }
      } catch (error) {
        console.error("Erè pandan chajman atik kilti:", error);

        if (!cancelled) {
          setLoadError(true);
          setArticles([]);
        }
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
    function updateClock() {
      const now = new Date();

      const locale =
        language === "fr"
          ? "fr-FR"
          : language === "en"
            ? "en-US"
            : "ht-HT";

      setDateTime({
        date: new Intl.DateTimeFormat(locale, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "America/Port-au-Prince",
        }).format(now),
        time: new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: "America/Port-au-Prince",
        }).format(now),
      });
    }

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
        activeCategory === "TOUT" ||
        article.category === activeCategory;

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

  function resetSearch() {
    setSearch("");
    setActiveCategory("TOUT");
  }

  return (
    <main
      className={`min-h-screen overflow-x-hidden ${
        isDark
          ? "bg-neutral-950 text-neutral-100"
          : "bg-white text-neutral-900"
      }`}
    >




      <section className="mx-auto max-w-7xl px-5 pb-8 pt-10">
        <div className="border-b-4 border-red-700 pb-6">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-red-700">
            HTIME / {text.pageTitle}
          </p>

          <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
            {text.pageTitle}
          </h2>

          <p
            className={`mt-4 max-w-3xl text-base leading-8 ${
              isDark ? "text-neutral-400" : "text-neutral-600"
            }`}
          >
            {text.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12">
        <div className="grid overflow-hidden rounded-2xl bg-neutral-950 md:grid-cols-2">
          <div className="flex flex-col justify-center px-7 py-10 text-white sm:px-10 md:py-14">
            <p className="mb-5 text-xs font-black uppercase tracking-[0.25em] text-red-400">
              {text.eyebrow} / IDANTITE / ERITAJ
            </p>

            <h3 className="max-w-xl text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
              {text.heroTitle}
            </h3>

            <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-300 sm:text-base">
              {text.heroDescription}
            </p>

            <div className="mt-8 h-1 w-16 bg-red-600" />
          </div>

          <div className="relative min-h-64 bg-neutral-900 md:min-h-[390px]">
            <img
              src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200"
              alt={text.eyebrow}
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/60 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-red-700">
              HTIME / CULTURE
            </p>
            <h2 className="text-2xl font-black sm:text-3xl">
              {text.latest}
            </h2>
            <p className={`mt-2 text-sm ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>
              {filteredArticles.length} {text.results}
            </p>
          </div>

          <div className="relative w-full lg:max-w-md">
            <span
              className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                isDark ? "text-neutral-500" : "text-neutral-400"
              }`}
            >
              <SearchIcon />
            </span>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={text.search}
              aria-label={text.search}
              className={`w-full rounded-lg border py-3 pl-12 pr-4 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/10 ${
                isDark
                  ? "border-neutral-700 bg-neutral-900 text-white placeholder:text-neutral-500"
                  : "border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400"
              }`}
            />
          </div>
        </div>

        <div className="mb-9 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`rounded-full px-4 py-2 text-xs font-black tracking-wide transition ${
                activeCategory === category
                  ? "bg-red-700 text-white"
                  : isDark
                    ? "border border-neutral-700 text-neutral-300 hover:border-red-600 hover:text-red-400"
                    : "border border-neutral-300 text-neutral-700 hover:border-red-600 hover:text-red-700"
              }`}
            >
              {category === "TOUT"
                ? text.all
                : getCategoryName(category, language)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className={`py-20 text-center text-sm ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>
            {text.loading}
          </div>
        ) : loadError ? (
          <div className={`rounded-xl border px-5 py-16 text-center ${
            isDark
              ? "border-red-900 bg-neutral-900"
              : "border-red-200 bg-red-50"
          }`}>
            <h3 className="text-xl font-bold">{text.error}</h3>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 font-bold text-red-700 hover:underline"
            >
              {text.reset}
            </button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className={`rounded-xl border px-5 py-16 text-center ${
            isDark
              ? "border-neutral-800 bg-neutral-900"
              : "border-neutral-200 bg-neutral-50"
          }`}>
            <h3 className="text-xl font-bold">
              {search || activeCategory !== "TOUT"
                ? text.emptySearch
                : text.empty}
            </h3>

            <p className={`mx-auto mt-3 max-w-xl text-sm leading-7 ${
              isDark ? "text-neutral-400" : "text-neutral-500"
            }`}>
              {text.emptyDescription}
            </p>

            {(search || activeCategory !== "TOUT") && (
              <button
                type="button"
                onClick={resetSearch}
                className="mt-5 font-bold text-red-700 hover:underline"
              >
                {text.reset}
              </button>
            )}
          </div>
        ) : (
          <>
            {featuredArticle && (
              <article className={`mb-9 grid overflow-hidden rounded-xl border ${
                isDark
                  ? "border-neutral-800 bg-neutral-900"
                  : "border-neutral-200 bg-white"
              } md:grid-cols-2`}>
                <div className="relative min-h-64 bg-neutral-900 md:min-h-[390px]">
                  {featuredArticle.image ? (
                    <img
                      src={featuredArticle.image}
                      alt={getArticleTitle(featuredArticle, language)}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-sm text-neutral-400">
                      {text.noImage}
                    </div>
                  )}

                  <span className="absolute bottom-4 left-4 rounded bg-red-700 px-3 py-2 text-xs font-black text-white">
                    {getCategoryName(featuredArticle.category || "KILTI", language)}
                  </span>
                </div>

                <div className="flex flex-col justify-center p-7 sm:p-10">
                  <p className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-red-700">
                    {text.eyebrow}
                  </p>

                  <h3 className="text-2xl font-black leading-tight sm:text-3xl">
                    {getArticleTitle(featuredArticle, language)}
                  </h3>

                  <p className={`mt-5 text-sm leading-7 ${
                    isDark ? "text-neutral-400" : "text-neutral-600"
                  }`}>
                    {getArticleDescription(featuredArticle, language)}
                  </p>

                  <div className={`mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-5 text-xs ${
                    isDark
                      ? "border-neutral-800 text-neutral-400"
                      : "border-neutral-200 text-neutral-500"
                  }`}>
                    {featuredArticle.author && (
                      <span>{text.author} {featuredArticle.author}</span>
                    )}
                    <span>{formatDate(featuredArticle.created_at, language)}</span>
                  </div>
                </div>
              </article>
            )}

            {remainingArticles.length > 0 && (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {remainingArticles.map((article) => (
                  <article
                    key={article.id}
                    className={`group overflow-hidden rounded-xl border transition hover:-translate-y-1 hover:shadow-xl ${
                      isDark
                        ? "border-neutral-800 bg-neutral-900 hover:border-neutral-700"
                        : "border-neutral-200 bg-white hover:border-neutral-300"
                    }`}
                  >
                    <div className="relative h-56 overflow-hidden bg-neutral-900">
                      {article.image ? (
                        <img
                          src={article.image}
                          alt={getArticleTitle(article, language)}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                          {text.noImage}
                        </div>
                      )}

                      <span className="absolute bottom-3 left-3 rounded bg-red-700 px-3 py-1.5 text-[10px] font-black text-white">
                        {getCategoryName(article.category || "KILTI", language)}
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-red-700">
                        {text.eyebrow}
                      </p>

                      <h3 className="text-xl font-black leading-snug">
                        {getArticleTitle(article, language)}
                      </h3>

                      <p className={`mt-3 line-clamp-3 text-sm leading-6 ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}>
                        {getArticleDescription(article, language)}
                      </p>

                      <div className={`mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs ${
                        isDark
                          ? "border-neutral-800 text-neutral-500"
                          : "border-neutral-100 text-neutral-500"
                      }`}>
                        {article.author && (
                          <span>{text.author} {article.author}</span>
                        )}
                        <span>{formatDate(article.created_at, language)}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>


    </main>
  );
}