"use client";

import Link from "next/link";
import { useState } from "react";

const cultureArticles = [
  {
    id: 1,
    category: "MIZIK",
    title: "Mizik ayisyen: yon vwa ki travèse jenerasyon",
    description:
      "Dekouvri ritm, son ak atis ki kontribye nan richès mizik ayisyen an.",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 2,
    category: "LITERATI",
    title: "Literati ayisyen ak fòs pawòl la",
    description:
      "Yon kout je sou ekriven, powèt ak zèv ki make literati peyi a.",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 3,
    category: "ATIZAY",
    title: "Atizay ayisyen: kreyativite ak idantite",
    description:
      "Dekouvri penti, eskilti ak lòt fòm ekspresyon atistik.",
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 4,
    category: "TRADISYON",
    title: "Tradisyon ayisyen: yon eritaj pou prezève",
    description:
      "Konnen koutim, pratik ak tradisyon ki transmèt soti nan yon jenerasyon ale nan yon lòt.",
    image:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 5,
    category: "FESTIVAL",
    title: "Festival ak evènman ki fè kilti a viv",
    description:
      "Yon espas pou dekouvri aktivite ak rankont kiltirèl nan peyi a.",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 6,
    category: "PATRIMWÀN",
    title: "Patrimwàn ayisyen: memwa ak idantite",
    description:
      "Dekouvri richès istorik ak kiltirèl ki fòme idantite nou.",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
    date: "5 desanm 2026",
  },
];

const categories = [
  "TOUT",
  "MIZIK",
  "LITERATI",
  "ATIZAY",
  "TRADISYON",
  "FESTIVAL",
  "PATRIMWÀN",
];

export default function CulturePage() {
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredArticles = cultureArticles.filter((article) => {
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
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-3xl font-black">
            HTIME<span className="text-red-600">.</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold hover:text-red-600"
          >
            ← Akèy
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="mb-10 border-b-2 border-red-600 pb-6">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-600">
            HTIME — Konekte Ak Ayiti
          </p>

          <h1 className="text-4xl font-black md:text-5xl">
            Kilti
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-600">
            Dekouvri richès kilti ayisyen an atravè mizik,
            atizay, literati, tradisyon ak patrimwàn.
          </p>
        </div>

        <div className="mb-12 grid gap-6 overflow-hidden rounded-xl bg-gray-950 md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 text-white md:p-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-400">
              KILTI • IDANTITE • ERITAJ
            </p>

            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Kilti nou se memwa nou, se idantite nou.
            </h2>

            <p className="mt-4 leading-7 text-gray-300">
              HTIME mete limyè sou kreyatè, tradisyon
              ak ekspresyon kiltirèl ki fè Ayiti viv.
            </p>
          </div>

          <div className="min-h-64">
            <img
              src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200"
              alt="Evènman kiltirèl"
              className="h-full min-h-64 w-full object-cover"
            />
          </div>
        </div>

        <div className="mb-8">
          <label
            htmlFor="culture-search"
            className="mb-2 block text-sm font-bold"
          >
            Chèche nan seksyon Kilti a
          </label>

          <input
            id="culture-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Chèche mizik, atis, tradisyon..."
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-600"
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
                  : "border border-gray-300 hover:border-red-600 hover:text-red-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-black">
            Dènye nan kilti
          </h2>

          <span className="text-sm text-gray-500">
            {filteredArticles.length} atik
          </span>
        </div>

        {filteredArticles.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="overflow-hidden rounded-xl border border-gray-200 transition hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-56 w-full object-cover"
                  />

                  <span className="absolute bottom-3 left-3 rounded bg-red-600 px-3 py-1 text-xs font-bold text-white">
                    {article.category}
                  </span>
                </div>

                <div className="p-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-600">
                    KILTI
                  </p>

                  <h3 className="mb-3 text-xl font-black leading-snug">
                    {article.title}
                  </h3>

                  <p className="mb-4 text-sm leading-6 text-gray-600">
                    {article.description}
                  </p>

                  <div className="border-t border-gray-100 pt-4 text-xs text-gray-500">
                    {article.date}
                  </div>
                </div>
              </article>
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