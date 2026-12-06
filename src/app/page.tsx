"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type NewsArticle = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  author: string | null;
  created_at: string;
};

const categories = [
  {
    id: "kilti",
    name: "Kilti",
    description: "Mizik, atizay, tradisyon ak patrimwàn.",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900",
    href: "/kilti",
  },
  {
    id: "espo",
    name: "Espò",
    description: "Nouvèl espòtif ak pèfòmans atlèt nou yo.",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900",
    href: "/espo",
  },
  {
    id: "edikasyon",
    name: "Edikasyon",
    description: "Konesans, fòmasyon ak opòtinite.",
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900",
    href: "/edikasyon",
  },
  {
    id: "touris",
    name: "Touris",
    description: "Dekouvri bèl kote ak richès Ayiti.",
    image:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=900",
    href: "/touris",
  },
];

const videos = [
  {
    id: "entervyou",
    title: "Gwo rankont ak pèsonalite ayisyen",
    type: "ENTÈVYOU",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900",
    href: "/entervyou",
  },
  {
    id: "dokimante",
    title: "Dekouvèt ak istwa peyi nou",
    type: "DOKIMANTÈ",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
    href: "/dokimante",
  },
  {
    id: "repotaj",
    title: "Repòtaj espesyal HTIME",
    type: "REPÒTAJ",
    image:
      "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=900",
    href: "/videyo",
  },
];

const documentaries = [
  {
    id: "istwa-ayiti",
    title: "Ayiti: istwa, memwa ak idantite",
    description:
      "Yon vwayaj nan istwa, kilti ak patrimwàn peyi nou.",
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900",
  },
  {
    id: "riches-natirel",
    title: "Dekouvri richès natirèl Ayiti",
    description:
      "Dekouvri peyizaj, lanati ak bèl kote peyi nou genyen.",
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",
  },
  {
    id: "kilti-tradisyon",
    title: "Kilti ak tradisyon ayisyen",
    description:
      "Yon dekouvèt sou tradisyon ak richès kiltirèl nou.",
    image:
      "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900",
  },
];

const navigation = [
  { name: "AKTYALITE", href: "/tout-nouvel" },
  { name: "ENTÈVYOU", href: "/entervyou" },
  { name: "VIDEYO", href: "/videyo" },
  { name: "EMISYON", href: "/emisyon" },
  { name: "DOKIMANTÈ", href: "/dokimante" },
  { name: "KILTI", href: "/kilti" },
  { name: "ESPÒ", href: "/espo" },
  { name: "EDIKASYON", href: "/edikasyon" },
  { name: "TOURIS", href: "/touris" },
  { name: "SOUS-HTIME", href: "/sous-htime" },
  { name: "KONTAK", href: "/kontak" },
];

const jouYo: Record<string, string> = {
  Monday: "Lendi",
  Tuesday: "Madi",
  Wednesday: "Mèkredi",
  Thursday: "Jedi",
  Friday: "Vandredi",
  Saturday: "Samdi",
  Sunday: "Dimanch",
};

const mwaYo: Record<string, string> = {
  January: "janvye",
  February: "fevriye",
  March: "mas",
  April: "avril",
  May: "me",
  June: "jen",
  July: "jiyè",
  August: "out",
  September: "septanm",
  October: "oktòb",
  November: "novanm",
  December: "desanm",
};

function getHaitiDateTime() {
  const now = new Date();
  const timezone = "America/Port-au-Prince";

  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).formatToParts(now);

  const weekday =
    dateParts.find((part) => part.type === "weekday")?.value || "";

  const month =
    dateParts.find((part) => part.type === "month")?.value || "";

  const day =
    dateParts.find((part) => part.type === "day")?.value || "";

  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);

  return {
    date: `${jouYo[weekday] || weekday} ${day} ${mwaYo[month] || month}`,
    time,
  };
}

