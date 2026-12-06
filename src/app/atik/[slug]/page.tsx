"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useParams } from "next/navigation";

const articles: Record<
  string,
  {
    category: string;
    title: string;
    image: string;
    date: string;
    author: string;
    content: string[];
  }
> = {
  ayiti: {
    category: "AYITI",
    title: "Ayiti nan aktyalite: enfòmasyon, analiz ak repòtaj",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    date: "5 desanm 2026",
    author: "Redaksyon HTIME",
    content: [
      "Byenveni sou HTIME, platfòm enfòmasyon ki angaje pou fòme, enfòme epi enspire.",
      "Nan espas sa a, w ap jwenn enfòmasyon, analiz ak repòtaj sou evènman k ap make lavi nasyonal la.",
      "Rete konekte ak HTIME pou w pa rate dènye piblikasyon nou yo.",
    ],
  },
  entenasyonal: {
    category: "ENTÈNASYONAL",
    title: "Dekouvri dènye nouvèl ki soti toupatou nan mond lan",
    image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200",
    date: "5 desanm 2026",
    author: "Redaksyon HTIME",
    content: [
      "HTIME pote enfòmasyon sou gwo evènman k ap dewoule atravè lemond.",
      "Dekouvri analiz, repòtaj ak nouvèl entènasyonal ki ede w pi byen konprann reyalite mond lan.",
      "Kontinye swiv HTIME pou plis enfòmasyon.",
    ],
  },
  kilti: {
    category: "KILTI",
    title: "Kilti ayisyen: yon richès pou n kontinye valorize",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200",
    date: "5 desanm 2026",
    author: "Redaksyon HTIME",
    content: [
      "Kilti ayisyen se yon pati enpòtan nan idantite nou.",
      "Mizik, dans, atizay, tradisyon ak patrimwàn se kèk nan richès nou dwe kontinye valorize.",
      "HTIME angaje pou bay kilti nou plis vizibilite.",
    ],
  },
};

function ArticleLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      Ap chaje atik la...
    </main>
  );
}

function ArticleContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const article = articles[slug];
  const [copied, setCopied] = useState(false);

  if (!article) {
    return (
      <main className="min-h-screen px-6 py-20 text-center">
        <h1 className="mb-4 text-3xl font-bold">Atik sa a pa disponib</h1>
        <Link href="/" className="font-semibold text-red-600">
          Retounen nan paj akèy la
        </Link>
      </main>
    );
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => alert("Nou pa kapab kopye lyen an."));
  }

  function shareWhatsApp() {
    const message = `${article.title}\n\nLi atik la sou HTIME: ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const relatedArticles = Object.entries(articles).filter(
    ([relatedSlug]) => relatedSlug !== slug
  );

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <header className="sticky top-0 z-40 border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-3xl font-black">
            HTIME<span className="text-red-600">.</span>
          </Link>
          <Link href="/" className="text-sm font-semibold hover:text-red-600">
            Akèy
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-10 md:py-14">
        <Link href="/" className="mb-8 inline-block text-sm font-semibold text-gray-500 hover:text-red-600">
          ← Retounen nan paj akèy la
        </Link>

        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-red-600">
          {article.category}
        </p>

        <h1 className="mb-6 text-3xl font-black leading-tight md:text-5xl">
          {article.title}
        </h1>

        <div className="mb-7 flex flex-wrap gap-4 border-y py-4 text-sm text-gray-500">
          <span>📅 {article.date}</span>
          <span>✍️ {article.author}</span>
        </div>

        <img
          src={article.image}
          alt={article.title}
          className="mb-8 max-h-[520px] w-full rounded-xl object-cover"
        />

        <div className="space-y-6 text-lg leading-8 text-gray-700">
          {article.content.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <section className="mt-10 border-y py-7">
          <h2 className="mb-4 text-lg font-bold">Pataje atik sa a</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={shareWhatsApp}
              className="rounded-md bg-green-600 px-5 py-3 text-sm font-bold text-white hover:bg-green-700"
            >
              Pataje sou WhatsApp
            </button>
            <button
              onClick={copyLink}
              className="rounded-md border px-5 py-3 text-sm font-bold hover:border-red-600 hover:text-red-600"
            >
              {copied ? "✓ Lyen an kopye!" : "Kopye lyen atik la"}
            </button>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="mb-6 border-b-2 border-red-600 pb-3 text-2xl font-black">
            Lòt atik
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {relatedArticles.map(([relatedSlug, relatedArticle]) => (
              <Link
                key={relatedSlug}
                href={`/atik/${relatedSlug}`}
                className="group overflow-hidden rounded-xl border transition hover:shadow-lg"
              >
                <img
                  src={relatedArticle.image}
                  alt={relatedArticle.title}
                  className="h-48 w-full object-cover"
                />
                <div className="p-5">
                  <p className="mb-2 text-xs font-bold uppercase text-red-600">
                    {relatedArticle.category}
                  </p>
                  <h3 className="font-bold group-hover:text-red-600">
                    {relatedArticle.title}
                  </h3>
                  <p className="mt-3 text-sm font-semibold text-gray-500">
                    Li atik la →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-14 border-t pt-7">
          <Link
            href="/"
            className="inline-block rounded-md bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700"
          >
            ← Retounen nan paj akèy la
          </Link>
        </div>
      </article>

      <footer className="mt-16 bg-gray-950 px-5 py-8 text-center text-sm text-white">
        © 2026 HTIME — Konekte Ak Ayiti
        <p className="mt-2 text-gray-400">Fòme, Enfòme epi Enspire.</p>
      </footer>
    </main>
  );
}

export default function ArticlePage() {
  return (
    <Suspense fallback={<ArticleLoading />}>
      <ArticleContent />
    </Suspense>
  );
}