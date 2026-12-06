"use client";

import Link from "next/link";
import { useState } from "react";

const videos = [
  {
    id: 1,
    category: "REPÒTAJ",
    title: "Dekouvri Ayiti: peyi, moun ak richès li",
    description:
      "Yon vwayaj pou dekouvri bèlte, reyalite ak potansyèl peyi a.",
    image:
      "https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=1200",
    date: "5 desanm 2026",
    duration: "Repòtaj",
  },
  {
    id: 2,
    category: "EMISYON",
    title: "Pawòl ak refleksyon sou avni Ayiti",
    description:
      "Yon espas diskisyon sou kesyon k ap make sosyete ayisyen an.",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200",
    date: "5 desanm 2026",
    duration: "Emisyon",
  },
  {
    id: 3,
    category: "KILTI",
    title: "Kilti ayisyen: yon eritaj pou prezève",
    description:
      "Dekouvri tradisyon, atizay ak richès kilti nou.",
    image:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1200",
    date: "5 desanm 2026",
    duration: "Kilti",
  },
  {
    id: 4,
    category: "SOSYETE",
    title: "Jèn ayisyen ak lide pou chanje sosyete a",
    description:
      "Rankontre jèn k ap reflechi epi travay pou yon pi bon demen.",
    image:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200",
    date: "5 desanm 2026",
    duration: "Sosyete",
  },
  {
    id: 5,
    category: "TOURIS",
    title: "Bèl kote pou dekouvri nan peyi Dayiti",
    description:
      "Dekouvri peyizaj, patrimwàn ak destinasyon touristik peyi a.",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
    date: "5 desanm 2026",
    duration: "Touris",
  },
  {
    id: 6,
    category: "ESPÒ",
    title: "Espò ayisyen: talan ak detèminasyon",
    description:
      "Yon kout je sou talan ak pasyon espòtif nan peyi a.",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200",
    date: "5 desanm 2026",
    duration: "Espò",
  },
];

const categories = [
  "TOUT",
  "REPÒTAJ",
  "EMISYON",
  "KILTI",
  "SOSYETE",
  "TOURIS",
  "ESPÒ",
];

export default function VideosPage() {
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [search, setSearch] = useState("");

  const filteredVideos = videos.filter((video) => {
    const matchesCategory =
      activeCategory === "TOUT" ||
      video.category === activeCategory;

    const matchesSearch =
      video.title.toLowerCase().includes(search.toLowerCase()) ||
      video.description.toLowerCase().includes(search.toLowerCase());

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
            Videyo
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-600">
            Gade repòtaj, emisyon, dokimantè ak lòt
            kontni videyo ki fòme, enfòme epi enspire.
          </p>
        </div>

        <div className="mb-12 grid gap-6 overflow-hidden rounded-xl bg-gray-950 md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 text-white md:p-10">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-400">
              HTIME VIDEO
            </p>

            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Imaj, istwa ak temwayaj ki konekte nou ak Ayiti.
            </h2>

            <p className="mt-4 leading-7 text-gray-300">
              Dekouvri reyalite peyi a atravè repòtaj,
              konvèsasyon ak pwodiksyon videyo.
            </p>
          </div>

          <div className="min-h-64">
            <img
              src="https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=1200"
              alt="Pwodiksyon videyo"
              className="h-full min-h-64 w-full object-cover"
            />
          </div>
        </div>

        <div className="mb-8">
          <label
            htmlFor="video-search"
            className="mb-2 block text-sm font-bold"
          >
            Chèche yon videyo
          </label>

          <input
            id="video-search"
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
            Dènye videyo yo
          </h2>

          <span className="text-sm text-gray-500">
            {filteredVideos.length} videyo
          </span>
        </div>

        {filteredVideos.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video) => (
              <article
                key={video.id}
                className="overflow-hidden rounded-xl border border-gray-200 transition hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={video.image}
                    alt={video.title}
                    className="h-56 w-full object-cover"
                  />

                  <span className="absolute bottom-3 left-3 rounded bg-red-600 px-3 py-1 text-xs font-bold text-white">
                    {video.category}
                  </span>
                </div>

                <div className="p-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-600">
                    {video.duration}
                  </p>

                  <h3 className="mb-3 text-xl font-black leading-snug">
                    {video.title}
                  </h3>

                  <p className="mb-4 text-sm leading-6 text-gray-600">
                    {video.description}
                  </p>

                  <div className="border-t border-gray-100 pt-4 text-xs text-gray-500">
                    {video.date}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 px-5 py-16 text-center">
            <h3 className="text-xl font-bold">
              Pa gen videyo ki koresponn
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