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

      setArticles((data as DatabaseArticle[]).map(mapArticle));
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
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function openNewArticle() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  }

  function openEditArticle(article: Article) {
    setEditingId(article.id);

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
    window.scrollTo({ top: 0, behavior: "smooth" });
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

      const articleData = {
        title: form.title.trim(),
        slug: createSlug(form.title),
        description: form.description.trim(),
        content: form.content.trim(),
        image_url: form.image.trim() || null,
        category: form.category,
        author: form.author.trim(),
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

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
      setShowForm(false);
      setMessage("Atik la anrejistre avèk siksè.");
    } catch (error) {
      console.error("Erreur sauvegarde article:", error);
      setMessage("Gen yon pwoblèm. Atik la pa anrejistre. Tanpri eseye ankò.");
    } finally {
      setSaving(false);
    }
  }

  function cancelForm() {
    setForm(emptyForm);
    setEditingId(null);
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
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 py-5 flex items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/dashboard"
              className="text-sm text-gray-600 hover:text-red-600"
            >
              ← Retounen nan Dashboard
            </Link>

            <h1 className="text-2xl font-black mt-2">Atik ak Nouvèl</h1>
            <p className="text-sm text-gray-600 mt-1">
              Jere kontni editoryal HTIME.
            </p>
          </div>

          <button
            onClick={openNewArticle}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-lg font-bold text-sm"
          >
            + Nouvo Atik
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-sm text-gray-600">Total Atik</p>
            <p className="text-3xl font-black mt-2">{articles.length}</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-sm text-gray-600">Atik Pibliye</p>
            <p className="text-3xl font-black text-green-700 mt-2">
              {articles.filter((a) => a.status === "Pibliye").length}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-sm text-gray-600">Bouyon</p>
            <p className="text-3xl font-black text-orange-600 mt-2">
              {articles.filter((a) => a.status === "Bouyon").length}
            </p>
          </div>
        </div>

        {message && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 text-sm">
            {message}
          </div>
        )}

        {showForm && (
          <section className="bg-white rounded-xl shadow-sm p-6 mb-8">
            <h2 className="text-xl font-bold mb-6">
              {editingId !== null ? "Modifye Atik la" : "Ekri yon nouvo atik"}
            </h2>

            <form onSubmit={saveArticle} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Tit atik la *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Antre tit atik la"
                  className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Deskripsyon kout *
                </label>
                <textarea
                  required
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Ekri yon ti rezime sou atik la..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Kontni konplè atik la *
                </label>
                <textarea
                  required
                  value={form.content}
                  onChange={(e) => updateField("content", e.target.value)}
                  placeholder="Kòmanse ekri atik ou a la..."
                  rows={12}
                  className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Adrès foto prensipal la
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-red-600"
                />

                <p className="text-xs text-gray-600 mt-2">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900"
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
                  <label className="block text-sm font-semibold mb-2">
                    Non otè a *
                  </label>
                  <input
                    required
                    value={form.author}
                    onChange={(e) => updateField("author", e.target.value)}
                    placeholder="Non jounalis la"
                    className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Estati atik la
                </label>
                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900"
                >
                  <option value="Bouyon">Sove kòm bouyon</option>
                  <option value="Pibliye">Pibliye</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-6 py-3 rounded-lg font-bold"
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
                  className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-6 py-3 rounded-lg font-bold"
                >
                  Anile
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b">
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
              <p className="text-sm text-gray-500 mt-2">
                Klike sou “Nouvo Atik” pou kòmanse.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="p-5 flex flex-col sm:flex-row gap-4"
                >
                  {article.image && (
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full sm:w-36 h-28 object-cover rounded-lg"
                    />
                  )}

                  <div className="flex-1">
                    <p className="text-xs font-bold text-red-600">
                      {article.category}
                    </p>
                    <h3 className="font-bold text-gray-900 mt-1">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-700 mt-1">
                      {article.description}
                    </p>
                    <p className="text-xs text-gray-600 mt-2">
                      {article.author} · {article.date}
                    </p>

                    <span
                      className={`inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full ${
                        article.status === "Pibliye"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {article.status}
                    </span>
                  </div>

                  <div className="flex sm:flex-col gap-3">
                    <button
                      onClick={() => openEditArticle(article)}
                      className="text-blue-700 hover:text-blue-900 text-sm font-semibold"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteArticle(article.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-semibold"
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