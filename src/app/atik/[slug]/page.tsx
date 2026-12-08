"use client";

import { SocialLinks } from "@/components/social-links";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/app/language-provider";
import { useTheme } from "@/app/theme-provider";

type DatabaseArticle = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  image_url: string | null;
  video_url: string | null;
  category: string | null;
  author: string | null;
  created_at: string;
  status: string;
  title_fr: string | null;
  description_fr: string | null;
  content_fr: string | null;
  title_en: string | null;
  description_en: string | null;
  content_en: string | null;
};

const translations = {
  ht: {
    back: "Retounen nan tout nouvèl yo",
    loading: "N ap chèche atik la...",
    notFound: "Atik sa a pa disponib oswa li pa pibliye.",
    error: "Nou pa kapab chaje atik sa a kounye a.",
    author: "Otè",
    date: "Dat piblikasyon",
    video: "Gade videyo a",
    home: "Akèy",
    news: "Aktyalite",
    slogan: "Konekte Ak Ayiti",
    footer: "Fòme, Enfòme epi Enspire",
  },
  fr: {
    back: "Retour à toutes les actualités",
    loading: "Chargement de l’article...",
    notFound: "Cet article n’est pas disponible ou n’a pas été publié.",
    error: "Impossible de charger cet article pour le moment.",
    author: "Auteur",
    date: "Date de publication",
    video: "Regarder la vidéo",
    home: "Accueil",
    news: "Actualités",
    slogan: "Connecter avec Haïti",
    footer: "Former, Informer et Inspirer",
  },
  en: {
    back: "Back to all news",
    loading: "Loading article...",
    notFound: "This article is unavailable or has not been published.",
    error: "We cannot load this article right now.",
    author: "Author",
    date: "Publication date",
    video: "Watch the video",
    home: "Home",
    news: "News",
    slogan: "Connect with Haiti",
    footer: "Educate, Inform and Inspire",
  },
};

function ArrowLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function PublicArticleContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const { language } = useLanguage();
  const { theme } = useTheme();

  const currentLanguage =
    language === "fr" || language === "en" ? language : "ht";

  const text = translations[currentLanguage];
  const isDark = theme === "dark";

  const [article, setArticle] = useState<DatabaseArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadArticle() {
      if (!slug) return;

      setLoading(true);
      setError(false);
      setArticle(null);

      try {
        const supabase = createClient();

        const { data, error: queryError } = await supabase
          .from("articles")
          .select("*")
          .eq("slug", slug)
          .eq("status", "published")
          .maybeSingle();

        if (queryError) {
          throw queryError;
        }

        if (active) {
          setArticle(data as DatabaseArticle | null);
        }
      } catch (err) {
        console.error("Erreur chargement article:", err);

        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadArticle();

    return () => {
      active = false;
    };
  }, [slug]);

  const title =
    !article
      ? ""
      : currentLanguage === "fr"
        ? article.title_fr || article.title
        : currentLanguage === "en"
          ? article.title_en || article.title
          : article.title;

  const description =
    !article
      ? ""
      : currentLanguage === "fr"
        ? article.description_fr || article.description || ""
        : currentLanguage === "en"
          ? article.description_en || article.description || ""
          : article.description || "";

  const content =
    !article
      ? ""
      : currentLanguage === "fr"
        ? article.content_fr || article.content || ""
        : currentLanguage === "en"
          ? article.content_en || article.content || ""
          : article.content || "";

  const formattedDate = article?.created_at
    ? new Intl.DateTimeFormat(
        currentLanguage === "fr"
          ? "fr-FR"
          : currentLanguage === "en"
            ? "en-US"
            : "ht-HT",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "America/Port-au-Prince",
        }
      ).format(new Date(article.created_at))
    : "";

  const videoUrl = article?.video_url || "";
  const isDirectVideo =
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(videoUrl);

  return (
    <main
      className={`min-h-screen ${
        isDark
          ? "bg-gray-950 text-gray-100"
          : "bg-white text-gray-900"
      }`}
    >
      <div
        className={`border-b ${
          isDark
            ? "border-gray-800 bg-gray-900"
            : "border-gray-200 bg-gray-50"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <Link
            href="/"
            className="text-sm font-semibold text-red-600 transition hover:text-red-700"
          >
            {text.home}
          </Link>

          <Link
            href="/tout-nouvel"
            className="text-sm font-semibold text-red-600 transition hover:text-red-700"
          >
            {text.news}
          </Link>
        </div>
      </div>



      <div className="mx-auto max-w-5xl px-5 py-8 md:py-12">
        <Link
          href="/tout-nouvel"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-red-600 transition hover:gap-3"
        >
          <ArrowLeftIcon />
          {text.back}
        </Link>

        {loading && (
          <div className="py-24 text-center">
            <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-red-600" />
            <p className="text-base">{text.loading}</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            {text.error}
          </div>
        )}

        {!loading && !error && !article && (
          <div className="rounded-2xl border border-gray-200 p-10 text-center">
            <h1 className="mb-3 text-2xl font-bold">
              {text.notFound}
            </h1>

            <Link
              href="/tout-nouvel"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              {text.back}
              <ArrowRightIcon />
            </Link>
          </div>
        )}

        {!loading && !error && article && (
          <article>
            <div className="mb-6 flex flex-wrap items-center gap-3">
              {article.category && (
                <span className="rounded-full bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
                  {article.category}
                </span>
              )}

              {formattedDate && (
                <span
                  className={`text-sm ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  {formattedDate}
                </span>
              )}
            </div>

            <h1 className="mb-6 text-3xl font-black leading-tight tracking-tight md:text-5xl">
              {title}
            </h1>

            {description && (
              <p
                className={`mb-8 border-l-4 border-red-600 pl-5 text-lg leading-relaxed md:text-xl ${
                  isDark ? "text-gray-300" : "text-gray-600"
                }`}
              >
                {description}
              </p>
            )}

            <div
              className={`mb-8 flex flex-wrap gap-x-8 gap-y-2 border-y py-4 text-sm ${
                isDark
                  ? "border-gray-800 text-gray-400"
                  : "border-gray-200 text-gray-500"
              }`}
            >
              {article.author && (
                <p>
                  <span className="font-semibold">{text.author}:</span>{" "}
                  {article.author}
                </p>
              )}

              {formattedDate && (
                <p>
                  <span className="font-semibold">{text.date}:</span>{" "}
                  {formattedDate}
                </p>
              )}
            </div>

            {article.image_url && (
              <figure className="mb-10 overflow-hidden rounded-2xl">
                <img
                  src={article.image_url}
                  alt={title}
                  className="max-h-[650px] w-full object-cover"
                />
              </figure>
            )}

            {videoUrl && (
              <div className="mb-10">
                {isDirectVideo ? (
                  <video
                    src={videoUrl}
                    controls
                    playsInline
                    className="w-full rounded-2xl bg-black"
                  >
                    Your browser does not support video playback.
                  </video>
                ) : (
                  <a
                    href={videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
                  >
                    {text.video}
                    <ArrowRightIcon />
                  </a>
                )}
              </div>
            )}

            {content && (
              <div
                className={`whitespace-pre-line text-base leading-8 md:text-lg ${
                  isDark ? "text-gray-200" : "text-gray-700"
                }`}
              >
                {content}
              </div>
            )}

            <div
              className={`mt-12 border-t pt-8 ${
                isDark ? "border-gray-800" : "border-gray-200"
              }`}
            >
              <Link
                href="/tout-nouvel"
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-700"
              >
                <ArrowLeftIcon />
                {text.back}
              </Link>
            </div>
          </article>
        )}
      </div>


    </main>
  );
}


export default function PublicArticlePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white px-5 text-gray-700">
          <p>Nap chaje atik la...</p>
        </main>
      }
    >
      <PublicArticleContent />
    </Suspense>
  );
}