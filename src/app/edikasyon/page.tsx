"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const education = [
  {
    id: 1,
    category: "FÒMASYON",
    title: "Fòmasyon ak opòtinite pou jèn Ayisyen",
    description:
      "Dekouvri diferan opòtinite pou devlope konpetans ou epi prepare avni pwofesyonèl ou.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900",
    date: "5 Desanm 2026",
  },
  {
    id: 2,
    category: "BOUS ETID",
    title: "Bous etid: prepare dosye ou pou aplike",
    description:
      "Konsèy ak enfòmasyon pou ede elèv ak etidyan prepare aplikasyon pou bous etid.",
    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900",
    date: "5 Desanm 2026",
  },
  {
    id: 3,
    category: "INIVÈSITE",
    title: "Inivèsite ak devlopman konesans",
    description:
      "Yon espas pou dekouvri lavi inivèsitè, rechèch ak inisyativ akademik.",
    image:
      "https://images.unsplash.com/photo-1562774053-701939374585?w=900",
    date: "5 Desanm 2026",
  },
  {
    id: 4,
    category: "KONSÈY",
    title: "Kijan pou devlope bon abitid etid",
    description:
      "Metòd pratik pou òganize tan ou, amelyore konsantrasyon ou epi aprann pi byen.",
    image:
      "https://images.unsplash.com/photo-1453738773917-9c3eff1db985?w=900",
    date: "5 Desanm 2026",
  },
  {
    id: 5,
    category: "FÒMASYON",
    title: "Aprantisaj ak nouvo konpetans",
    description:
      "Aprann kijan fòmasyon kontinyèl kapab louvri nouvo pòt nan lavi pwofesyonèl.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
    date: "5 Desanm 2026",
  },
  {
    id: 6,
    category: "BOUS ETID",
    title: "Opòtinite akademik pou jèn yo",
    description:
      "Enfòmasyon ak resous pou akonpaye jèn k ap chèche kontinye etid yo.",
    image:
      "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=900",
    date: "5 Desanm 2026",
  },
];

const filters = [
  "TOUT",
  "FÒMASYON",
  "BOUS ETID",
  "INIVÈSITE",
  "KONSÈY",
];

export default function EducationPage() {
  const [activeFilter, setActiveFilter] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredEducation = useMemo(() => {
    return education.filter((item) => {
      const matchesCategory =
        activeFilter === "TOUT" || item.category === activeFilter;

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeFilter, search]);

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="leading-none">
            <span className="text-3xl font-black tracking-tight text-red-700">
              HTIME
            </span>
            <span className="mt-1 block text-[10px] font-bold tracking-[0.2em]">
              KONEKTE AK AYITI
            </span>
          </Link>

          <Link
            href="/"
            className="text-sm font-bold transition hover:text-red-700"
          >
            ← Akèy
          </Link>
        </div>
      </header>

      <section className="border-b-4 border-red-700 bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
          <p className="mb-3 text-sm font-black tracking-[0.2em] text-red-700">
            HTIME • KONNESANS • AVNI
          </p>

          <h1 className="text-4xl font-black uppercase tracking-tight md:text-6xl">
            Edikasyon
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 md:text-lg">
            Enfòmasyon, fòmasyon, bous etid ak opòtinite pou fòme,
            devlope konesans epi prepare jenerasyon demen an.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="mb-2 text-xs font-black tracking-widest text-red-700">
            APRANN • DEVLOPE • AVANSE
          </p>
          <h2 className="text-2xl font-black md:text-3xl">
            Dènye enfòmasyon sou edikasyon
          </h2>
        </div>

        <div className="mb-6">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Chèche yon enfòmasyon..."
            className="w-full rounded border border-gray-300 px-4 py-3 outline-none transition focus:border-red-700 md:max-w-md"
          />
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded px-4 py-2 text-xs font-bold transition ${
                activeFilter === filter
                  ? "bg-red-700 text-white"
                  : "border border-gray-300 text-gray-700 hover:border-red-700 hover:text-red-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredEducation.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEducation.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden border border-gray-200 bg-white transition hover:shadow-lg"
              >
                <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-5">
                  <p className="mb-3 text-xs font-black tracking-wider text-red-700">
                    {item.category}
                  </p>

                  <h3 className="text-xl font-black leading-snug transition group-hover:text-red-700">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>

                  <div className="mt-5 border-t border-gray-200 pt-4">
                    <span className="text-xs text-gray-500">{item.date}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-gray-200 py-12 text-center">
            <p className="font-bold text-gray-700">
              Pa gen enfòmasyon ki koresponn ak rechèch ou a.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setActiveFilter("TOUT");
              }}
              className="mt-4 text-sm font-bold text-red-700 hover:underline"
            >
              Reyajiste rechèch la
            </button>
          </div>
        )}
      </section>

      <footer className="mt-10 bg-gray-950 px-5 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-black text-red-600">HTIME</h2>
          <p className="mt-2 text-sm text-gray-300">Konekte Ak Ayiti</p>
          <p className="mt-5 text-xs text-gray-400">
            © 2026 HTIME. Tout dwa rezève.
          </p>
        </div>
      </footer>
    </main>
  );
}