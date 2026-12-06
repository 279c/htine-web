"use client";

import Link from "next/link";
import { useState } from "react";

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

export default function TourismPage() {
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredDestinations = destinations.filter((item) => {
    const matchesCategory =
      activeCategory === "TOUT" ||
      item.category === activeCategory;

    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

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
            Touris
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-600">
            Dekouvri bèlte Ayiti, sit istorik li yo,
            richès natirèl li ak eksperyans kiltirèl li.
          </p>
        </div>

        <div className="mb-12 grid gap-6 overflow-hidden rounded-xl bg-gray-950 md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 text-white md:p-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-400">
              AYITI • DEKOUVÈT • EKSPERYANS
            </p>

            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Ayiti gen anpil bèl istwa ak kote pou dekouvri.
            </h2>

            <p className="mt-4 leading-7 text-gray-300">
              HTIME envite ou dekouvri patrimwàn, lanati,
              kilti ak richès touristik peyi nou.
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
            Chèche yon destinasyon
          </label>

          <input
            id="tourism-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Chèche yon vil, yon plaj oswa yon sit istorik..."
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
            Dekouvri Ayiti
          </h2>

          <span className="text-sm text-gray-500">
            {filteredDestinations.length} destinasyon
          </span>
        </div>

        {filteredDestinations.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((item) => (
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
                    {item.location}
                  </p>

                  <h3 className="mb-3 text-xl font-black leading-snug">
                    {item.title}
                  </h3>

                  <p className="mb-4 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              Pa gen destinasyon ki koresponn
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