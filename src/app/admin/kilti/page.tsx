
"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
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
  createdAt: string;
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
  const supabase = createClient();

  const [articles, setArticles] = useState<CultureArticle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!imagePreview.startsWith("blob:")) return;

    return () => {
      URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  async function loadArticles() {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("culture_articles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formatted: CultureArticle[] = (data || []).map((item) => ({
        id: item.id,
        title: item.title || "",
        description: item.description || "",
        content: item.content || "",
        image: item.image || "",
        author: item.author || "",
        category: item.category || "Mizik",
        status: item.status === "published" ? "Pibliye" : "Bouyon",
        createdAt: item.created_at || "",
      }));

      setArticles(formatted);
      setError("");
    } catch (err) {
      console.error("Erreur chargement kilti:", err);
      setError("Nou pa kapab chaje atik kilti yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);
    setShowForm(false);
    setError("");

    const fileInput = document.getElementById(
      "culture-image-upload"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  }

  function openNewArticle() {
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);
    setError("");

    const fileInput = document.getElementById(
      "culture-image-upload"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";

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

    setImageFile(null);
    setImagePreview("");
    setEditingId(article.id);
    setError("");
    setShowForm(true);
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Tanpri chwazi yon fichye imaj.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Foto a twò gwo. Gwosè maksimòm lan se 10 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function saveArticle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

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
    setError("");

    try {
      let imageUrl = form.image.trim();

      if (imageFile) {
        const safeFileName = imageFile.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );

        const imagePath = `images/culture/${crypto.randomUUID()}-${safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from("htine-media")
          .upload(imagePath, imageFile, {
            contentType: imageFile.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from("htine-media")
          .getPublicUrl(imagePath);

        imageUrl = publicData.publicUrl;
      }

      const articleData = {
        title: form.title.trim(),
        description: form.description.trim(),
        content: form.content.trim(),
        image: imageUrl || null,
        author: form.author.trim(),
        category: form.category,
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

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

      setForm(emptyForm);
      setImageFile(null);
      setImagePreview("");
      setEditingId(null);
      setShowForm(false);

      const fileInput = document.getElementById(
        "culture-image-upload"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      await loadArticles();
    } catch (err) {
      console.error("Erreur kilti:", err);
      setError(
        "Nou pa kapab anrejistre atik la. Verifye koneksyon an epi eseye ankò."
      );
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

    try {
      const { error } = await supabase
        .from("culture_articles")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadArticles();
    } catch (err) {
      console.error("Erreur suppression kilti:", err);
      setError("Nou pa kapab efase atik sa a.");
    }
  }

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

  function formatDate(date: string) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 p-3 text-gray-900 md:p-6">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-7xl flex-col overflow-hidden">

        {/* YON SÈL SEKSYON AP PARÈT: FÒMILÈ OSWA LIS */}

        {showForm ? (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Tèt fòmilè a */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId !== null
                    ? "Modifye atik kilti"
                    : "Ajoute yon nouvo atik kilti"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Ranpli enfòmasyon atik la.
                </p>
              </div>

               <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                title="Fèmen fòmilè a"
                aria-label="Fèmen fòmilè a"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Erè fòmilè a */}
            {error && (
              <div className="mx-5 mt-4 shrink-0 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form
              onSubmit={saveArticle}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              {/* Se pati sa a sèlman ki defile */}
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Tit atik la *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Ekri tit atik la"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Ti deskripsyon *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Ekri yon ti rezime sou atik la"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Kontni konplè atik la *
                  </label>
                  <textarea
                    required
                    rows={8}
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Ekri tout kontni atik la..."
                  />
                </div>

                {/* Foto */}
                <div className="rounded-lg border border-gray-200 p-4">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Chwazi foto sou telefòn oswa laptop
                  </label>

                  <input
                    id="culture-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-white p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-red-50 file:px-4 file:py-2 file:font-semibold file:text-red-700 hover:file:bg-red-100"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Fòma imaj yo aksepte. Gwosè maksimòm: 10 MB.
                  </p>

                  {imageFile && (
                    <p className="mt-2 text-sm text-green-700">
                      Foto chwazi: {imageFile.name}
                    </p>
                  )}

                  <div className="my-4 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-200" />
                    <span className="text-xs text-gray-400">OSWA</span>
                    <div className="h-px flex-1 bg-gray-200" />
                  </div>

                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Mete lyen foto a (URL)
                  </label>

                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="https://..."
                  />

                  {(imagePreview || form.image) && (
                    <div className="mt-4">
                      <p className="mb-2 text-sm font-semibold text-gray-600">
                        Aperçu foto a
                      </p>
                      <img
                        src={imagePreview || form.image}
                        alt="Aperçu foto atik kilti"
                        className="h-44 w-full max-w-md rounded-lg border border-gray-200 object-cover"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Non otè a *
                  </label>
                  <input
                    required
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Non jounalis oswa otè a"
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
                    className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-red-500"
                  >
                    <option value="Mizik">Mizik</option>
                    <option value="Atizay">Atizay</option>
                    <option value="Literati">Literati</option>
                    <option value="Dans">Dans</option>
                    <option value="Tradisyon">Tradisyon</option>
                    <option value="Gastronomi">Gastronomi</option>
                    <option value="Patrimwàn">Patrimwàn</option>
                    <option value="Sinema">Sinema</option>
                    <option value="Evènman kiltirèl">Evènman kiltirèl</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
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
                    className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-red-500"
                  >
                    <option value="Bouyon">Bouyon</option>
                    <option value="Pibliye">Pibliye</option>
                  </select>
                </div>
              </div>

              {/* Bouton yo toujou anba fòmilè a */}
              <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-gray-200 bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                >
                  Anile
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Ap anrejistre..."
                    : editingId !== null
                      ? "Anrejistre modifikasyon"
                      : "Anrejistre atik"}
                </button>
              </div>
            </form>
          </section>
        ) : (
          /* LIS LA PARÈT SÈLMAN LÈ FÒMILÈ A FÈMEN */
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Tèt lis la: san ansyen header ou te mande retire a */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Lis atik kilti yo
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {filteredArticles.length} atik
                </p>
              </div>

              <button
                type="button"
                onClick={openNewArticle}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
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

            {/* Rechèch */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <div className="relative w-full max-w-md">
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
                  placeholder="Chèche yon atik kilti..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <span className="text-sm text-gray-500">
                {filteredArticles.length} rezilta
              </span>
            </div>

            {/* Mesaj erè lis la */}
            {error && (
              <div className="mx-5 mt-3 shrink-0 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Tèt tablo a rete fiks */}
            <div className="hidden shrink-0 grid-cols-[minmax(180px,2fr)_1fr_1fr_110px_130px] gap-4 border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-gray-500 md:grid">
              <span>Atik</span>
              <span>Kategori</span>
              <span>Otè</span>
              <span>Estati</span>
              <span className="text-right">Aksyon</span>
            </div>

            {/* Se lis sa a sèlman ki defile */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {loading ? (
                <p className="py-12 text-center text-sm text-gray-500">
                  Ap chaje atik kilti yo...
                </p>
              ) : filteredArticles.length === 0 ? (
                <p className="py-12 text-center text-sm text-gray-500">
                  {searchTerm
                    ? "Pa gen atik ki koresponn ak rechèch sa a."
                    : "Pa gen atik kilti ki anrejistre pou kounye a."}
                </p>
              ) : (
                filteredArticles.map((article) => (
                  <div
                    key={article.id}
                    className="grid grid-cols-1 gap-3 border-b border-gray-100 px-4 py-4 last:border-0 hover:bg-gray-50 md:grid-cols-[minmax(180px,2fr)_1fr_1fr_110px_130px] md:items-center md:gap-4 md:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {article.image ? (
                        <img
                          src={article.image}
                          alt={article.title}
                          className="h-14 w-16 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="h-6 w-6 text-gray-400"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="m21 15-5-5L5 21" />
                          </svg>
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-gray-900">
                          {article.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                          {article.description}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(article.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="text-sm text-gray-600">
                      <span className="mr-2 text-xs text-gray-400 md:hidden">
                        Kategori:
                      </span>
                      {article.category}
                    </div>

                    <div className="text-sm text-gray-600">
                      <span className="mr-2 text-xs text-gray-400 md:hidden">
                        Otè:
                      </span>
                      {article.author}
                    </div>

                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          article.status === "Pibliye"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {article.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 md:justify-end">
                      <button
                        type="button"
                        onClick={() => openEditArticle(article)}
                        title="Modifye atik"
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Modifye
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteArticle(article.id)}
                        title="Efase atik"
                        className="rounded-lg border border-red-600 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                      >
                        Efase
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pye lis la */}
            <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-white px-5 py-3">
              <span className="text-xs text-gray-500">
                HTIME · Kilti
              </span>
              <span className="text-xs font-medium text-gray-500">
                {filteredArticles.length} atik
              </span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
