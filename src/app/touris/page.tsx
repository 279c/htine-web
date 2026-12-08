"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "../language-provider";
import { getTranslations } from "../../lib/translation";
import { useTheme } from "../theme-provider";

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
] as const;

const destinations = [
  {
    id: 1,
    category: "SIT ISTORIK",
    title: "Citadelle Laferrière: yon trezò istorik",
    description:
      "Dekouvri youn nan pi gwo senbòl istwa ak patrimwàn Ayiti.",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
    location: "Nò, Ayiti",
  },
  {
    id: 2,
    category: "PLAJ",
    title: "Dekouvri bèl plaj peyi Dayiti",
    description:
      "Eksplore litoral ayisyen ak bèl peyizaj bò lanmè.",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",
    location: "Ayiti",
  },
  {
    id: 3,
    category: "LANATI",
    title: "Mòn ak peyizaj natirèl Ayiti",
    description:
      "Dekouvri richès natirèl, mòn ak bèl panoram peyi a.",
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200",
    location: "Ayiti",
  },
  {
    id: 4,
    category: "KILTI",
    title: "Dekouvri kilti ak tradisyon ayisyen",
    description:
      "Viv eksperyans kiltirèl ki fè idantite Ayiti espesyal.",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1200",
    location: "Ayiti",
  },
  {
    id: 5,
    category: "GASTRONOMI",
    title: "Gou ak espesyalite gastronomi ayisyen",
    description:
      "Dekouvri manje, gou ak espesyalite ki reprezante peyi a.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=1200",
    location: "Ayiti",
  },
  {
    id: 6,
    category: "VIL AK REJYON",
    title: "Vil ak komin pou dekouvri ann Ayiti",
    description:
      "Yon vwayaj nan divès rejyon ak komin peyi a.",
    image:
      "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200",
    location: "Ayiti",
  },
];

const categories = [
  "TOUT",
  "SIT ISTORIK",
  "PLAJ",
  "LANATI",
  "KILTI",
  "GASTRONOMI",
  "VIL AK REJYON",
];

const pageText = {
  ht: {
    pageTitle: "Touris",
    pageDescription:
      "Dekouvri bèlte Ayiti, sit istorik li yo, richès natirèl li ak eksperyans kiltirèl li.",
    heroLabel: "AYITI • DEKOUVÈT • EKSPERYANS",
    heroTitle: "Ayiti gen anpil bèl istwa ak kote pou dekouvri.",
    heroDescription:
      "HTIME envite ou dekouvri patrimwàn, lanati, kilti ak richès touristik peyi nou.",
    searchLabel: "Chèche yon destinasyon",
    searchPlaceholder:
      "Chèche yon vil, yon plaj oswa yon sit istorik...",
    discover: "Dekouvri Ayiti",
    destinations: "destinasyon",
    noResults: "Pa gen destinasyon ki koresponn",
    noResultsDescription:
      "Eseye yon lòt mo oswa chwazi yon lòt kategori.",
    reset: "Reyajiste rechèch la",
    all: "TOUT",
    footerSections: "SEKSYON NOU YO",
    footerLanguage: "LANG",
    footerContact: "KONTAK",
    footerMore: "PLIS SEKSYON",
    privacy: "RÈGLEMAN SOU VI PRIVE",
    terms: "KONDISYON ITILIZASYON",
    copyright: "Tout dwa rezève.",
    haiti: "AYITI",
    mission:
      "Fòme, Enfòme epi Enspire. Konekte Ayiti ak dyaspora a atravè enfòmasyon, kilti ak konesans.",
  },
  fr: {
    pageTitle: "Tourisme",
    pageDescription:
      "Découvrez la beauté d'Haïti, ses sites historiques, ses richesses naturelles et ses expériences culturelles.",
    heroLabel: "HAÏTI • DÉCOUVERTE • EXPÉRIENCE",
    heroTitle: "Haïti possède de nombreuses histoires et destinations à découvrir.",
    heroDescription:
      "HTIME vous invite à découvrir le patrimoine, la nature, la culture et les richesses touristiques de notre pays.",
    searchLabel: "Rechercher une destination",
    searchPlaceholder:
      "Rechercher une ville, une plage ou un site historique...",
    discover: "Découvrez Haïti",
    destinations: "destinations",
    noResults: "Aucune destination correspondante",
    noResultsDescription:
      "Essayez un autre mot ou choisissez une autre catégorie.",
    reset: "Réinitialiser la recherche",
    all: "TOUT",
    footerSections: "NOS RUBRIQUES",
    footerLanguage: "LANGUE",
    footerContact: "CONTACT",
    footerMore: "AUTRES RUBRIQUES",
    privacy: "POLITIQUE DE CONFIDENTIALITÉ",
    terms: "CONDITIONS D'UTILISATION",
    copyright: "Tous droits réservés.",
    haiti: "HAÏTI",
    mission:
      "Former, informer et inspirer. Connecter Haïti et sa diaspora à travers l'information, la culture et le savoir.",
  },
  en: {
    pageTitle: "Tourism",
    pageDescription:
      "Discover Haiti's beauty, historic sites, natural treasures and cultural experiences.",
    heroLabel: "HAITI • DISCOVERY • EXPERIENCE",
    heroTitle: "Haiti has many beautiful stories and destinations to discover.",
    heroDescription:
      "HTIME invites you to discover the heritage, nature, culture and tourism treasures of our country.",
    searchLabel: "Search for a destination",
    searchPlaceholder:
      "Search for a city, a beach or a historic site...",
    discover: "Discover Haiti",
    destinations: "destinations",
    noResults: "No matching destinations",
    noResultsDescription:
      "Try another word or choose another category.",
    reset: "Reset search",
    all: "ALL",
    footerSections: "OUR SECTIONS",
    footerLanguage: "LANGUAGE",
    footerContact: "CONTACT",
    footerMore: "MORE SECTIONS",
    privacy: "PRIVACY POLICY",
    terms: "TERMS OF USE",
    copyright: "All rights reserved.",
    haiti: "HAITI",
    mission:
      "Educate, inform and inspire. Connecting Haiti and its diaspora through information, culture and knowledge.",
  },
};

