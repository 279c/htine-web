"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type CultureArticle = {
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  author: string;
  category: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm = {
  title: "",
  description: "",
  content: "",
  image: "",
  author: "",
  category: "Mizik",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

export default function AdminCulturePage() {
  const [articles, setArticles] = useState<CultureArticle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const supabase = createClient();

  async function loadArticles() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("culture_articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje atik kilti yo. Tanpri eseye ankò.");
      setLoading(false);
      return;
    }

    const formatted: CultureArticle[] = (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description || "",
      content: item.content || "",
      image: item.image || "",
      author: item.author,
      category: item.category || "Mizik",
      status: item.status === "published" ? "Pibliye" : "Bouyon",
    }));

    setArticles(formatted);
    setLoading(false);
  }

  useEffect(() => {
    loadArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openNewArticle = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditArticle = (article: CultureArticle) => {
    setForm({
      title: article.title,
      description: article.description,
      content: article.content,
      image: article.image,
      author: article.author,
      category: article.category,
      status: article.status,
    });

    setEditingId(article.id);
    setShowForm(true);
    setError("");
  };

  async function saveArticle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const articleData = {
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      image: form.image.trim() || null,
      author: form.author.trim(),
      category: form.category,
      status: form.status === "Pibliye" ? "published" : "draft",
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId !== null) {
        const { error } = await supabase
          .from("culture_articles")
          .update(articleData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("culture_articles")
          .insert(articleData);

        if (error) throw error;
      }

      resetForm();
      await loadArticles();
    } catch (err) {
      console.error("Erreur kilti:", err);
      setError("Nou pa kapab anrejistre atik la. Verifye enfòmasyon yo epi eseye ankò.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteArticle(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase atik sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("culture_articles")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Nou pa kapab efase atik sa a.");
      return;
    }

    await loadArticles();
  }

  const published = articles.filter(
    (article) => article.status === "Pibliye"
  ).length;

  const drafts = articles.filter(
    (article) => article.status === "Bouyon"
  ).length;

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-block text-sm font-semibold text-red-600 hover:underline"
            >
              ← Retounen nan Dashboard
            </Link>

            <h1 className="text-3xl font-bold">
              Administrasyon Kilti
            </h1>

            <p className="mt-2 text-gray-600">
              Jere atik ak piblikasyon sou kilti ayisyen an.
            </p>
          </div>

          <button
            onClick={openNewArticle}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Nouvo atik kilti
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total atik</p>
            <p className="mt-2 text-3xl font-bold">
              {articles.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Pibliye</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {published}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Bouyon</p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {drafts}
            </p>
          </div>
        </div>

        {showForm && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold">
              {editingId !== null
                ? "Modifye atik kilti"
                : "Ajoute yon nouvo atik kilti"}
            </h2>

            <form onSubmit={saveArticle} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold">
                  Tit atik la
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri tit atik la"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Ti deskripsyon
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri yon ti rezime sou atik la"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Kontni konplè atik la
                </label>
                <textarea
                  required
                  rows={10}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri tout kontni atik la..."
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Foto atik la (URL)
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) =>
                    setForm({ ...form, image: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="https://..."
                />

                {form.image && (
                  <img
                    src={form.image}
                    alt="Foto atik kilti"
                    className="mt-3 h-40 w-full max-w-sm rounded-lg object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Non otè a
                </label>
                <input
                  required
                  value={form.author}
                  onChange={(e) =>
                    setForm({ ...form, author: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Non jounalis oswa otè a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Kategori
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white p-3"
                >
                  <option>Mizik</option>
                  <option>Atizay</option>
                  <option>Literati</option>
                  <option>Dans</option>
                  <option>Tradisyon</option>
                  <option>Gastronomi</option>
                  <option>Patrimwàn</option>
                  <option>Sinema</option>
                  <option>Evènman kiltirèl</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Estati
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "Pibliye" | "Bouyon",
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white p-3"
                >
                  <option value="Bouyon">Bouyon</option>
                  <option value="Pibliye">Pibliye</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Ap anrejistre..."
                    : editingId !== null
                      ? "Anrejistre modifikasyon"
                      : "Anrejistre atik"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-800 hover:bg-gray-300"
                >
                  Anile
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            Lis atik kilti yo
          </h2>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Ap chaje atik kilti yo...
            </p>
          ) : articles.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              Pa gen atik kilti ki anrejistre pou kounye a.
            </p>
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="flex flex-col gap-4 border-b border-gray-200 pb-5 last:border-0 md:flex-row md:items-center"
                >
                  {article.image ? (
                    <img
                      src={article.image}
                      alt={article.title}
                      className="h-24 w-full rounded-lg object-cover md:w-40"
                    />
                  ) : (
                    <div className="flex h-24 w-full items-center justify-center rounded-lg bg-gray-200 text-3xl md:w-40">
                      🎨
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="font-bold">{article.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {article.description}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {article.category} · Otè: {article.author}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        article.status === "Pibliye"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {article.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditArticle(article)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteArticle(article.id)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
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