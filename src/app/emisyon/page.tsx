"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const programs = [
  {
    id: 1,
    category: "DEBA",
    title: "Ann Pale",
    description:
      "Yon espas diskisyon kote envite yo analize sijè k ap make sosyete ayisyen an.",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200",
    presenter: "Ekip HTIME",
    episodes: "Nouvo epizòd chak semèn",
  },
  {
    id: 2,
    category: "AKTUALITE",
    title: "Pwen sou Aktyalite",
    description:
      "Yon emisyon pou konprann nouvèl yo, evènman yo ak gwo dosye k ap fè aktyalite.",
    image:
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900",
    presenter: "Ekip HTIME",
    episodes: "Emisyon espesyal",
  },
  {
    id: 3,
    category: "KILTI",
    title: "Konesans ak Kilti",
    description:
      "Dekouvri atis, tradisyon, patrimwàn ak richès kilti ayisyen an.",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900",
    presenter: "Ekip HTIME",
    episodes: "Nouvo epizòd regilyèman",
  },
  {
    id: 4,
    category: "SOSYETE",
    title: "Vwa Sosyete a",
    description:
      "Yon emisyon ki bay moun nan sosyete a opòtinite pou pataje eksperyans ak opinyon yo.",
    image:
      "https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=900",
    presenter: "Ekip HTIME",
    episodes: "Emisyon espesyal",
  },
  {
    id: 5,
    category: "ESPÒ",
    title: "Espò an Aksyon",
    description:
      "Nouvèl, analiz, entèvyou ak dekouvèt sou espò ann Ayiti ak nan mond lan.",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900",
    presenter: "Ekip HTIME",
    episodes: "Nouvo epizòd chak semèn",
  },
  {
    id: 6,
    category: "ENTÈVYOU",
    title: "Rankont ak Pèsonalite",
    description:
      "Rankont ak pèsonalite ki gen eksperyans, vizyon ak istwa pou pataje.",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=900",
    presenter: "Ekip HTIME",
    episodes: "Envite espesyal",
  },
];

const filters = [
  "TOUT",
  "DEBA",
  "AKTUALITE",
  "KILTI",
  "SOSYETE",
  "ESPÒ",
  "ENTÈVYOU",
];