const categoryTranslations: Record<Language, Record<string, string>> = {
  ht: {
    "TOUT": "TOUT",
    "SIT ISTORIK": "SIT ISTORIK",
    "PLAJ": "PLAJ",
    "LANATI": "LANATI",
    "KILTI": "KILTI",
    "GASTRONOMI": "GASTRONOMI",
    "VIL AK REJYON": "VIL AK REJYON",
  },
  fr: {
    "TOUT": "TOUT",
    "SIT ISTORIK": "SITES HISTORIQUES",
    "PLAJ": "PLAGES",
    "LANATI": "NATURE",
    "KILTI": "CULTURE",
    "GASTRONOMI": "GASTRONOMIE",
    "VIL AK REJYON": "VILLES ET RÉGIONS",
  },
  en: {
    "TOUT": "ALL",
    "SIT ISTORIK": "HISTORIC SITES",
    "PLAJ": "BEACHES",
    "LANATI": "NATURE",
    "KILTI": "CULTURE",
    "GASTRONOMI": "GASTRONOMY",
    "VIL AK REJYON": "CITIES AND REGIONS",
  },
};

export default function TourismPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = getTranslations(language);
  const text = pageText[language];

  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState<{
    date: string;
    time: string;
  } | null>(null);
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: t[item.key as keyof typeof t].toUpperCase(),
  }));

  useEffect(() => {
    const updateClock = () => {
      const locale =
        language === "fr"
          ? "fr-FR"
          : language === "en"
            ? "en-US"
            : "ht-HT";

      const now = new Date();

      setDateTime({
        date: new Intl.DateTimeFormat(locale, {
          timeZone: "America/Port-au-Prince",
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(now),
        time: new Intl.DateTimeFormat(locale, {
          timeZone: "America/Port-au-Prince",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now),
      });
    };

    updateClock();
    const interval = setInterval(updateClock, 30000);

    return () => clearInterval(interval);
  }, [language]);

  const filteredDestinations = destinations.filter((item) => {
    const matchesCategory =
      activeCategory === "TOUT" ||
      item.category === activeCategory;

    const searchText = search.trim().toLocaleLowerCase();

    const matchesSearch =
      item.title.toLocaleLowerCase().includes(searchText) ||
      item.description.toLocaleLowerCase().includes(searchText) ||
      item.location.toLocaleLowerCase().includes(searchText) ||
      item.category.toLocaleLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-neutral-900">
      {/* BAR ENFÒMASYON */}


      {/* HEADER HTIME */}


      {/* KONTNI TOURIS */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-10 border-b-2 border-red-700 pb-6">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-700">
            HTIME — Konekte Ak Ayiti
          </p>

          <h2 className="text-4xl font-black md:text-5xl">
            {text.pageTitle}
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
            {text.pageDescription}
          </p>
        </div>

        <div className="mb-12 grid gap-6 overflow-hidden rounded-xl bg-neutral-950 md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 text-white md:p-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-400">
              {text.heroLabel}
            </p>

            <h3 className="text-3xl font-black leading-tight md:text-4xl">
              {text.heroTitle}
            </h3>

            <p className="mt-4 leading-7 text-neutral-300">
              {text.heroDescription}
            </p>
          </div>

          <div className="min-h-64">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200"
              alt="Peyizaj bò lanmè"
              className="h-full min-h-64 w-full object-cover"
            />
          </div>
        </div>

        <div className="mb-8">
          <label
            htmlFor="tourism-search"
            className="mb-2 block text-sm font-bold"
          >
            {text.searchLabel}
          </label>

          <input
            id="tourism-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={text.searchPlaceholder}
            className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                activeCategory === category
                  ? "bg-red-700 text-white"
                  : "border border-neutral-300 hover:border-red-700 hover:text-red-700"
              }`}
            >
              {categoryTranslations[language][category]}
            </button>
          ))}
        </div>

        <div className="mb-6 flex items-center justify-between gap-4">
          <h3 className="text-2xl font-black">
            {text.discover}
          </h3>

          <span className="text-sm text-neutral-500">
            {filteredDestinations.length} {text.destinations}
          </span>
        </div>

        {filteredDestinations.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-56 w-full object-cover"
                  />

                  <span className="absolute bottom-3 left-3 rounded bg-red-700 px-3 py-1 text-xs font-bold text-white">
                    {categoryTranslations[language][item.category]}
                  </span>
                </div>

                <div className="p-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-700">
                    {item.location}
                  </p>

                  <h4 className="mb-3 text-xl font-black leading-snug">
                    {item.title}
                  </h4>

                  <p className="mb-1 text-sm leading-6 text-neutral-600">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-neutral-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              {text.noResults}
            </h3>

            <p className="mt-2 text-neutral-500">
              {text.noResultsDescription}
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("TOUT");
              }}
              className="mt-5 font-bold text-red-700 hover:underline"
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