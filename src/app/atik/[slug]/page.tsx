"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "../../language-provider";

type Language = "ht" | "fr" | "en";

type Article = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  content: string | null;
  image_url: string | null;
  category: string | null;
  author: string | null;
  created_at: string;
  title_fr: string | null;
  description_fr: string | null;
  content_fr: string | null;
  title_en: string | null;
  description_en: string | null;
  content_en: string | null;
};

type RelatedArticle = {
  id: string;
  slug: string;
  title: string;
  image_url: string | null;
  category: string | null;
  title_fr: string | null;
  title_en: string | null;
};

const translations = {
  ht: {
    home: "Akèy",
    back: "Retounen nan paj akèy la",
    loading: "Ap chaje atik la...",
    notFound: "Atik sa a pa disponib",
    share: "Pataje atik sa a",
    whatsapp: "Pataje sou WhatsApp",
    copy: "Kopye lyen atik la",
    copied: "✓ Lyen an kopye!",
    copyError: "Nou pa kapab kopye lyen an.",
    other: "Lòt atik",
    read: "Li atik la →",
    error: "Nou pa kapab chaje atik sa a. Tanpri eseye ankò.",
  },
  fr: {
    home: "Accueil",
    back: "Retour à la page d’accueil",
    loading: "Chargement de l’article...",
    notFound: "Cet article n’est pas disponible",
    share: "Partager cet article",
    whatsapp: "Partager sur WhatsApp",
    copy: "Copier le lien de l’article",
    copied: "✓ Lien copié !",
    copyError: "Impossible de copier le lien.",
    other: "Autres articles",
    read: "Lire l’article →",
    error: "Impossible de charger cet article. Veuillez réessayer.",
  },
  en: {
    home: "Home",
    back: "Back to homepage",
    loading: "Loading article...",
    notFound: "This article is not available",
    share: "Share this article",
    whatsapp: "Share on WhatsApp",
    copy: "Copy article link",
    copied: "✓ Link copied!",
    copyError: "Unable to copy the link.",
    other: "Other articles",
    read: "Read article →",
    error: "Unable to load this article. Please try again.",
  },
};

function getArticleTitle(
  article: Article | RelatedArticle,
  language: Language
) {
  if (language === "fr") {
    return article.title_fr || article.title;
  }

  if (language === "en") {
    return article.title_en || article.title;
  }

  return article.title;
}

function getArticleDescription(
  article: Article,
  language: Language
) {
  if (language === "fr") {
    return article.description_fr || article.description || "";
  }

  if (language === "en") {
    return article.description_en || article.description || "";
  }

  return article.description || "";
}

function getArticleContent(
  article: Article,
  language: Language
) {
  if (language === "fr") {
    return article.content_fr || article.content || "";
  }

  if (language === "en") {
    return article.content_en || article.content || "";
  }

  return article.content || "";
}

function getCategory(category: string | null, language: Language) {
  if (!category) return "";

  const categories: Record<string, Record<Language, string>> = {
    AYITI: {
      ht: "AYITI",
      fr: "HAÏTI",
      en: "HAITI",
    },
    ENTÈNASYONAL: {
      ht: "ENTÈNASYONAL",
      fr: "INTERNATIONAL",
      en: "INTERNATIONAL",
    },
    KILTI: {
      ht: "KILTI",
      fr: "CULTURE",
      en: "CULTURE",
    },
    ESPÒ: {
      ht: "ESPÒ",
      fr: "SPORTS",
      en: "SPORTS",
    },
    EDIKASYON: {
      ht: "EDIKASYON",
      fr: "ÉDUCATION",
      en: "EDUCATION",
    },
    TOURIS: {
      ht: "TOURIS",
      fr: "TOURISME",
      en: "TOURISM",
    },
  };

  const normalized = category.toUpperCase();

  return categories[normalized]?.[language] || category;
}

