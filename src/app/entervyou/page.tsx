"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../language-provider";
import { getTranslations } from "../../lib/translation";
import { useTheme } from "../theme-provider";

type Interview = {
  id: string;
  title: string;
  guest_name: string;
  description: string | null;
  guest_photo: string | null;
  video_url: string | null;
  category: string | null;
  status: "draft" | "published";
  created_at: string;
};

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

const labels = {
  ht: {
    page: "ENTÈVYOU",
    eyebrow: "PAWÒL, EKSPERYANS AK TEMWAYAJ",
    intro: "Dekouvri moun, lide ak eksperyans k ap fè diferans.",
    introText:
      "HTIME bay pèsonalite, espesyalis, antreprenè ak sitwayen yon espas pou pataje istwa yo, refleksyon yo ak vizyon yo sou Ayiti ak sou mond lan.",
    latest: "DÈNYE ENTÈVYOU YO",
    latestText: "Dekouvri dènye konvèsasyon nou pibliye yo.",
    search: "Chèche yon entèvyou, yon envite oswa yon sijè...",
    all: "Tout kategori",
    loading: "N ap chaje entèvyou yo...",
    empty: "Pa gen entèvyou ki disponib pou kounye a.",
    noResults: "Nou pa jwenn okenn entèvyou ki koresponn ak rechèch ou a.",
    guest: "Envite",
    watch: "GADE ENTÈVYOU A",
    noVideo: "Videyo a poko disponib",
    date: "Dat piblikasyon",
    clear: "Reyajiste rechèch la",
    error: "Nou pa kapab chaje entèvyou yo pou kounye a. Tanpri eseye ankò.",
    retry: "Eseye ankò",
    about: "Konsènan HTIME",
    mission: "Fòme, Enfòme epi Enspire",
    sections: "SEKSYON HTIME",
    more: "PLIS SEKSYON",
    language: "LANG",
    contact: "Kontakte nou",
    privacy: "Konfidansyalite",
    terms: "Kondisyon itilizasyon",
    copyright: "Tout dwa rezève.",
    home: "Akèy",
    menuOpen: "Louvri meni navigasyon an",
    menuClose: "Fèmen meni navigasyon an",
    light: "Aktive mòd klè",
    dark: "Aktive mòd nwa",
  },
  fr: {
    page: "INTERVIEWS",
    eyebrow: "PAROLES, EXPÉRIENCES ET TÉMOIGNAGES",
    intro: "Découvrez des personnes, des idées et des expériences qui font la différence.",
    introText:
      "HTIME donne aux personnalités, spécialistes, entrepreneurs et citoyens un espace pour partager leurs histoires, leurs réflexions et leur vision d’Haïti et du monde.",
    latest: "DERNIÈRES INTERVIEWS",
    latestText: "Découvrez nos dernières conversations publiées.",
    search: "Rechercher une interview, un invité ou un sujet...",
    all: "Toutes les catégories",
    loading: "Chargement des interviews...",
    empty: "Aucune interview disponible pour le moment.",
    noResults: "Aucune interview ne correspond à votre recherche.",
    guest: "Invité",
    watch: "REGARDER L’INTERVIEW",
    noVideo: "Vidéo non disponible",
    date: "Date de publication",
    clear: "Réinitialiser la recherche",
    error: "Impossible de charger les interviews. Veuillez réessayer.",
    retry: "Réessayer",
    about: "À propos de HTIME",
    mission: "Former, Informer et Inspirer",
    sections: "SECTIONS HTIME",
    more: "AUTRES RUBRIQUES",
    language: "LANGUE",
    contact: "Nous contacter",
    privacy: "Confidentialité",
    terms: "Conditions d’utilisation",
    copyright: "Tous droits réservés.",
    home: "Accueil",
    menuOpen: "Ouvrir le menu de navigation",
    menuClose: "Fermer le menu de navigation",
    light: "Activer le mode clair",
    dark: "Activer le mode sombre",
  },
  en: {
    page: "INTERVIEWS",
    eyebrow: "VOICES, EXPERIENCES AND TESTIMONIES",
    intro: "Discover people, ideas and experiences making a difference.",
    introText:
      "HTIME gives public figures, specialists, entrepreneurs and citizens a space to share their stories, reflections and vision for Haiti and the world.",
    latest: "LATEST INTERVIEWS",
    latestText: "Discover our latest published conversations.",
    search: "Search for an interview, guest or topic...",
    all: "All categories",
    loading: "Loading interviews...",
    empty: "No interviews are available at the moment.",
    noResults: "No interviews match your search.",
    guest: "Guest",
    watch: "WATCH INTERVIEW",
    noVideo: "Video not available yet",
    date: "Publication date",
    clear: "Reset search",
    error: "Unable to load interviews. Please try again.",
    retry: "Try again",
    about: "About HTIME",
    mission: "Educate, Inform and Inspire",
    sections: "HTIME SECTIONS",
    more: "MORE SECTIONS",
    language: "LANGUAGE",
    contact: "Contact us",
    privacy: "Privacy",
    terms: "Terms of use",
    copyright: "All rights reserved.",
    home: "Home",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    light: "Enable light mode",
    dark: "Enable dark mode",
  },
};

