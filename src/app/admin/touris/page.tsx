
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../../language-provider";

type Language = "ht" | "fr" | "en";

type TourismDestination = {
  id: string;
  title: string;
  location: string;
  description: string;
  content: string;
  image: string;
  category: string;
  contact: string;
  created_at: string;
};

type DatabaseTourism = {
  id: string;
  title: string | null;
  location: string | null;
  description: string | null;
  content: string | null;
  image: string | null;
  category: string | null;
  contact: string | null;
  status: string;
  created_at: string;
};

const pageText = {
  ht: {
    pageTitle: "Touris",
    pageDescription:
      "Dekouvri bÃ¨lte Ayiti, sit istorik li yo, richÃ¨s natirÃ¨l li ak eksperyans kiltirÃ¨l li.",
    heroLabel: "AYITI â€¢ DEKOUVÃˆT â€¢ EKSPERYANS",
    heroTitle: "Ayiti gen anpil bÃ¨l istwa ak kote pou dekouvri.",
    heroDescription:
      "HTIME envite ou dekouvri patrimwÃ n, lanati, kilti ak richÃ¨s touristik peyi nou.",
    searchLabel: "ChÃ¨che yon destinasyon",
    searchPlaceholder:
      "ChÃ¨che yon vil, yon plaj oswa yon sit istorik...",
    discover: "Dekouvri Ayiti",
    destinations: "destinasyon",
    noResults: "Pa gen destinasyon ki koresponn",
    noResultsDescription:
      "Eseye yon lÃ²t mo oswa chwazi yon lÃ²t kategori.",
    noContent: "Pa gen okenn kontni touris ki pibliye pou kounye a.",
    loading: "Ap chaje kontni touris yo...",
    error: "Nou pa kapab chaje kontni touris yo. Tanpri eseye ankÃ².",
    reset: "Reyajiste rechÃ¨ch la",
    all: "TOUT",
  },
  fr: {
    pageTitle: "Tourisme",
    pageDescription:
      "DÃ©couvrez la beautÃ© d'HaÃ¯ti, ses sites historiques, ses richesses naturelles et ses expÃ©riences culturelles.",
    heroLabel: "HAÃTI â€¢ DÃ‰COUVERTE â€¢ EXPÃ‰RIENCE",
    heroTitle:
      "HaÃ¯ti possÃ¨de de nombreuses histoires et destinations Ã  dÃ©couvrir.",
    heroDescription:
      "HTIME vous invite Ã  dÃ©couvrir le patrimoine, la nature, la culture et les richesses touristiques de notre pays.",
    searchLabel: "Rechercher une destination",
    searchPlaceholder:
      "Rechercher une ville, une plage ou un site historique...",
    discover: "DÃ©couvrez HaÃ¯ti",
    destinations: "destinations",
    noResults: "Aucune destination correspondante",
    noResultsDescription:
      "Essayez un autre mot ou choisissez une autre catÃ©gorie.",
    noContent: "Aucun contenu touristique n'est publiÃ© pour le moment.",
    loading: "Chargement du contenu touristique...",
    error: "Impossible de charger le contenu touristique. Veuillez rÃ©essayer.",
    reset: "RÃ©initialiser la recherche",
    all: "TOUT",
  },
  en: {
    pageTitle: "Tourism",
    pageDescription:
      "Discover Haiti's beauty, historic sites, natural treasures and cultural experiences.",
    heroLabel: "HAITI â€¢ DISCOVERY â€¢ EXPERIENCE",
    heroTitle:
      "Haiti has many beautiful stories and destinations to discover.",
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
    noContent: "No tourism content has been published yet.",
    loading: "Loading tourism content...",
    error: "Unable to load tourism content. Please try again.",
    reset: "Reset search",
    all: "ALL",
  },
};

const categoryTranslations: Record<
  Language,
  Record<string, string>
> = {
  ht: {
    Destinasyon: "DESTINASYON",
    Plaj: "PLAJ",
    "Moniman istorik": "MONIMAN ISTORIK",
    "Ot\u00e8l": "OTEL",
    Restoran: "RESTORAN",
    Ekotouris: "EKOTOURIS",
    "L\u00f2t": "LOT",
  },
  fr: {
    Destinasyon: "DESTINATION",
    Plaj: "PLAGES",
    "Moniman istorik": "MONUMENTS HISTORIQUES",
    "Ot\u00e8l": "OTEL",
    Restoran: "RESTAURANTS",
    Ekotouris: "Ã‰COTOURISME",
    "L\u00f2t": "LOT",
  },
  en: {
    Destinasyon: "DESTINATION",
    Plaj: "BEACHES",
    "Moniman istorik": "HISTORIC MONUMENTS",
    "Ot\u00e8l": "OTEL",
    Restoran: "RESTAURANTS",
    Ekotouris: "ECOTOURISM",
    "L\u00f2t": "LOT",
  },
};

function mapTourism(item: DatabaseTourism): TourismDestination {
  return {
    id: item.id,
    title: item.title || "",
    location: item.location || "",
    description: item.description || "",
    content: item.content || "",
    image: item.image || "",
    category: item.category || "Destinasyon",
    contact: item.contact || "",
    created_at: item.created_at,
  };
}