function SectionTitle({
  title,
  subtitle,
  light = false,
}: {
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-7 border-l-4 border-red-700 pl-4">
      <h2
        className={`text-2xl font-black tracking-tight ${
          light ? "text-white" : "text-neutral-900"
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-1 text-sm ${
            light ? "text-neutral-400" : "text-neutral-500"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* KAT ATIK INIFÒM POU PAJ AKEY LA */
function UniformNewsCard({ article }: { article: NewsArticle }) {
  return (
    <article className="flex h-[500px] min-w-0 flex-col overflow-hidden border border-neutral-200 bg-white">
      <Link
        href={`/atik/${article.slug}`}
        className="block h-48 shrink-0 overflow-hidden bg-neutral-100"
      >
        {article.image_url ? (
          <img
            src={article.image_url}
            alt={article.title}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-neutral-200 text-sm text-neutral-500">
            HTIME — AKTYALITE
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="shrink-0 text-xs font-black tracking-wider text-red-700">
          {article.category || "AKTYALITE"}
        </p>

        <h3 className="mt-2 h-14 shrink-0 overflow-hidden text-lg font-bold leading-7">
          <Link
            href={`/atik/${article.slug}`}
            className="line-clamp-2 transition hover:text-red-700"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-2 h-[72px] shrink-0 overflow-hidden text-sm leading-6 text-neutral-600 line-clamp-3">
          {article.description || "Dekouvri plis enfòmasyon sou sijè sa a sou HTIME."}
        </p>

        <div className="mt-auto">
          <p className="mb-3 truncate border-t border-neutral-100 pt-3 text-xs text-neutral-500">
            Pa <span className="font-bold text-neutral-800">{article.author || "Redaksyon HTIME"}</span>
          </p>

          <Link
            href={`/atik/${article.slug}`}
            className="flex w-full items-center justify-center gap-2 bg-red-700 px-4 py-3 text-xs font-black tracking-wider text-white transition hover:bg-red-800"
          >
            LI PLIS
            <span className="text-base">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [dateTime, setDateTime] = useState<{
    date: string;
    time: string;
  } | null>(null);

  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    async function loadPublishedNews() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("articles")
          .select(
            "id, title, slug, description, image_url, category, author, created_at"
          )
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(10);

        if (error) {
          console.error("Erè chajman nouvèl HTIME:", error);
          return;
        }

        setNewsArticles(data || []);
      } catch (error) {
        console.error("Pwoblèm koneksyon ak Supabase:", error);
      } finally {
        setNewsLoading(false);
      }
    }

    void loadPublishedNews();
  }, []);

  useEffect(() => {
    const updateClock = () => {
      setDateTime(getHaitiDateTime());
    };

    updateClock();

    const interval = setInterval(updateClock, 30000);

    return () => clearInterval(interval);
  }, []);

  function handleNavigation(targetId: string) {
    setMenuOpen(false);

    window.setTimeout(() => {
      const section = document.getElementById(targetId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 100);
  }

  const featuredArticle = newsArticles[0];
  const otherArticles = newsArticles.slice(1);

  return (
    <main
      id="akèy"
      className="min-h-screen overflow-x-hidden bg-white text-neutral-900"
    >
      {/* BAR ENFÒMASYON, DAT AK LÈ */}
      <div className="bg-neutral-950 px-4 py-2 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 text-xs sm:flex-row">
          <p className="font-medium">
            HTIME — Fòme, Enfòme epi Enspire
          </p>

          <div className="flex items-center gap-3 font-semibold text-neutral-300">
            <span>{dateTime?.date || "Ayiti"}</span>
            <span className="text-neutral-600">|</span>

            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              {dateTime?.time || "--:--"}
              <span className="text-neutral-400">AYITI</span>
            </span>
          </div>
        </div>
      </div>

      {/* HEADER */}
      <header className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between gap-4 border-b py-5">
          <Link href="/" aria-label="HTIME Akèy">
            <h1 className="text-4xl font-black tracking-tighter text-red-700">
              HTIME<span className="text-neutral-900">.</span>
            </h1>

            <p className="text-xs font-semibold tracking-widest text-neutral-500">
              KONEKTE AK AYITI
            </p>
          </Link>

          <div className="flex gap-3 text-xs font-bold">
            <a href="#" className="text-red-700">
              KREYÒL
            </a>

            <a href="#" className="text-neutral-500 hover:text-red-700">
              FR
            </a>

            <a href="#" className="text-neutral-500 hover:text-red-700">
              EN
            </a>
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="border-b py-3">
          <div className="flex justify-end md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={
                menuOpen
                  ? "Fèmen meni navigasyon"
                  : "Ouvri meni navigasyon"
              }
              aria-expanded={menuOpen}
              aria-controls="navigation-principale"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-neutral-300 text-2xl font-bold transition hover:border-red-700 hover:text-red-700"
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>

          <nav
            id="navigation-principale"
            className={`${
              menuOpen ? "flex" : "hidden"
            } mt-4 flex-col gap-4 text-sm font-bold md:mt-0 md:flex md:flex-row md:flex-wrap md:gap-x-7 md:gap-y-3`}
          >
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="transition hover:text-red-700"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* FLASH ENFO */}
      <section className="mx-auto max-w-7xl px-5 pt-5">
        <Link
          href="/tout-nouvel"
          className="flex flex-col gap-3 border border-red-700 sm:flex-row sm:items-stretch sm:gap-0"
        >
          <div className="flex shrink-0 items-center justify-center gap-2 bg-red-700 px-5 py-4 text-white">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />

            <span className="text-sm font-black tracking-wider">
              FLASH ENFO
            </span>
          </div>

          <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-3">
            <p className="text-sm font-bold leading-6 text-neutral-800">
              Rete konekte ak HTIME pou dènye enfòmasyon sou Ayiti ak sou mond lan.
            </p>

            <span className="shrink-0 text-lg font-black text-red-700">
              →
            </span>
          </div>
        </Link>
      </section>

      {/* GWO TIT JOUNEN AN */}
      <section className="mx-auto max-w-7xl px-5 py-10">
        <SectionTitle
          title="GWO TIT JOUNEN AN"
          subtitle="Enfòmasyon ki enpòtan pou ou"
        />

        {newsLoading ? (
          <div className="py-12 text-center text-neutral-500">
            Ap chaje dènye nouvèl yo...
          </div>
        ) : !featuredArticle ? (
          <div className="rounded-xl bg-neutral-100 p-10 text-center">
            <h3 className="text-xl font-bold">
              Byenveni sou HTIME
            </h3>

            <p className="mt-3 text-sm text-neutral-600">
              Nouvo nouvèl ak atik yo ap parèt isit la lè ekip HTIME la pibliye yo.
            </p>
          </div>
        ) : (
          <>
            {/* PREMYE NOUVÈL */}
            <article className="grid overflow-hidden border border-neutral-200 md:grid-cols-2">
              <div className="relative min-h-[280px] overflow-hidden bg-neutral-200 md:min-h-[420px]">
                <Link
                  href={`/atik/${featuredArticle.slug}`}
                  className="absolute inset-0 block"
                >
                  {featuredArticle.image_url ? (
                    <img
                      src={featuredArticle.image_url}
                      alt={featuredArticle.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-neutral-200 text-sm text-neutral-500">
                      HTIME — AKTYALITE
                    </div>
                  )}
                </Link>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-10">
                <p className="text-xs font-black tracking-widest text-red-700">
                  {featuredArticle.category || "AKTYALITE"}
                </p>

                <h3 className="editorial-title mt-4 text-3xl sm:text-4xl">
                  <Link
                    href={`/atik/${featuredArticle.slug}`}
                    className="transition hover:text-red-700"
                  >
                    {featuredArticle.title}
                  </Link>
                </h3>

                {featuredArticle.description && (
                  <p className="editorial-description mt-5">
                    {featuredArticle.description}
                  </p>
                )}

                <Link
                  href={`/atik/${featuredArticle.slug}`}
                  className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-sm font-black text-white transition hover:bg-red-800"
                >
                  LI ATIK KONPLÈ A
                  <span className="text-lg">→</span>
                </Link>
              </div>
            </article>

            {/* LÒT NOUVÈL YO — KAT INIFÒM */}
            {otherArticles.length > 0 && (
              <div className="mt-10 grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-4">
                {otherArticles.map((article) => (
                  <UniformNewsCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* DÈNYE AKTYALITE — KAT INIFÒM */}
      <section
        id="aktyalite"
        className="scroll-mt-6 mx-auto max-w-7xl px-5 py-12"
      >
        <SectionTitle
          title="DÈNYE AKTYALITE"
          subtitle="Rete konekte ak sa k ap pase"
        />

        {newsLoading ? (
          <div className="py-10 text-center text-neutral-500">
            Ap chaje nouvèl yo...
          </div>
        ) : newsArticles.length === 0 ? (
          <p className="rounded-lg bg-neutral-100 p-8 text-center text-neutral-600">
            Pa gen atik ki pibliye pou kounye a.
          </p>
        ) : (
          <div className="grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {newsArticles.slice(0, 8).map((article) => (
              <UniformNewsCard key={article.id} article={article} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/tout-nouvel"
            className="inline-block bg-red-700 px-7 py-3 text-sm font-bold text-white transition hover:bg-red-800"
          >
            TOUT NOUVÈL YO →
          </Link>
        </div>
      </section>

      {/* HTIME VIDEYO */}
      <section
        id="videyo"
        className="bg-neutral-950 py-14"
      >
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle
            title="HTIME VIDEYO"
            subtitle="Gade, dekouvri epi aprann"
            light
          />

          <div className="grid gap-7 md:grid-cols-3">
            {videos.map((video) => (
              <Link
                key={video.id}
                href={video.href}
                className="group block"
              >
                <article>
                  <div className="relative overflow-hidden">
                    <img
                      src={video.image}
                      alt={video.title}
                      className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute bottom-3 left-3 rounded bg-red-700 px-3 py-2 text-xs font-bold text-white">
                      ▶️ GADE
                    </span>
                  </div>

                  <p className="mt-4 text-xs font-black text-red-400">
                    {video.type}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-white transition group-hover:text-red-400">
                    {video.title}
                  </h3>
                </article>
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/videyo"
              className="inline-block border border-white px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-neutral-950"
            >
              TOUT VIDEYO YO →
            </Link>
          </div>
        </div>
      </section>

      {/* DÈNYE ENTÈVYOU */}
      <section
        id="entervyou"
        className="mx-auto max-w-7xl scroll-mt-6 px-5 py-14"
      >
        <SectionTitle
          title="DÈNYE ENTÈVYOU"
          subtitle="Pawòl, eksperyans ak refleksyon pèsonalite nou yo"
        />

        <div className="grid overflow-hidden border border-neutral-200 md:grid-cols-2">
          <div className="relative min-h-[280px] overflow-hidden bg-neutral-200 md:min-h-[420px]">
            <img
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=1200"
              alt="Envite espesyal nan yon entèvyou"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-105"
            />

            <span className="absolute bottom-4 left-4 bg-red-700 px-4 py-2 text-xs font-black tracking-wider text-white">
              ENTÈVYOU ESPESYAL
            </span>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="text-xs font-black tracking-widest text-red-700">
              RANDEVOU AK HTIME
            </p>

            <h3 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
              Dekouvri istwa, vizyon ak eksperyans pèsonalite ayisyen yo
            </h3>

            <p className="mt-5 text-sm leading-7 text-neutral-600 sm:text-base">
              HTIME bay lapawòl ak moun k ap fè diferans nan sosyete a.
              Atravè entèvyou nou yo, dekouvri lide, eksperyans,
              temwayaj ak pwojè ki kapab fòme, enfòme epi enspire.
            </p>

            <Link
              href="/entervyou"
              className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-sm font-black text-white transition hover:bg-red-800"
            >
              GADE ENTÈVYOU YO
              <span className="text-lg">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* DÈNYE DOKIMANTÈ */}
      <section
        id="dokimante"
        className="bg-neutral-950 py-14"
      >
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle
            title="DÈNYE DOKIMANTÈ"
            subtitle="Istwa, dekouvèt ak patrimwàn pou tout jenerasyon"
            light
          />

          <Link
            href="/dokimante"
            className="group mb-8 grid overflow-hidden bg-neutral-900 md:grid-cols-2"
          >
            <div className="relative min-h-[260px] overflow-hidden md:min-h-[380px]">
              <img
                src={documentaries[0].image}
                alt={documentaries[0].title}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <span className="absolute bottom-4 left-4 bg-red-700 px-4 py-2 text-xs font-black text-white">
                DOKIMANTÈ AN VEDET
              </span>
            </div>

            <div className="flex flex-col justify-center p-6 sm:p-10">
              <p className="text-xs font-black tracking-widest text-red-400">
                PWODIKSYON HTIME
              </p>

              <h3 className="mt-4 text-2xl font-black leading-tight text-white sm:text-3xl">
                {documentaries[0].title}
              </h3>

              <p className="mt-4 text-sm leading-7 text-neutral-300">
                {documentaries[0].description}
              </p>

              <span className="mt-7 inline-flex w-fit items-center gap-3 bg-red-700 px-6 py-3 text-sm font-black text-white transition group-hover:bg-red-800">
                GADE DOKIMANTÈ A →
              </span>
            </div>
          </Link>

          <div className="grid gap-7 sm:grid-cols-2">
            {documentaries.slice(1).map((documentary) => (
              <Link
                key={documentary.id}
                href="/dokimante"
                className="group block"
              >
                <div className="overflow-hidden">
                  <img
                    src={documentary.image}
                    alt={documentary.title}
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <p className="mt-4 text-xs font-black tracking-wider text-red-400">
                  DOKIMANTÈ HTIME
                </p>

                <h3 className="mt-2 text-xl font-bold text-white transition group-hover:text-red-400">
                  {documentary.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  {documentary.description}
                </p>

                <span className="mt-4 inline-block text-sm font-bold text-red-400">
                  DEKOUVRI PLIS →
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/dokimante"
              className="inline-block border border-white px-7 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-neutral-950"
            >
              TOUT DOKIMANTÈ YO →
            </Link>
          </div>
        </div>
      </section>

      {/* KILTI, ESPÒ, EDIKASYON, TOURIS */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <SectionTitle
          title="DEKOUVRI PLIS SOU AYITI"
          subtitle="Kilti, espò, edikasyon ak touris"
        />

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <article key={category.name} className="group">
              <Link href={category.href} className="block">
                <img
                  src={category.image}
                  alt={`Imaj demonstrasyon ${category.name}`}
                  className="h-52 w-full object-cover transition duration-300 group-hover:brightness-90"
                />

                <h3 className="mt-4 text-xl font-black transition group-hover:text-red-700">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  {category.description}
                </p>

                <span className="mt-3 inline-block text-sm font-bold text-red-700">
                  DEKOUVRI PLIS →
                </span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* PREZANTASYON HTIME */}
      <section className="bg-neutral-100 px-5 py-14">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-black">
            BYENVINI SOUS-HTIME
          </h2>

          <p className="mt-5 text-lg leading-8 text-neutral-700">
            HTIME se yon platfòm medya dijital ki la pou fòme,
            enfòme epi enspire. Nou konekte Ayiti ak dyaspora a
            atravè nouvèl, entèvyou, repòtaj, kilti, edikasyon,
            espò ak touris.
          </p>

          <p className="mt-5 font-black text-red-700">
            KONEKTE AK AYITI
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-neutral-950 px-5 py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <Link href="/" className="text-3xl font-black text-red-600">
              HTIME.
            </Link>

            <p className="mt-3 text-sm text-neutral-300">
              Konekte Ak Ayiti
            </p>

            <p className="mt-2 text-sm text-neutral-400">
              Fòme, Enfòme epi Enspire.
            </p>
          </div>

          <div>
            <h3 className="font-bold">
              SEKSYON NOU YO
            </h3>

            <ul className="mt-4 space-y-2 text-sm text-neutral-300">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="transition hover:text-red-400"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold">
              LANG
            </h3>

            <p className="mt-4 text-sm text-neutral-300">
              Kreyòl Ayisyen
            </p>

            <p className="mt-2 text-sm text-neutral-300">
              Français
            </p>

            <p className="mt-2 text-sm text-neutral-300">
              English
            </p>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-neutral-800 pt-6 text-center text-xs text-neutral-400">
          ©️ 2026 HTIME. Tout dwa rezève.
        </div>
      </footer>
    </main>
  );
}