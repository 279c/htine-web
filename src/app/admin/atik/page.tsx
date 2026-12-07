"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Article = {
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  category: string;
  author: string;
  date: string;
  status: "Bouyon" | "Pibliye";
  hasTranslations: boolean;
};

type DatabaseArticle = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  image_url: string | null;
  category: string | null;
  author: string | null;
  status: "draft" | "published";
  created_at: string;
  title_fr: string | null;
  description_fr: string | null;
  content_fr: string | null;
  title_en: string | null;
  description_en: string | null;
  content_en: string | null;
};

type OriginalText = {
  title: string;
  description: string;
  content: string;
};

type TranslationResponse = {
  success?: boolean;
  translations?: {
    title_fr: string;
    description_fr: string;
    content_fr: string;
    title_en: string;
    description_en: string;
    content_en: string;
  };
  error?: string;
};

const emptyForm = {
  title: "",
  description: "",
  content: "",
  image: "",
  category: "AYITI",
  author: "",
  status: "Bouyon" as "Bouyon" | "Pibliye",
};

function createSlug(title: string) {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${slug || "atik"}-${Date.now()}`;
}

function mapArticle(article: DatabaseArticle): Article {
  return {
    id: article.id,
    title: article.title,
    description: article.description || "",
    content: article.content || "",
    image: article.image_url || "",
    category: article.category || "AYITI",
    author: article.author || "",
    date: new Date(article.created_at).toLocaleDateString("fr-FR"),
    status: article.status === "published" ? "Pibliye" : "Bouyon",
    hasTranslations: Boolean(
      article.title_fr &&
        article.description_fr &&
        article.content_fr &&
        article.title_en &&
        article.description_en &&
        article.content_en
    ),
  };
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [originalText, setOriginalText] = useState<OriginalText | null>(null);
  const [editingHasTranslations, setEditingHasTranslations] = useState(false);

  async function loadArticles() {
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setArticles(((data || []) as DatabaseArticle[]).map(mapArticle));
    } catch (error) {
      console.error("Erreur chargement articles:", error);
      setMessage("Nou pa kapab chaje atik yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArticles();
  }, []);

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openNewArticle() {
    setEditingId(null);
    setOriginalText(null);
    setEditingHasTranslations(false);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  }

  function openEditArticle(article: Article) {
    setEditingId(article.id);

    setOriginalText({
      title: article.title,
      description: article.description,
      content: article.content,
    });

    setEditingHasTranslations(article.hasTranslations);

    setForm({
      title: article.title,
      description: article.description,
      content: article.content,
      image: article.image,
      category: article.category,
      author: article.author,
      status: article.status,
    });

    setMessage("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function requestTranslations(
    title: string,
    description: string,
    content: string
  ) {
    const translationResponse = await fetch("/api/translate-article", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
        content,
      }),
    });

    const responseText = await translationResponse.text();

    let translationResult: TranslationResponse;

    try {
      translationResult = JSON.parse(responseText);
    } catch {
      console.error(
        "API tradiksyon an pa retounen JSON:",
        translationResponse.status,
        responseText.slice(0, 1000)
      );

      throw new Error(
        `Sèvis tradiksyon an pa disponib (HTTP ${translationResponse.status}).`
      );
    }

    if (
      !translationResponse.ok ||
      !translationResult.success ||
      !translationResult.translations
    ) {
      throw new Error(
        translationResult.error || "Tradiksyon an pa reyisi."
      );
    }

    return translationResult.translations;
  }

  async function saveArticle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.content.trim() ||
      !form.author.trim()
    ) {
      setMessage("Tanpri ranpli tout chan obligatwa yo.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();

      const cleanTitle = form.title.trim();
      const cleanDescription = form.description.trim();
      const cleanContent = form.content.trim();

      const textChanged =
        editingId === null ||
        originalText === null ||
        cleanTitle !== originalText.title ||
        cleanDescription !== originalText.description ||
        cleanContent !== originalText.content;

      const shouldTranslate =
        form.status === "Pibliye" &&
        (textChanged || !editingHasTranslations);

      let translationFields: Record<string, string | null> = {};
      let translationSucceeded = false;
      let translationFailed = false;

      if (shouldTranslate) {
        // Efase ansyen tradiksyon yo si tèks orijinal la chanje.
        translationFields = {
          title_fr: null,
          description_fr: null,
          content_fr: null,
          title_en: null,
          description_en: null,
          content_en: null,
        };

        setMessage(
          "Atik la ap tradui. Tanpri tann..."
        );

        try {
          translationFields = await requestTranslations(
            cleanTitle,
            cleanDescription,
            cleanContent
          );

          translationSucceeded = true;
        } catch (translationError) {
          translationFailed = true;

          console.error(
            "Tradiksyon an echwe, men n ap kontinye anrejistreman:",
            translationError
          );
        }
      } else if (textChanged) {
        // Lè atik la modifye, ansyen tradiksyon yo pa dwe rete.
        translationFields = {
          title_fr: null,
          description_fr: null,
          content_fr: null,
          title_en: null,
          description_en: null,
          content_en: null,
        };
      }

      const articleData: Record<string, unknown> = {
        title: cleanTitle,
        description: cleanDescription,
        content: cleanContent,
        image_url: form.image.trim() || null,
        category: form.category,
        author: form.author.trim(),
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
        ...translationFields,
      };

      // Pa modifye slug la si se yon modifikasyon san chanjman nan tèks.
      if (editingId === null || textChanged) {
        articleData.slug = createSlug(cleanTitle);
      }

      if (editingId !== null) {
        const { error } = await supabase
          .from("articles")
          .update(articleData)
          .eq("id", editingId);

        if (error) {
          throw error;
        }
      } else {
        const { error } = await supabase
          .from("articles")
          .insert(articleData);

        if (error) {
          throw error;
        }
      }

      await loadArticles();

      setForm(emptyForm);
      setEditingId(null);
      setOriginalText(null);
      setEditingHasTranslations(false);
      setShowForm(false);

      if (translationSucceeded) {
        setMessage(
          "Atik la anrejistre epi tradiksyon franse ak anglè yo pare."
        );
      } else if (translationFailed) {
        setMessage(
          "Atik la anrejistre avèk siksè, men sèvis tradiksyon an pa t disponib. Atik la rete an Kreyòl. Ou ka retounen pou eseye tradui li ankò."
        );
      } else {
        setMessage("Atik la anrejistre avèk siksè.");
      }
    } catch (error) {
      console.error("Erreur sauvegarde article:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Gen yon pwoblèm. Atik la pa anrejistre. Tanpri eseye ankò."
      );
    } finally {
      setSaving(false);
    }
  }

  function cancelForm() {
    setForm(emptyForm);
    setEditingId(null);
    setOriginalText(null);
    setEditingHasTranslations(false);
    setShowForm(false);
    setMessage("");
  }

  async function deleteArticle(id: string) {
    if (!confirm("Èske ou vle efase atik sa a?")) {
      return;
    }

    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      await loadArticles();
      setMessage("Atik la efase avèk siksè.");
    } catch (error) {
      console.error("Erreur suppression article:", error);
      setMessage("Nou pa kapab efase atik sa a. Tanpri eseye ankò.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <div>
            <Link
              href="/admin/dashboard"
              className="text-sm text-gray-600 hover:text-red-600"
            >
              ← Retounen nan Dashboard
            </Link>

            <h1 className="mt-2 text-2xl font-black">
              Atik ak Nouvèl
            </h1>

            <p className="mt-1 text-sm text-gray-600">
              Jere kontni editoryal HTIME.
            </p>
          </div>

          <button
            onClick={openNewArticle}
            className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
          >
            + Nouvo Atik
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-600">Total Atik</p>
            <p className="mt-2 text-3xl font-black">
              {articles.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-600">Atik Pibliye</p>
            <p className="mt-2 text-3xl font-black text-green-700">
              {articles.filter((a) => a.status === "Pibliye").length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-600">Bouyon</p>
            <p className="mt-2 text-3xl font-black text-orange-600">
              {articles.filter((a) => a.status === "Bouyon").length}
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 text-sm">
            {message}
          </div>
        )}

        {showForm && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold">
              {editingId !== null
                ? "Modifye Atik la"
                : "Ekri yon nouvo atik"}
            </h2>

            <form onSubmit={saveArticle} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Tit atik la *
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Antre tit atik la"
                  className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Deskripsyon kout *
                </label>

                <textarea
                  required
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  placeholder="Ekri yon ti rezime sou atik la..."
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Kontni konplè atik la *
                </label>

                <textarea
                  required
                  value={form.content}
                  onChange={(e) => updateField("content", e.target.value)}
                  placeholder="Kòmanse ekri atik ou a la..."
                  rows={12}
                  className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Adrès foto prensipal la
                </label>

                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                />

                <p className="mt-2 text-xs text-gray-600">
                  Antre lyen foto a. N ap ajoute telechajman foto pi devan.
                </p>

                {form.image && (
                  <div className="mt-3">
                    <img
                      src={form.image}
                      alt="Aperçu foto atik la"
                      className="max-h-56 rounded-lg object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Kategori
                  </label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      updateField("category", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
                  >
                    <option>AYITI</option>
                    <option>ENTÈNASYONAL</option>
                    <option>KILTI</option>
                    <option>ESPÒ</option>
                    <option>EDIKASYON</option>
                    <option>TOURIS</option>
                    <option>EKONOMI</option>
                    <option>POLITIK</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Non otè a *
                  </label>

                  <input
                    required
                    value={form.author}
                    onChange={(e) => updateField("author", e.target.value)}
                    placeholder="Non jounalis la"
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Estati atik la
                </label>

                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
                >
                  <option value="Bouyon">Sove kòm bouyon</option>
                  <option value="Pibliye">Pibliye</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {saving
                    ? "Ap anrejistre..."
                    : editingId !== null
                      ? "Anrejistre Modifikasyon yo"
                      : "Anrejistre Atik la"}
                </button>

                <button
                  type="button"
                  onClick={cancelForm}
                  disabled={saving}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-bold text-gray-900 hover:bg-gray-300"
                >
                  Anile
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-6">
            <h2 className="text-lg font-bold">Lis Atik yo</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-600">
              Ap chaje atik yo...
            </div>
          ) : articles.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-600">
                Pa gen atik ki anrejistre pou kounye a.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Klike sou “Nouvo Atik” pou kòmanse.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row"
                >
                  {article.image && (
                    <img
                      src={article.image}
                      alt={article.title}
                      className="h-28 w-full rounded-lg object-cover sm:w-36"
                    />
                  )}

                  <div className="flex-1">
                    <p className="text-xs font-bold text-red-600">
                      {article.category}
                    </p>

                    <h3 className="mt-1 font-bold text-gray-900">
                      {article.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-700">
                      {article.description}
                    </p>

                    <p className="mt-2 text-xs text-gray-600">
                      {article.author} · {article.date}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                        article.status === "Pibliye"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {article.status}
                    </span>

                    <span
                      className={`ml-2 mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                        article.hasTranslations
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {article.hasTranslations
                        ? "Tradiksyon disponib"
                        : "Pa gen tradiksyon"}
                    </span>
                  </div>

                  <div className="flex gap-3 sm:flex-col">
                    <button
                      onClick={() => openEditArticle(article)}
                      className="text-sm font-semibold text-blue-700 hover:text-blue-900"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteArticle(article.id)}
                      className="text-sm font-semibold text-red-600 hover:text-red-800"
                    >
                      Efase
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}