export default function TourismPage() {
  const { language } = useLanguage();
  const text = pageText[language as Language] || pageText.ht;

  const [supabase] = useState(() => createClient());

  const [destinations, setDestinations] = useState<
    TourismDestination[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  // Chaje sÃ¨lman kontni administratÃ¨ yo pibliye nan Supabase.
  useEffect(() => {
    let active = true;

    async function loadDestinations() {
      setLoading(true);
      setLoadError("");

      try {
        const { data, error } = await supabase
          .from("tourism")
          .select(
            "id,title,location,description,content,image,category,contact,status,created_at"
          )
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (!active) return;

        const publishedItems = ((data || []) as DatabaseTourism[])
          .filter((item) => item.status === "published")
          .map(mapTourism);

        setDestinations(publishedItems);
      } catch (error) {
        console.error("Erreur chargement tourisme:", error);

        if (active) {
          setDestinations([]);
          setLoadError(text.error);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDestinations();

    return () => {
      active = false;
    };
  }, [supabase, text.error]);

  // Kreye kategori yo apati kontni administratÃ¨ yo pibliye.
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        destinations
          .map((item) => item.category.trim())
          .filter(Boolean)
      )
    );

    return ["TOUT", ...uniqueCategories];
  }, [destinations]);

  function translateCategory(category: string) {
    if (category === "TOUT") {
      return text.all;
    }

    return (
      categoryTranslations[language as Language]?.[category] ||
      category.toUpperCase()
    );
  }

  // RechÃ¨ch ak filtÃ¨ sou kontni ki pibliye sÃ¨lman.
  const filteredDestinations = useMemo(() => {
    const searchText = search.trim().toLocaleLowerCase();

    return destinations.filter((item) => {
      const matchesCategory =
        activeCategory === "TOUT" ||
        item.category === activeCategory;

      const searchableContent = [
        item.title,
        item.description,
        item.content,
        item.location,
        item.category,
        item.contact,
      ]
        .join(" ")
        .toLocaleLowerCase();

      const matchesSearch =
        !searchText || searchableContent.includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [destinations, activeCategory, search]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-neutral-900">
      {/* KONTNI TOURIS */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-10 border-b-2 border-red-700 pb-6">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-700">
            HTIME â€” Konekte Ak Ayiti
          </p>

          <h2 className="text-4xl font-black md:text-5xl">
            {text.pageTitle}
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
            {text.pageDescription}
          </p>
        </div>

        {/* SEKSYON ENTWODIKSYON */}
        <div className="mb-12 grid overflow-hidden rounded-xl bg-neutral-950 md:grid-cols-2">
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

          <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-red-950 via-neutral-900 to-neutral-950 p-8">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-red-500/20" />
            <div className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full border border-red-500/20" />
            <div className="absolute right-10 top-10 h-40 w-40 rounded-full border border-white/10" />

            <div className="relative text-center">
              <p className="text-6xl font-black tracking-widest text-white/10 md:text-8xl">
                HTIME
              </p>
              <p className="mt-2 text-sm font-bold uppercase tracking-[0.3em] text-red-400">
                Konekte Ak Ayiti
              </p>
            </div>
          </div>
        </div>

        {/* RECHÃˆCH */}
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

        {/* KATEGORI KI SOTI NAN BAZDONE A */}
        {destinations.length > 0 && (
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
                {translateCategory(category)}
              </button>
            ))}
          </div>
        )}

        {/* TIT AK KONTE DESTINASYON YO */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <h3 className="text-2xl font-black">
            {text.discover}
          </h3>

          {!loading && !loadError && (
            <span className="text-sm text-neutral-500">
              {filteredDestinations.length} {text.destinations}
            </span>
          )}
        </div>

        {/* REZILTA YO */}
        {loading ? (
          <div className="rounded-xl border border-neutral-200 px-5 py-16 text-center">
            <p className="text-neutral-500">{text.loading}</p>
          </div>
        ) : loadError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-16 text-center">
            <p className="font-semibold text-red-700">{loadError}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 font-bold text-red-700 hover:underline"
            >
              Eseye ankÃ²
            </button>
          </div>
        ) : destinations.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              {text.noContent}
            </h3>
          </div>
        ) : filteredDestinations.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative flex h-56 items-center justify-center overflow-hidden bg-neutral-100">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title || "Destinasyon Ayiti"}
                      loading="lazy"
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200">
                      <span className="text-5xl font-black text-neutral-300">
                        HT
                      </span>
                    </div>
                  )}

                  <span className="absolute bottom-3 left-3 rounded bg-red-700 px-3 py-1 text-xs font-bold text-white">
                    {translateCategory(item.category)}
                  </span>
                </div>

                <div className="p-5">
                  {item.location && (
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-700">
                      {item.location}
                    </p>
                  )}

                  <h4 className="mb-3 text-xl font-black leading-snug">
                    {item.title}
                  </h4>

                  {item.description && (
                    <p className="mb-1 whitespace-pre-line text-sm leading-6 text-neutral-600">
                      {item.description}
                    </p>
                  )}

                  {item.content && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-neutral-600">
                      {item.content}
                    </p>
                  )}

                  {item.contact && (
                    <p className="mt-4 break-words border-t border-neutral-100 pt-3 text-sm text-neutral-500">
                      {item.contact}
                    </p>
                  )}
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
    </main>
  );
}

