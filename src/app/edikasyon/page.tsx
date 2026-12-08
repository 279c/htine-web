"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../language-provider";

type Language = "ht" | "fr" | "en";

type EducationItem = {
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  organization: string;
  category: string;
  event_date: string | null;
  status: string;
  created_at: string;
};

const categories = [
  "Fòmasyon",
  "Bous etid",
  "Opòtinite",
  "Inivèsite",
  "Teknoloji",
  "Lòt",
];

const translations = {
  ht: {
    home: "Akèy",
    eyebrow: "HTIME • KONNESANS • AVNI",
    title: "Edikasyon",
    intro:
      "Enfòmasyon, fòmasyon, bous etid ak opòtinite pou fòme, devlope konesans epi prepare jenerasyon demen an.",
    sectionEyebrow: "APRANN • DEVLOPE • AVANSE",
    latest: "Dènye enfòmasyon sou edikasyon",
    search: "Chèche yon enfòmasyon...",
    all: "TOUT",
    loading: "Ap chaje enfòmasyon edikatif yo...",
    empty: "Pa gen enfòmasyon edikatif pou kounye a.",
    noResults: "Pa gen enfòmasyon ki koresponn ak rechèch ou a.",
    reset: "Reyajiste rechèch la",
    organization: "Òganizasyon / Enstitisyon",
    readMore: "Li plis",
    footer: "Tout dwa rezève.",
    error: "Nou pa kapab chaje enfòmasyon edikatif yo. Tanpri eseye ankò.",
  },
  fr: {
    home: "Accueil",
    eyebrow: "HTIME • CONNAISSANCE • AVENIR",
    title: "Éducation",
    intro:
      "Informations, formations, bourses d'études et opportunités pour développer les connaissances et préparer la génération de demain.",
    sectionEyebrow: "APPRENDRE • DÉVELOPPER • AVANCER",
    latest: "Dernières informations sur l'éducation",
    search: "Rechercher une information...",
    all: "TOUT",
    loading: "Chargement des informations éducatives...",
    empty: "Aucune information éducative pour le moment.",
    noResults: "Aucune information ne correspond à votre recherche.",
    reset: "Réinitialiser la recherche",
    organization: "Organisation / Institution",
    readMore: "Lire la suite",
    footer: "Tous droits réservés.",
    error: "Impossible de charger les informations éducatives. Veuillez réessayer.",
  },
  en: {
    home: "Home",
    eyebrow: "HTIME • KNOWLEDGE • FUTURE",
    title: "Education",
    intro:
      "Information, training, scholarships and opportunities to develop knowledge and prepare the next generation.",
    sectionEyebrow: "LEARN • DEVELOP • MOVE FORWARD",
    latest: "Latest education information",
    search: "Search for information...",
    all: "ALL",
    loading: "Loading educational information...",
    empty: "There is no educational information yet.",
    noResults: "No information matches your search.",
    reset: "Reset search",
    organization: "Organization / Institution",
    readMore: "Read more",
    footer: "All rights reserved.",
    error: "We could not load educational information. Please try again.",
  },
};