export default function EmisyonPage() {
  const [activeFilter, setActiveFilter] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredPrograms = useMemo(() => {
    return programs.filter((program) => {
      const matchesCategory =
        activeFilter === "TOUT" ||
        program.category === activeFilter;

      const matchesSearch =
        program.title.toLowerCase().includes(search.toLowerCase()) ||
        program.description.toLowerCase().includes(search.toLowerCase()) ||
        program.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeFilter, search]);

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      {/* TOP BAR */}
      <div className="bg-neutral-950 px-5 py-3 text-center text-xs font-semibold tracking-wide text-white">
        HTIME — FÒME, ENFÒME EPI ENPPIRE
      </div>

      {/* HEADER */}
      <header className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between border-b py-5">
          <Link href="/" className="block">
            <h1 className="text-4xl font-black tracking-tighter text-red-700">
              HTIME<span className="text-neutral-900">.</span>
            </h1>
            <p className="text-xs font-semibold tracking-widest text-neutral-500">
              KONEKTE AK AYITI
            </p>
          </Link>

          <Link
            href="/"
            className="text-sm font-bold transition hover:text-red-700"
          >
            ← RETOUNEN LAKAY
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="bg-neutral-950">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="text-xs font-black tracking-[0.25em] text-red-400">
              HTIME ORIGINAL
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight text-white sm:text-5xl">
              EMISYON
              <span className="block text-red-600">
                HTIME
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-neutral-300">
              Dekouvri emisyon nou yo, suiv diskisyon,
              analiz, entèvyou ak istwa ki kapab fòme,
              enfòme epi enspire w.
            </p>

            <a
              href="#emisyon-yo"
              className="mt-8 inline-block bg-red-700 px-7 py-4 text-sm font-black text-white transition hover:bg-red-800"
            >
              DEKOUVRI EMISYON YO →
            </a>
          </div>

          <div className="relative overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1200"
              alt="Estidyo emisyon ak ekip pwodiksyon"
              className="h-[300px] w-full object-cover sm:h-[380px]"
            />

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
              <p className="text-xs font-black tracking-widest text-red-400">
                KONEKTE AK AYITI
              </p>
              <p className="mt-2 text-xl font-black text-white">
                Pawòl, konesans ak dekouvèt
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EMISYON YO */}
      <section
        id="emisyon-yo"
        className="mx-auto max-w-7xl scroll-mt-5 px-5 py-14"
      >
        <div className="mb-8 border-l-4 border-red-700 pl-4">
          <h2 className="text-2xl font-black">
            TOUT EMISYON YO
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Chwazi emisyon ou vle dekouvri.
          </p>
        </div>

        {/* SEARCH */}
        <div className="mb-7">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Chèche yon emisyon..."
            className="w-full border border-neutral-300 px-5 py-4 text-sm outline-none transition focus:border-red-700"
          />
        </div>

        {/* FILTERS */}
        <div className="mb-9 flex gap-2 overflow-x-auto pb-3">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 px-5 py-3 text-xs font-black transition ${
                activeFilter === filter
                  ? "bg-red-700 text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* PROGRAM CARDS */}
        {filteredPrograms.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPrograms.map((program) => (
              <article
                key={program.id}
                className="group border border-neutral-200 bg-white"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={program.image}
                    alt={program.title}
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 bg-red-700 px-3 py-2 text-xs font-black text-white">
                    {program.category}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-black transition group-hover:text-red-700">
                    {program.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-neutral-600">
                    {program.description}
                  </p>

                  <div className="mt-5 border-t pt-4">
                    <p className="text-xs font-bold text-neutral-500">
                      PREZANTATÈ: {program.presenter}
                    </p>

                    <p className="mt-2 text-xs text-neutral-500">
                      {program.episodes}
                    </p>
                  </div>

                  <Link
                    href="/videyo"
                    className="mt-5 inline-flex items-center gap-2 bg-neutral-950 px-5 py-3 text-xs font-black text-white transition hover:bg-red-700"
                  >
                    DEKOUVRI EPIZÒD YO →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-neutral-200 py-16 text-center">
            <h3 className="text-xl font-black">
              Pa gen rezilta
            </h3>
            <p className="mt-2 text-sm text-neutral-500">
              Eseye yon lòt mo oswa yon lòt kategori.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveFilter("TOUT");
              }}
              className="mt-5 bg-red-700 px-6 py-3 text-xs font-black text-white"
            >
              REYINITILIZE RECHÈCH LA
            </button>
          </div>
        )}
      </section>

      {/* HTIME */}
      <section className="bg-neutral-100 px-5 py-14">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-black">
            EMISYON KI GEN YON MISYON
          </h2>

          <p className="mt-5 text-base leading-8 text-neutral-600">
            Chak emisyon se yon opòtinite pou pataje
            konesans, fè refleksyon, bay enfòmasyon
            epi mete valè sou eksperyans ayisyen yo.
          </p>

          <p className="mt-5 font-black tracking-widest text-red-700">
            FÒME, ENFÒME EPI ENPIRE
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-neutral-950 px-5 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <div>
            <Link href="/" className="text-3xl font-black text-red-600">
              HTIME.
            </Link>
            <p className="mt-2 text-xs text-neutral-400">
              KONEKTE AK AYITI
            </p>
          </div>

          <Link
            href="/"
            className="text-sm font-bold text-neutral-300 transition hover:text-red-400"
          >
            AKÈY
          </Link>

          <p className="text-xs text-neutral-500">
            © 2026 HTIME. Tout dwa rezève.
          </p>
        </div>
      </footer>
    </main>
  );
}