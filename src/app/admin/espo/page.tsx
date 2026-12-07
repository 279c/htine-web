
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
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
  created_at?: string;
};

type DatabaseCultureArticle = {
  id: string;
  title: string | null;
  description: string | null;
  content: string | null;
  image: string | null;
  author: string | null;
  category: string | null;
  status: string | null;
  created_at?: string | null;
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

function mapArticle(article: DatabaseCultureArticle): CultureArticle {
  return {
    id: article.id,
    title: article.title ?? "",
    description: article.description ?? "",
    content: article.content ?? "",
    image: article.image ?? "",
    author: article.author ?? "",
    category: article.category ?? "Mizik",
    status: article.status === "published" ? "Pibliye" : "Bouyon",
    created_at: article.created_at ?? undefined,
  };
}

function formatDate(date?: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function KiltiPage() {
  const supabase = createClient();

  const [articles, setArticles] = useState<CultureArticle[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadArticles() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("culture_articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje atik kilti yo. " + error.message);
      setArticles([]);
    } else {
      setArticles(
        ((data ?? []) as DatabaseCultureArticle[]).map(mapArticle)
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    loadArticles();
  }, []);

  const filteredArticles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return articles;

    return articles.filter((article) =>
      [
        article.title,
        article.description,
        article.category,
        article.author,
        article.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [articles, searchTerm]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function openNewArticle() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditArticle(article: CultureArticle) {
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
    setError("");
    setShowForm(true);
  }

  async function saveArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Tanpri antre tit atik la.");
      return;
    }

    if (!form.description.trim()) {
      setError("Tanpri antre deskripsyon atik la.");
      return;
    }

    if (!form.content.trim()) {
      setError("Tanpri antre kontni atik la.");
      return;
    }

    if (!form.author.trim()) {
      setError("Tanpri antre non otè a.");
      return;
    }

    setSaving(true);

    const databaseData = {
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      image: form.image.trim(),
      author: form.author.trim(),
      category: form.category,
      status: form.status === "Pibliye" ? "published" : "draft",
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase
          .from("culture_articles")
          .update(databaseData)
          .eq("id", editingId)
      : await supabase
          .from("culture_articles")
          .insert(databaseData);

    if (result.error) {
      setError("Erè pandan anrejistreman an: " + result.error.message);
      setSaving(false);
      return;
    }

    await loadArticles();
    setSaving(false);
    resetForm();
  }

  async function deleteArticle(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase atik kilti sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("culture_articles")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Nou pa kapab efase atik la: " + error.message);
      return;
    }

    setArticles((current) => current.filter((article) => article.id !== id));
  }

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 max-w-7xl flex-col px-5 py-4">

        {showForm ? (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? "Modifye Atik Kilti" : "Nouvo Atik Kilti"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Ranpli enfòmasyon piblikasyon an.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
                Fèmen
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 shrink-0 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form
              onSubmit={saveArticle}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Tit Atik la *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Antre tit atik la"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Deskripsyon *
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Ekri yon ti rezime sou atik la"
                    rows={3}
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Kontni Atik la *
                  </label>
                  <textarea
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    placeholder="Ekri tout kontni atik la..."
                    rows={9}
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Lyen Imaj la
                  </label>
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />

                  {form.image && (
                    <div className="mt-3">
                      <img
                        src={form.image}
                        alt="Aperçu imaj atik la"
                        className="h-40 w-full max-w-sm rounded-lg border border-gray-200 object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Otè *
                    </label>
                    <input
                      type="text"
                      value={form.author}
                      onChange={(e) =>
                        setForm({ ...form, author: e.target.value })
                      }
                      placeholder="Non otè a"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Kategori
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    >
                      <option value="Mizik">Mizik</option>
                      <option value="Atizay">Atizay</option>
                      <option value="Tradisyon">Tradisyon</option>
                      <option value="Dans">Dans</option>
                      <option value="Literati">Literati</option>
                      <option value="Sinema">Sinema</option>
                      <option value="Patrimwàn">Patrimwàn</option>
                      <option value="Lòt">Lòt</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Estati Piblikasyon
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "Pibliye" | "Bouyon",
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="Bouyon">Bouyon</option>
                    <option value="Pibliye">Pibliye</option>
                  </select>
                </div>

              </div>

              <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                >
                  Anile
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Ap anrejistre..."
                    : editingId
                      ? "Anrejistre Modifikasyon"
                      : "Anrejistre Atik"}
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="flex shrink-0 flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Atik Kilti
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Jere piblikasyon sou kilti ayisyen an.
                </p>
              </div>

              <button
                type="button"
                onClick={openNewArticle}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Nouvo Atik
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 shrink-0 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex shrink-0 flex-col gap-3 border-b border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechèch atik kilti..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <p className="text-sm text-gray-500">
                {filteredArticles.length} atik
              </p>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr className="border-b border-gray-200 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <th className="px-6 py-4">Atik Kilti</th>
                    <th className="px-4 py-4">Kategori</th>
                    <th className="px-4 py-4">Otè</th>
                    <th className="px-4 py-4">Dat</th>
                    <th className="px-4 py-4">Estati</th>
                    <th className="px-6 py-4 text-right">Aksyon</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-sm text-gray-500"
                      >
                        Ap chaje atik kilti yo...
                      </td>
                    </tr>
                  ) : filteredArticles.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-sm text-gray-500"
                      >
                        {searchTerm
                          ? "Pa gen atik ki koresponn ak rechèch la."
                          : "Pa gen atik kilti pou kounye a."}
                      </td>
                    </tr>
                  ) : (
                    filteredArticles.map((article) => (
                      <tr
                        key={article.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {article.image ? (
                              <img
                                src={article.image}
                                alt=""
                                className="h-12 w-14 shrink-0 rounded-md border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50">
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  className="h-5 w-5 text-gray-400"
                                >
                                  <rect x="3" y="3" width="18" height="18" rx="2" />
                                  <circle cx="8.5" cy="8.5" r="1.5" />
                                  <path d="m21 15-5-5L5 21" />
                                </svg>
                              </div>
                            )}

                            <div className="max-w-[260px]">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {article.title}
                              </p>
                              <p className="mt-1 truncate text-xs text-gray-500">
                                {article.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {article.category}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {article.author}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-500">
                          {formatDate(article.created_at)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              article.status === "Pibliye"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {article.status}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => openEditArticle(article)}
                              title="Modifye atik"
                              className="rounded-md p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="h-5 w-5"
                              >
                                <path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
                              </svg>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteArticle(article.id)}
                              title="Efase atik"
                              className="rounded-md p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="h-5 w-5"
                              >
                                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-white px-6 py-3">
              <p className="text-xs text-gray-500">
                HTIME · Administrasyon Kilti
              </p>
              <p className="text-xs font-medium text-gray-500">
                {filteredArticles.length} rezilta
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
