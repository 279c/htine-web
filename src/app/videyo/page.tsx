"use client";

import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getTranslations } from "../../lib/translation";
import { useLanguage } from "../language-provider";
import { useTheme } from "../theme-provider";

type Language = "ht" | "fr" | "en";

type Video = {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  category: string;
  author: string;
  createdAt: string;
};

const navigation = [
  { key: "news", href: "/tout-nouvel" },
  { key: "interviews", href: "/entervyou" },
  { key: "videos", href: "/videyo" },
  { key: "shows", href: "/emisyon" },
  { key: "documentaries", href: "/dokimante" },
  { key: "culture", href: "/kilti" },
  { key: "sports", href: "/espo" },
  { key: "education", href: "/edikasyon" },
  { key: "tourism", href: "/touris" },
  { key: "sources", href: "/sous-htime" },
  { key: "contact", href: "/kontak" },
];

const labels = {
  ht: {
    slogan: "Fòme, Enfòme epi Enspire",
    nav: ["Aktyalite", "Entèvyou", "Videyo", "Emisyon", "Dokimantè", "Kilti", "Espò", "Edikasyon", "Touris", "Sous-HTIME", "Kontak"],
    home: "Akèy",
    eyebrow: "HTIME | Konekte Ak Ayiti",
    title: "Videyo",
    intro: "Gade repòtaj, emisyon, dokimantè ak lòt pwodiksyon ki fòme, enfòme epi enspire.",
    heroLabel: "HTIME VIDEYO",
    heroTitle: "Imaj, istwa ak temwayaj ki konekte nou ak Ayiti.",
    heroDescription: "Dekouvri reyalite peyi a atravè repòtaj, konvèsasyon ak pwodiksyon videyo.",
    search: "Chèche yon videyo",
    searchPlaceholder: "Ekri yon tit, yon sijè oswa yon non otè...",
    all: "TOUT",
    latest: "Dènye videyo yo",
    videos: "videyo",
    watch: "Gade videyo a",
    author: "Reyalizasyon",
    loading: "Ap chaje videyo yo...",
    error: "Nou pa kapab chaje videyo yo. Tanpri eseye ankò.",
    retry: "Eseye ankò",
    empty: "Pa gen videyo ki pibliye pou kounye a.",
    noResults: "Pa gen videyo ki koresponn ak rechèch sa a.",
    tryAgain: "Eseye yon lòt mo oswa chwazi yon lòt kategori.",
    reset: "Reyajiste rechèch la",
    about: "Konekte ak Ayiti atravè imaj",
    aboutText: "HTIME pote istwa, kilti, reyalite ak talan ayisyen yo pi pre ou. Dekouvri kontni ki ede w konprann peyi a epi wè potansyèl li.",
    explore: "Eksplore lòt seksyon yo",
    footer: "Tout dwa rezève.",
    privacy: "Konfidansyalite",
    terms: "Kondisyon itilizasyon",
    menu: "Ouvri navigasyon",
    close: "Fèmen navigasyon",
  },
  fr: {
    slogan: "Former, Informer et Inspirer",
    nav: ["Actualités", "Entretiens", "Vidéos", "Émissions", "Documentaires", "Culture", "Sports", "Éducation", "Tourisme", "Sources-HTIME", "Contact"],
    home: "Accueil",
    eyebrow: "HTIME | Connecté à Haïti",
    title: "Vidéos",
    intro: "Regardez des reportages, émissions, documentaires et autres productions pour former, informer et inspirer.",
    heroLabel: "HTIME VIDÉO",
    heroTitle: "Des images, des histoires et des témoignages qui nous relient à Haïti.",
    heroDescription: "Découvrez les réalités du pays à travers des reportages, des conversations et des productions vidéo.",
    search: "Rechercher une vidéo",
    searchPlaceholder: "Saisissez un titre, un sujet ou un auteur...",
    all: "TOUT",
    latest: "Dernières vidéos",
    videos: "vidéos",
    watch: "Regarder la vidéo",
    author: "Réalisation",
    loading: "Chargement des vidéos...",
    error: "Impossible de charger les vidéos. Veuillez réessayer.",
    retry: "Réessayer",
    empty: "Aucune vidéo publiée pour le moment.",
    noResults: "Aucune vidéo ne correspond à votre recherche.",
    tryAgain: "Essayez un autre mot ou choisissez une autre catégorie.",
    reset: "Réinitialiser la recherche",
    about: "Connecté à Haïti par l'image",
    aboutText: "HTIME rapproche de vous les histoires, la culture, les réalités et les talents haïtiens. Découvrez des contenus pour mieux comprendre le pays et son potentiel.",
    explore: "Explorer les autres rubriques",
    footer: "Tous droits réservés.",
    privacy: "Confidentialité",
    terms: "Conditions d'utilisation",
    menu: "Ouvrir la navigation",
    close: "Fermer la navigation",
  },
  en: {
    slogan: "Educate, Inform and Inspire",
    nav: ["News", "Interviews", "Videos", "Shows", "Documentaries", "Culture", "Sports", "Education", "Tourism", "HTIME Sources", "Contact"],
    home: "Home",
    eyebrow: "HTIME | Connected to Haiti",
    title: "Videos",
    intro: "Watch reports, shows, documentaries and other productions that educate, inform and inspire.",
    heroLabel: "HTIME VIDEO",
    heroTitle: "Images, stories and testimonies that connect us to Haiti.",
    heroDescription: "Discover the realities of the country through reports, conversations and video productions.",
    search: "Search for a video",
    searchPlaceholder: "Enter a title, topic or author's name...",
    all: "ALL",
    latest: "Latest videos",
    videos: "videos",
    watch: "Watch video",
    author: "Produced by",
    loading: "Loading videos...",
    error: "We couldn't load the videos. Please try again.",
    retry: "Try again",
    empty: "No videos have been published yet.",
    noResults: "No videos match your search.",
    tryAgain: "Try another keyword or choose another category.",
    reset: "Reset search",
    about: "Connected to Haiti through images",
    aboutText: "HTIME brings Haitian stories, culture, realities and talent closer to you. Discover content that helps you understand the country and see its potential.",
    explore: "Explore other sections",
    footer: "All rights reserved.",
    privacy: "Privacy",
    terms: "Terms of use",
    menu: "Open navigation",
    close: "Close navigation",
  },
};

function getEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }

    if (host.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;

      if (parsed.pathname.startsWith("/embed/")) return url;
      if (parsed.pathname.startsWith("/shorts/")) {
        return `https://www.youtube.com/embed/${parsed.pathname.split("/")[2]}`;
      }
    }

    if (host.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }

    return null;
  } catch {
    return null;
  }
}

function formatDate(date: string, language: string) {
  if (!date) return "";

  try {
    const locale =
      language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT";

    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return "";
  }
}


function getHaitiDateTime(language: Language) {
  const now = new Date();
  const locale =
    language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "ht-HT";

  const date = new Intl.DateTimeFormat(locale, {
    timeZone: "America/Port-au-Prince",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  const time = new Intl.DateTimeFormat(locale, {
    timeZone: "America/Port-au-Prince",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);

  return { date, time };
}

export default function VideosPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const pageText = labels[language] || labels.ht;
  const siteText = getTranslations(language);
  const haitiLabel = language === "fr" ? "Haïti" : language === "en" ? "Haiti" : "Ayiti";
  const isDark = theme === "dark";
  const translatedNavigation = navigation.map((item) => ({
    ...item,
    name: siteText[item.key as keyof typeof siteText].toUpperCase(),
  }));

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("TOUT");
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dateTime, setDateTime] = useState<{ date: string; time: string } | null>(null);
  useEffect(() => {
    const updateClock = () => setDateTime(getHaitiDateTime(language));
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, [language]);

  useEffect(() => {
    let active = true;

    async function loadVideos() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();

        const { data, error: queryError } = await supabase
          .from("videos")
          .select("id,title,description,thumbnail,video_url,category,author,created_at")
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (queryError) throw queryError;

        if (!active) return;

        setVideos(
          (data || []).map((video) => ({
            id: video.id,
            title: video.title || "",
            description: video.description || "",
            thumbnail: video.thumbnail || "",
            videoUrl: video.video_url || "",
            category: video.category || "Aktualite",
            author: video.author || "",
            createdAt: video.created_at || "",
          }))
        );
      } catch (loadError) {
        console.error("Erè chajman videyo yo:", loadError);
        if (active) setError(pageText.error);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadVideos();

    return () => {
      active = false;
    };
  }, [pageText.error]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(videos.map((video) => video.category).filter(Boolean))
    );

    return ["TOUT", ...unique];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return videos.filter((video) => {
      const matchesCategory =
        activeCategory === "TOUT" || video.category === activeCategory;

      const searchableText = [
        video.title,
        video.description,
        video.category,
        video.author,
      ]
        .join(" ")
        .toLocaleLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [videos, search, activeCategory]);

  const featuredVideo = filteredVideos[0] || null;
  const remainingVideos = filteredVideos.slice(1);

  const bg = isDark ? "bg-[#101010] text-white" : "bg-white text-gray-950";
  const muted = isDark ? "text-gray-400" : "text-gray-600";
  const border = isDark ? "border-white/10" : "border-gray-200";
  const card = isDark ? "bg-[#191919] border-white/10" : "bg-white border-gray-200";

  return (
    <main className={`min-h-screen ${bg}`}>
      {/* BAR ENFÒMASYON */}


      {/* HEADER MENM JAN AK PAJ AKEY LA */}


      <section className="mx-auto max-w-7xl px-5 pb-8 pt-12 md:pt-16">
        <div className={`mb-9 border-b-2 border-red-600 pb-7`}>
          <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-red-600">
            {pageText.eyebrow}
          </p>
          <h1 className="text-4xl font-black tracking-tight md:text-6xl">
            {pageText.title}
          </h1>
          <p className={`mt-4 max-w-2xl text-base leading-8 ${muted}`}>
            {pageText.intro}
          </p>
        </div>

        <div className="mb-12 grid overflow-hidden rounded-2xl bg-[#111] md:grid-cols-2">
          <div className="flex flex-col justify-center p-7 text-white md:p-12">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.22em] text-red-500">
              {pageText.heroLabel}
            </p>
            <h2 className="max-w-xl text-3xl font-black leading-tight md:text-4xl">
              {pageText.heroTitle}
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300">
              {pageText.heroDescription}
            </p>
          </div>

          <div className="relative min-h-64 bg-gray-900">
            {featuredVideo?.thumbnail ? (
              <img
                src={featuredVideo.thumbnail}
                alt={featuredVideo.title}
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 to-black">
                <span className="text-7xl font-black text-red-600/80">H.</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
            {featuredVideo && (
              <button
                type="button"
                onClick={() => setSelectedVideo(featuredVideo)}
                className="absolute bottom-6 left-6 inline-flex items-center gap-3 rounded-full bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <span className="text-lg">▶</span>
                {pageText.watch}
              </button>
            )}
          </div>
        </div>

        <div className="mb-7 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <label htmlFor="video-search" className="mb-2 block text-sm font-bold">
              {pageText.search}
            </label>
            <input
              id="video-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={pageText.searchPlaceholder}
              className={`w-full rounded-xl border ${border} ${isDark ? "bg-[#191919] text-white placeholder:text-gray-500" : "bg-white text-gray-900"} px-4 py-3.5 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/10`}
            />
          </div>
          <p className={`pb-3 text-sm ${muted}`}>
            {filteredVideos.length} {pageText.videos}
          </p>
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wide transition ${
                  active
                    ? "bg-red-600 text-white"
                    : `border ${border} ${muted} hover:border-red-600 hover:text-red-600`
                }`}
              >
                {category === "TOUT" ? pageText.all : category}
              </button>
            );
          })}
        </div>

        <div className={`mb-6 flex items-center justify-between border-b ${border} pb-4`}>
          <h2 className="text-2xl font-black md:text-3xl">{pageText.latest}</h2>
          <span className="text-xs font-semibold text-red-600">
            {filteredVideos.length} {pageText.videos}
          </span>
        </div>

        {loading ? (
          <div className={`rounded-xl border ${border} py-20 text-center ${muted}`}>
            {pageText.loading}
          </div>
        ) : error ? (
          <div className={`rounded-xl border border-red-200 px-5 py-16 text-center`}>
            <p className="font-semibold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              {pageText.retry}
            </button>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className={`rounded-xl border ${border} px-5 py-16 text-center`}>
            <h3 className="text-xl font-bold">
              {videos.length === 0 ? pageText.empty : pageText.noResults}
            </h3>
            <p className={`mt-2 text-sm ${muted}`}>
              {videos.length === 0 ? pageText.aboutText : pageText.tryAgain}
            </p>
            {videos.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("TOUT");
                }}
                className="mt-5 font-bold text-red-600 hover:underline"
              >
                {pageText.reset}
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {(featuredVideo ? [featuredVideo, ...remainingVideos] : []).map((video) => (
              <article
                key={video.id}
                className={`group overflow-hidden rounded-xl border ${card} transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedVideo(video)}
                  className="relative block aspect-video w-full overflow-hidden bg-gray-900 text-left"
                >
                  {video.thumbnail ? (
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-800 to-black">
                      <span className="text-5xl font-black text-red-600">H.</span>
                    </div>
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition group-hover:bg-black/35">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-xl text-white shadow-lg transition group-hover:scale-110">
                      ▶
                    </span>
                  </span>
                  <span className="absolute bottom-3 left-3 rounded bg-red-600 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white">
                    {video.category}
                  </span>
                </button>

                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-red-600">
                    <span>{video.category}</span>
                    {video.createdAt && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className={muted}>
                          {formatDate(video.createdAt, language)}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mb-3 text-xl font-black leading-snug">
                    {video.title}
                  </h3>

                  {video.description && (
                    <p className={`mb-4 line-clamp-3 text-sm leading-6 ${muted}`}>
                      {video.description}
                    </p>
                  )}

                  {video.author && (
                    <p className={`mb-4 text-xs ${muted}`}>
                      {pageText.author}: <span className="font-semibold">{video.author}</span>
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedVideo(video)}
                    className="inline-flex items-center gap-2 border-t border-red-600 pt-3 text-sm font-bold text-red-600 transition hover:text-red-700"
                  >
                    {pageText.watch}
                    <span>▶</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 pt-8">
        <div className="rounded-2xl bg-[#111] px-7 py-10 text-white md:px-12 md:py-14">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-red-500">
            HTIME
          </p>
          <h2 className="max-w-2xl text-3xl font-black md:text-4xl">
            {pageText.about}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-300">
            {pageText.aboutText}
          </p>
          <Link
            href="/tout-nouvel"
            className="mt-7 inline-flex rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700"
          >
            {pageText.explore}
          </Link>
        </div>
      </section>



      {selectedVideo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-xl bg-black"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 bg-[#151515] px-5 py-4 text-white">
              <h2 className="line-clamp-2 text-sm font-bold md:text-base">
                {selectedVideo.title}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedVideo(null)}
                aria-label="Close video"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl hover:bg-red-600"
              >
                ×
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {getEmbedUrl(selectedVideo.videoUrl) ? (
                <iframe
                  src={getEmbedUrl(selectedVideo.videoUrl) || ""}
                  title={selectedVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video
                  src={selectedVideo.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full"
                >
                  Navigatè ou a pa sipòte videyo sa a.
                </video>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}