function formatDate(date: string, language: Language) {
  const locale =
    language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT";

  return new Date(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function InterviewsPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = getTranslations(language);
  const text = labels[language];

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);

  async function loadInterviews() {
    setLoading(true);
    setLoadError(false);

    const supabase = createClient();

    const { data, error } = await supabase
      .from("interviews")
      .select(
        "id,title,guest_name,description,guest_photo,video_url,category,status,created_at"
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erè pandan chajman entèvyou yo:", error);
      setInterviews([]);
      setLoadError(true);
    } else {
      setInterviews((data || []) as Interview[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadInterviews();
  }, []);

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: t[item.key as keyof typeof t].toUpperCase(),
  }));

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        interviews
          .map((interview) => interview.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [interviews]);

  const filteredInterviews = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    return interviews.filter((interview) => {
      const matchesCategory =
        selectedCategory === "all" ||
        interview.category === selectedCategory;

      const searchableText = [
        interview.title,
        interview.guest_name,
        interview.description || "",
        interview.category || "",
      ]
        .join(" ")
        .toLocaleLowerCase();

      return matchesCategory && (!term || searchableText.includes(term));
    });
  }, [interviews, search, selectedCategory]);

  const featuredInterview = filteredInterviews[0];

  return (
    <main className="min-h-screen bg-white text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">


      <section className="relative overflow-hidden bg-neutral-950">
        <div className="absolute inset-0">
          {featuredInterview?.guest_photo ? (
            <img
              src={featuredInterview.guest_photo}
              alt=""
              className="h-full w-full object-cover opacity-25"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-neutral-800 via-neutral-950 to-red-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-neutral-950/50" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="max-w-3xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-1 w-12 bg-red-600" />
              <p className="text-xs font-black tracking-[0.22em] text-red-400">
                {text.eyebrow}
              </p>
            </div>

            <h2 className="font-serif text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              {text.intro}
            </h2>

            <p className="mt-6 max-w-2xl text-sm leading-8 text-neutral-300 sm:text-base">
              {text.introText}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#dènye-entèvyou"
                className="inline-flex items-center justify-center bg-red-700 px-6 py-3 text-xs font-black tracking-wider text-white transition hover:bg-red-800"
              >
                {text.latest}
              </a>
              <span className="text-xs font-bold tracking-widest text-neutral-400">
                HTIME · {t.slogan.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="hidden lg:block">
            {featuredInterview?.guest_photo ? (
              <div className="ml-auto aspect-[4/5] max-w-sm overflow-hidden border border-white/20 shadow-2xl">
                <img
                  src={featuredInterview.guest_photo}
                  alt={featuredInterview.guest_name}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="ml-auto flex aspect-[4/5] max-w-sm items-center justify-center border border-white/20 bg-white/5">
                <span className="text-8xl font-black text-white/10">H</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        id="dènye-entèvyou"
        className="mx-auto max-w-7xl scroll-mt-28 px-5 py-14 sm:py-16"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black tracking-[0.2em] text-red-700">
              HTIME ORIGINAL
            </p>
            <h2 className="mt-3 font-serif text-3xl font-black sm:text-4xl">
              {text.latest}
            </h2>
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
              {text.latestText}
            </p>
          </div>

          <p className="text-xs font-bold tracking-widest text-neutral-500">
            {interviews.length} {language === "ht" ? "ENTÈVYOU" : language === "fr" ? "INTERVIEWS" : "INTERVIEWS"}
          </p>
        </div>

        <div className="mb-9 grid gap-3 md:grid-cols-[1fr_260px]">
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={text.search}
              aria-label={text.search}
              className="h-12 w-full border border-neutral-300 bg-white pl-12 pr-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-red-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            aria-label={text.all}
            className="h-12 w-full border border-neutral-300 bg-white px-4 text-sm outline-none focus:border-red-700 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
          >
            <option value="all">{text.all}</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-red-700" />
            <p className="mt-5 text-sm text-neutral-500">{text.loading}</p>
          </div>
        ) : loadError ? (
          <div className="border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900 dark:bg-red-950/30">
            <p className="text-sm text-red-800 dark:text-red-300">{text.error}</p>
            <button
              type="button"
              onClick={loadInterviews}
              className="mt-5 bg-red-700 px-6 py-3 text-xs font-black text-white transition hover:bg-red-800"
            >
              {text.retry}
            </button>
          </div>
        ) : interviews.length === 0 ? (
          <div className="border border-neutral-200 bg-neutral-50 px-6 py-16 text-center dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-950">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m10 9 5 3-5 3z" />
              </svg>
            </div>
            <h3 className="mt-5 font-serif text-2xl font-bold">{text.empty}</h3>
            <p className="mt-3 text-sm text-neutral-500">
              HTIME · {t.slogan}
            </p>
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="border border-neutral-200 bg-neutral-50 px-6 py-16 text-center dark:border-neutral-800 dark:bg-neutral-900">
            <h3 className="font-serif text-2xl font-bold">{text.noResults}</h3>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("all");
              }}
              className="mt-5 text-xs font-black tracking-wider text-red-700 underline underline-offset-4"
            >
              {text.clear}
            </button>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredInterviews.map((interview, index) => (
              <article
                key={interview.id}
                className="group flex h-full flex-col overflow-hidden border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-red-900"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-neutral-200 dark:bg-neutral-800">
                  {interview.guest_photo ? (
                    <img
                      src={interview.guest_photo}
                      alt={interview.guest_name}
                      loading={index > 2 ? "lazy" : "eager"}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-800 to-red-950">
                      <span className="text-7xl font-black text-white/30">H</span>
                    </div>
                  )}

                  <span className="absolute left-4 top-4 bg-red-700 px-3 py-2 text-[10px] font-black tracking-widest text-white">
                    ENTÈVYOU
                  </span>

                  {interview.category && (
                    <span className="absolute bottom-4 left-4 bg-black/70 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                      {interview.category}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                    {text.date}: {formatDate(interview.created_at, language)}
                  </p>

                  <h3 className="mt-3 font-serif text-xl font-black leading-snug transition group-hover:text-red-700">
                    {interview.title}
                  </h3>

                  <p className="mt-3 text-xs font-black uppercase tracking-wider text-red-700">
                    {text.guest}: {interview.guest_name}
                  </p>

                  {interview.description && (
                    <p className="mt-4 line-clamp-4 flex-1 text-sm leading-7 text-neutral-600 dark:text-neutral-400">
                      {interview.description}
                    </p>
                  )}

                  <div className="mt-6 border-t border-neutral-100 pt-5 dark:border-neutral-800">
                    {interview.video_url ? (
                      <a
                        href={interview.video_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-3 bg-red-700 px-5 py-3.5 text-center text-xs font-black tracking-wider text-white transition hover:bg-red-800"
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                        {text.watch}
                      </a>
                    ) : (
                      <p className="py-3 text-center text-xs font-semibold text-neutral-400">
                        {text.noVideo}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-neutral-200 bg-neutral-50 px-5 py-14 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mx-auto max-w-4xl border-y-2 border-red-700 py-10 text-center">
          <h2 className="font-serif text-3xl font-black sm:text-4xl">
            {text.about}
          </h2>
          <p className="mt-5 text-base leading-8 text-neutral-600 dark:text-neutral-300">
            {text.introText}
          </p>
          <p className="mt-6 text-sm font-black tracking-widest text-red-700">
            {text.mission.toUpperCase()}
          </p>
        </div>
      </section>


    </main>
  );
}