function formatDate(date: string, language: Language) {
  const locale = {
    ht: "ht-HT",
    fr: "fr-FR",
    en: "en-GB",
  }[language];

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function ArticleContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const { language } = useLanguage();
  const text = translations[language];

  const [article, setArticle] = useState<Article | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<RelatedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadArticle() {
      setLoading(true);
      setError("");
      setArticle(null);
      setRelatedArticles([]);

      const supabase = createClient();

      const { data, error: articleError } = await supabase
        .from("articles")
        .select(
          "id, slug, title, description, content, image_url, category, author, created_at, title_fr, description_fr, content_fr, title_en, description_en, content_en"
        )
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

      if (cancelled) return;

      if (articleError) {
        console.error("Erè pandan rechèch atik la:", articleError);
        setError(text.error);
        setLoading(false);
        return;
      }

      if (!data) {
        setLoading(false);
        return;
      }

      setArticle(data as Article);

      const { data: relatedData, error: relatedError } = await supabase
        .from("articles")
        .select(
          "id, slug, title, image_url, category, title_fr, title_en"
        )
        .eq("status", "published")
        .neq("id", data.id)
        .order("created_at", { ascending: false })
        .limit(4);

      if (cancelled) return;

      if (relatedError) {
        console.error("Erè pandan rechèch lòt atik yo:", relatedError);
      } else {
        setRelatedArticles((relatedData || []) as RelatedArticle[]);
      }

      setLoading(false);
    }

    if (slug) {
      loadArticle();
    }

    return () => {
      cancelled = true;
    };
  }, [slug, text.error]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      alert(text.copyError);
    }
  }

  function shareWhatsApp() {
    if (!article) return;

    const title = getArticleTitle(article, language);
    const message = `${title}\n\nHTIME — ${window.location.href}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-5 text-gray-700">
        {text.loading}
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="min-h-screen bg-white px-6 py-20 text-center text-gray-900">
        <h1 className="mb-4 text-3xl font-bold">
          {error || text.notFound}
        </h1>

        <Link href="/" className="font-semibold text-red-600">
          {text.back}
        </Link>
      </main>
    );
  }

  const title = getArticleTitle(article, language);
  const description = getArticleDescription(article, language);
  const content = getArticleContent(article, language);

  const paragraphs = content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <header className="sticky top-0 z-40 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-3xl font-black">
            HTIME<span className="text-red-600">.</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold hover:text-red-600"
          >
            {text.home}
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-10 md:py-14">
        <Link
          href="/"
          className="mb-8 inline-block text-sm font-semibold text-gray-500 hover:text-red-600"
        >
          ← {text.back}
        </Link>

        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-red-600">
          {getCategory(article.category, language)}
        </p>

        <h1 className="mb-6 text-3xl font-black leading-tight md:text-5xl">
          {title}
        </h1>

        {description && (
          <p className="mb-7 text-lg leading-8 text-gray-600 md:text-xl">
            {description}
          </p>
        )}

        <div className="mb-7 flex flex-wrap gap-4 border-y py-4 text-sm text-gray-500">
          <span>
            📅 {formatDate(article.created_at, language)}
          </span>

          {article.author && (
            <span>✍️ {article.author}</span>
          )}
        </div>

        {article.image_url && (
          <img
            src={article.image_url}
            alt={title}
            className="mb-8 max-h-[520px] w-full rounded-xl object-cover"
          />
        )}

        <div className="space-y-6 text-lg leading-8 text-gray-700">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <section className="mt-10 border-y py-7">
          <h2 className="mb-4 text-lg font-bold">
            {text.share}
          </h2>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={shareWhatsApp}
              className="rounded-md bg-green-600 px-5 py-3 text-sm font-bold text-white hover:bg-green-700"
            >
              {text.whatsapp}
            </button>

            <button
              onClick={copyLink}
              className="rounded-md border px-5 py-3 text-sm font-bold hover:border-red-600 hover:text-red-600"
            >
              {copied ? text.copied : text.copy}
            </button>
          </div>
        </section>

        {relatedArticles.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 border-b-2 border-red-600 pb-3 text-2xl font-black">
              {text.other}
            </h2>

            <div className="grid gap-6 sm:grid-cols-2">
              {relatedArticles.map((relatedArticle) => (
                <Link
                  key={relatedArticle.id}
                  href={`/atik/${relatedArticle.slug}`}
                  className="group overflow-hidden rounded-xl border transition hover:shadow-lg"
                >
                  {relatedArticle.image_url && (
                    <img
                      src={relatedArticle.image_url}
                      alt={getArticleTitle(relatedArticle, language)}
                      className="h-48 w-full object-cover"
                    />
                  )}

                  <div className="p-5">
                    <p className="mb-2 text-xs font-bold uppercase text-red-600">
                      {getCategory(relatedArticle.category, language)}
                    </p>

                    <h3 className="font-bold group-hover:text-red-600">
                      {getArticleTitle(relatedArticle, language)}
                    </h3>

                    <p className="mt-3 text-sm font-semibold text-gray-500">
                      {text.read}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-14 border-t pt-7">
          <Link
            href="/"
            className="inline-block rounded-md bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700"
          >
            ← {text.back}
          </Link>
        </div>
      </article>

      <footer className="mt-16 bg-gray-950 px-5 py-8 text-center text-sm text-white">
        ©️ 2026 HTIME — Konekte Ak Ayiti
        <p className="mt-2 text-gray-400">
          Fòme, Enfòme epi Enspire.
        </p>
      </footer>
    </main>
  );
}

export default function ArticlePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white px-5 text-gray-700">
          Ap chaje atik la...
        </main>
      }
    >
      <ArticleContent />
    </Suspense>
  );
}