"use client";

import Link from "next/link";
import { useState } from "react";

const news = [
  {
    slug: "ayiti",
    category: "AYITI",
    title: "Ayiti nan aktyalite: enfòmasyon, analiz ak repòtaj",
    description:
      "Dekouvri enfòmasyon ak repòtaj sou evènman k ap make lavi nasyonal la.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    date: "5 desanm 2026",
  },
  {
    slug: "entenasyonal",
    category: "ENTÈNASYONAL",
    title: "Dekouvri dènye nouvèl ki soti toupatou nan mond lan",
    description:
      "Analiz ak enfòmasyon sou gwo evènman k ap dewoule atravè lemond.",
    image:
      "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200",
    date: "5 desanm 2026",
  },
  {
    slug: "kilti",
    category: "KILTI",
    title: "Kilti ayisyen: yon richès pou n kontinye valorize",
    description:
      "Mizik, dans, atizay ak tradisyon ki fè richès kilti ayisyen an.",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200",
    date: "5 desanm 2026",
  },
];

const categories = [
  "TOUT",
  "AYITI",
  "ENTÈNASYONAL",
  "KILTI",
];

export default function AllNewsPage() {
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredNews = news.filter((article) => {
    const matchesCategory =
      activeCategory === "TOUT" ||
      article.category === activeCategory;

    const matchesSearch =
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.description.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-3xl font-black tracking-tight">
            HTIME<span className="text-red-600">.</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold transition hover:text-red-600"
          >
            ← Akèy
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="mb-10 border-b-2 border-red-600 pb-5">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-600">
            HTIME — Konekte Ak Ayiti
          </p>

          <h1 className="text-4xl font-black md:text-5xl">
            Tout Nouvèl yo
          </h1>

          <p className="mt-4 max-w-2xl text-gray-600">
            Swiv aktyalite a, dekouvri analiz ak repòtaj sou Ayiti
            ak sou rès mond lan.
          </p>
        </div>

        <div className="mb-8">
          <label
            htmlFor="news-search"
            className="mb-2 block text-sm font-bold"
          >
            Chèche yon nouvèl
          </label>

          <input
            id="news-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ekri tit oswa mo kle..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-600"
          />
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                activeCategory === category
                  ? "bg-red-600 text-white"
                  : "border border-gray-300 text-gray-700 hover:border-red-600 hover:text-red-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-black">
            Dènye piblikasyon yo
          </h2>

          <span className="text-sm text-gray-500">
            {filteredNews.length} atik
          </span>
        </div>

        {filteredNews.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNews.map((article) => (
              <Link
                key={article.slug}
                href={`/atik/${article.slug}`}
                className="group overflow-hidden rounded-xl border border-gray-200 transition hover:shadow-lg"
              >
                <div className="overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="p-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-red-600">
                    {article.category}
                  </p>

                  <h3 className="mb-3 text-xl font-black leading-snug transition group-hover:text-red-600">
                    {article.title}
                  </h3>

                  <p className="mb-4 text-sm leading-6 text-gray-600">
                    {article.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-xs text-gray-500">
                      {article.date}
                    </span>

                    <span className="text-sm font-bold text-red-600">
                      Li atik la →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              Pa gen atik ki koresponn
            </h3>
            <p className="mt-2 text-gray-500">
              Eseye yon lòt mo oswa chwazi yon lòt kategori.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("TOUT");
              }}
              className="mt-5 font-bold text-red-600 hover:underline"
            >
              Reyajiste rechèch la
            </button>
          </div>
        )}
      </section>

      <footer className="mt-16 bg-gray-950 px-5 py-8 text-center text-sm text-white">
        © 2026 HTIME — Konekte Ak Ayiti
        <p className="mt-2 text-gray-400">
          Fòme, Enfòme epi Enspire.
        </p>
      </footer>
    </main>
  );
}