function formatDate(date: string | null, language: Language) {
  if (!date) return "";

  const parsedDate = new Date(`${date}T12:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return date;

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
  }).format(parsedDate);
}

export default function EducationPage() {
  const supabase = createClient();
  const { language } = useLanguage();

  const currentLanguage: Language =
    language === "fr" || language === "en" ? language : "ht";

  const t = translations[currentLanguage];

  const [items, setItems] = useState<EducationItem[]>([]);
  const [activeFilter, setActiveFilter] = useState("TOUT");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState<EducationItem | null>(null);
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let active = true;

    async function loadEducation() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("education")
        .select(
          "id, title, description, content, image, organization, category, event_date, status, created_at"
        )
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (!active) return;

      if (fetchError) {
        console.error("Erè pandan chajman edikasyon:", fetchError);
        setError(t.error);
        setItems([]);
      } else {
        setItems((data || []) as EducationItem[]);
      }

      setLoading(false);
    }

    loadEducation();

    return () => {
      active = false;
    };
  }, [supabase, t.error]);

  const availableCategories = useMemo(() => {
    const existing = new Set(items.map((item) => item.category).filter(Boolean));
    return categories.filter((category) => existing.has(category));
  }, [items]);

  const filteredEducation = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        activeFilter === "TOUT" || item.category === activeFilter;

      const searchableText = [
        item.title,
        item.description,
        item.content,
        item.organization,
        item.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && (!query || searchableText.includes(query));
    });
  }, [items, activeFilter, search]);

  const featuredItem = filteredEducation[0];
  const otherItems = filteredEducation.slice(1);

  return (
    <main className="min-h-screen bg-white text-gray-900">


      <section className="border-b-4 border-red-700 bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          <p className="mb-3 text-xs font-black tracking-[0.22em] text-red-700 md:text-sm">
            {t.eyebrow}
          </p>

          <h1 className="text-4xl font-black uppercase tracking-tight md:text-6xl">
            {t.title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 md:text-lg">
            {t.intro}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 md:py-14">
        <div className="mb-8">
          <p className="mb-2 text-xs font-black tracking-widest text-red-700">
            {t.sectionEyebrow}
          </p>
          <h2 className="text-2xl font-black md:text-3xl">{t.latest}</h2>
        </div>

        <div className="mb-6">
          <div className="relative w-full md:max-w-xl">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.search}
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveFilter("TOUT")}
            className={`rounded-md px-4 py-2 text-xs font-bold transition ${
              activeFilter === "TOUT"
                ? "bg-red-700 text-white"
                : "border border-gray-300 text-gray-700 hover:border-red-700 hover:text-red-700"
            }`}
          >
            {t.all}
          </button>

          {availableCategories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`rounded-md px-4 py-2 text-xs font-bold transition ${
                activeFilter === category
                  ? "bg-red-700 text-white"
                  : "border border-gray-300 text-gray-700 hover:border-red-700 hover:text-red-700"
              }`}
            >
              {category.toLocaleUpperCase()}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-3 font-bold underline"
            >
              {t.reset}
            </button>
          </div>
        )}

        {loading ? (
          <div className="border border-gray-200 py-16 text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-red-700" />
            <p className="text-sm font-medium text-gray-500">{t.loading}</p>
          </div>
        ) : filteredEducation.length > 0 ? (
          <>
            {featuredItem && (
              <article className="mb-8 grid overflow-hidden border border-gray-200 bg-white md:grid-cols-2">
                <div className="aspect-[16/10] overflow-hidden bg-gray-100 md:aspect-auto md:min-h-[360px]">
                  {featuredItem.image ? (
                    <img
                      src={featuredItem.image}
                      alt={featuredItem.title}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full min-h-64 items-center justify-center bg-gray-100 text-sm text-gray-400">
                      HTIME · Edikasyon
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center p-6 md:p-10">
                  <p className="mb-3 text-xs font-black tracking-widest text-red-700">
                    {featuredItem.category}
                  </p>

                  <h3 className="text-2xl font-black leading-tight md:text-3xl">
                    {featuredItem.title}
                  </h3>

                  {featuredItem.description && (
                    <p className="mt-4 text-sm leading-7 text-gray-600 md:text-base">
                      {featuredItem.description}
                    </p>
                  )}

                  {featuredItem.organization && (
                    <p className="mt-4 text-sm font-semibold text-gray-700">
                      {t.organization}: {featuredItem.organization}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
                    <span className="text-xs text-gray-500">
                      {formatDate(
                        featuredItem.event_date || featuredItem.created_at,
                        currentLanguage
                      )}
                    </span>

                    {featuredItem.content && (
                      <button
                        onClick={() => setSelectedItem(featuredItem)}
                        className="rounded-md bg-red-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-800"
                      >
                        {t.readMore}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )}

            {otherItems.length > 0 && (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {otherItems.map((item) => (
                  <article
                    key={item.id}
                    className="group overflow-hidden border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gray-100 text-sm text-gray-400">
                          HTIME · Edikasyon
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <p className="mb-3 text-xs font-black tracking-wider text-red-700">
                        {item.category}
                      </p>

                      <h3 className="text-xl font-black leading-snug transition group-hover:text-red-700">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                          {item.description}
                        </p>
                      )}

                      {item.organization && (
                        <p className="mt-3 text-xs font-semibold text-gray-600">
                          {item.organization}
                        </p>
                      )}

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-200 pt-4">
                        <span className="text-xs text-gray-500">
                          {formatDate(
                            item.event_date || item.created_at,
                            currentLanguage
                          )}
                        </span>

                        {item.content && (
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="text-xs font-bold text-red-700 transition hover:text-red-900"
                          >
                            {t.readMore}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="border border-gray-200 px-5 py-14 text-center">
            <h3 className="text-lg font-bold text-gray-800">
              {search || activeFilter !== "TOUT" ? t.noResults : t.empty}
            </h3>

            <button
              onClick={() => {
                setSearch("");
                setActiveFilter("TOUT");
              }}
              className="mt-4 text-sm font-bold text-red-700 hover:underline"
            >
              {t.reset}
            </button>
          </div>
        )}
      </section>

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
          onClick={() => setSelectedItem(null)}
        >
          <article
            className="my-8 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {selectedItem.image && (
              <div className="aspect-[16/9] overflow-hidden bg-gray-100">
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 md:p-8">
              <div className="mb-4 flex items-start justify-between gap-4">
                <p className="text-xs font-black uppercase tracking-widest text-red-700">
                  {selectedItem.category}
                </p>

                <button
                  onClick={() => setSelectedItem(null)}
                  aria-label="Fèmen"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-red-50 hover:text-red-700"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-5 w-5"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <h2 className="text-2xl font-black leading-tight md:text-3xl">
                {selectedItem.title}
              </h2>

              {selectedItem.organization && (
                <p className="mt-3 text-sm font-semibold text-gray-600">
                  {t.organization}: {selectedItem.organization}
                </p>
              )}

              {selectedItem.description && (
                <p className="mt-5 text-base font-medium leading-7 text-gray-700">
                  {selectedItem.description}
                </p>
              )}

              {selectedItem.content && (
                <div className="mt-5 whitespace-pre-wrap text-sm leading-8 text-gray-700">
                  {selectedItem.content}
                </div>
              )}

              <p className="mt-7 border-t border-gray-200 pt-4 text-xs text-gray-500">
                {formatDate(
                  selectedItem.event_date || selectedItem.created_at,
                  currentLanguage
                )}
              </p>
            </div>
          </article>
        </div>
      )}


    </main>
  );
}