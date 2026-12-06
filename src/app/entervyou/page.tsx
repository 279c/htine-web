"use client";

import Link from "next/link";
import { useState } from "react";

const interviews = [
  {
    id: 1,
    category: "SOSYETE",
    title: "Pawòl ak aksyon: vwa moun k ap chanje Ayiti",
    guest: "Envite espesyal HTIME",
    description:
      "Yon konvèsasyon sou lide, eksperyans ak inisyativ pou konstwi yon pi bon avni pou Ayiti.",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 2,
    category: "KILTI",
    title: "Kilti ayisyen devan defi nouvo jenerasyon an",
    guest: "Envite nan domèn kilti",
    description:
      "Dekouvri refleksyon sou mizik, atizay, tradisyon ak avni kilti ayisyen.",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1200",
    date: "5 desanm 2026",
  },
  {
    id: 3,
    category: "EKONOMI",
    title: "Antreprenarya ak opòtinite pou jèn ayisyen",
    guest: "Antreprenè envite",
    description:
      "Yon diskisyon sou kreyasyon antrepriz, inovasyon ak opòtinite ekonomik.",
    image:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200",
    date: "5 desanm 2026",
  },
];

const categories = [
  "TOUT",
  "SOSYETE",
  "KILTI",
  "EKONOMI",
];

export default function InterviewsPage() {
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredInterviews = interviews.filter((interview) => {
    const matchesCategory =
      activeCategory === "TOUT" ||
      interview.category === activeCategory;

    const matchesSearch =
      interview.title.toLowerCase().includes(search.toLowerCase()) ||
      interview.guest.toLowerCase().includes(search.toLowerCase());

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
            Entèvyou
          </h1>

          <p className="mt-4 max-w-2xl text-gray-600">
            Rankontre moun, dekouvri eksperyans, tande lide
            epi suiv konvèsasyon ki kapab enspire yon jenerasyon.
          </p>
        </div>

        <div className="mb-10 grid gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-center rounded-xl bg-gray-950 p-8 text-white">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-400">
              PAWÒL • EKSPERYANS • ENSPIRASYON
            </p>

            <h2 className="text-3xl font-black leading-tight">
              Chak moun gen yon istwa pou rakonte.
            </h2>

            <p className="mt-4 leading-7 text-gray-300">
              HTIME bay plas ak vwa, lide ak eksperyans moun
              k ap kontribye nan sosyete a.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl">
            <img
              src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200"
              alt="Espas entèvyou"
              className="h-full min-h-64 w-full object-cover"
            />
          </div>
        </div>

        <div className="mb-8">
          <label
            htmlFor="interview-search"
            className="mb-2 block text-sm font-bold"
          >
            Chèche yon entèvyou
          </label>

          <input
            id="interview-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Chèche yon envite oswa yon sijè..."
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
            Dènye entèvyou yo
          </h2>

          <span className="text-sm text-gray-500">
            {filteredInterviews.length} entèvyou
          </span>
        </div>

        {filteredInterviews.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredInterviews.map((interview) => (
              <article
                key={interview.id}
                className="overflow-hidden rounded-xl border border-gray-200 transition hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={interview.image}
                    alt={interview.title}
                    className="h-56 w-full object-cover"
                  />

                  <span className="absolute bottom-3 left-3 rounded bg-red-600 px-3 py-1 text-xs font-bold text-white">
                    ENTÈVYOU
                  </span>
                </div>

                <div className="p-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-600">
                    {interview.category}
                  </p>

                  <h3 className="mb-3 text-xl font-black leading-snug">
                    {interview.title}
                  </h3>

                  <p className="mb-2 text-sm font-semibold text-gray-800">
                    {interview.guest}
                  </p>

                  <p className="mb-4 text-sm leading-6 text-gray-600">
                    {interview.description}
                  </p>

                  <div className="border-t border-gray-100 pt-4 text-xs text-gray-500">
                    {interview.date}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              Pa gen entèvyou ki koresponn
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