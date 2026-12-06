"use client";

import Link from "next/link";
import { useState } from "react";

const documentaries = [
  {
    id: 1,
    category: "ISTWA",
    title: "Ayiti: yon istwa kouraj ak rezistans",
    description:
      "Yon dekouvèt sou evènman ak moun ki te make istwa peyi a.",
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 2,
    category: "KILTI",
    title: "Richès kilti ak tradisyon ayisyen",
    description:
      "Dekouvri eritaj kiltirèl ki fè idantite nou diferan.",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 3,
    category: "SOSYETE",
    title: "Ayiti jodi a: reyalite ak espwa",
    description:
      "Yon refleksyon sou defi, opòtinite ak aspirasyon sosyete a.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 4,
    category: "PÈSONALITE",
    title: "Moun ki make listwa peyi Dayiti",
    description:
      "Istwa lavi ak kontribisyon pèsonalite ki kite tras nan peyi a.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 5,
    category: "PATRIMWÀN",
    title: "Moniman ak patrimwàn istorik Ayiti",
    description:
      "Yon vwayaj nan dekouvèt richès istorik ak achitekti peyi a.",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 6,
    category: "NATI",
    title: "Bèlte natirèl peyi Dayiti",
    description:
      "Dekouvri peyizaj ak richès natirèl ki merite pwoteksyon.",
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200",
    date: "5 desanm 2026",
  },
];

const categories = [
  "TOUT",
  "ISTWA",
  "KILTI",
  "SOSYETE",
  "PÈSONALITE",
  "PATRIMWÀN",
  "NATI",
];

export default function DocumentariesPage() {
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredDocumentaries = documentaries.filter((item) => {
    const matchesCategory =
      activeCategory === "TOUT" ||
      item.category === activeCategory;

    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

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
            Dokimantè
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-600">
            Istwa, memwa, kilti ak reyalite. Dekouvri
            dokimantè ki ede nou konprann Ayiti pi byen.
          </p>
        </div>

        <div className="mb-12 grid gap-6 overflow-hidden rounded-xl bg-gray-950 md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 text-white md:p-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-400">
              HTIME — DOKIMANTÈ
            </p>

            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Rakonte istwa nou. Prezève memwa nou.
            </h2>

            <p className="mt-4 leading-7 text-gray-300">
              Nou bay plas ak istwa, temwayaj ak dokiman
              ki ede prezève patrimwàn nou pou jenerasyon k ap vini yo.
            </p>
          </div>

          <div className="min-h-64">
            <img
              src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200"
              alt="Peyizaj pou dokimantè"
              className="h-full min-h-64 w-full object-cover"
            />
          </div>
        </div>

        <div className="mb-8">
          <label
            htmlFor="documentary-search"
            className="mb-2 block text-sm font-bold"
          >
            Chèche yon dokimantè
          </label>

          <input
            id="documentary-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ekri yon tit oswa yon sijè..."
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
            Dokimantè nou yo
          </h2>

          <span className="text-sm text-gray-500">
            {filteredDocumentaries.length} dokimantè
          </span>
        </div>

        {filteredDocumentaries.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocumentaries.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-gray-200 transition hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-56 w-full object-cover"
                  />

                  <span className="absolute bottom-3 left-3 rounded bg-red-600 px-3 py-1 text-xs font-bold text-white">
                    {item.category}
                  </span>
                </div>

                <div className="p-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-600">
                    DOKIMANTÈ
                  </p>

                  <h3 className="mb-3 text-xl font-black leading-snug">
                    {item.title}
                  </h3>

                  <p className="mb-4 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="border-t border-gray-100 pt-4 text-xs text-gray-500">
                    {item.date}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              Pa gen dokimantè ki koresponn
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