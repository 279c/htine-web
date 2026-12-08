
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Article = {
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  video: string;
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
  video_url: string | null;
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
  video: "",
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
    video: article.video_url || "",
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
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  async function loadArticles() {
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setArticles(((data || []) as DatabaseArticle[]).map(mapArticle));
    } catch (error) {
      console.error("Erè pandan chajman atik yo:", error);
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

  async function uploadMedia(file: File, folder: "images" | "videos") {
    const supabase = createClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${folder}/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from("htine-media")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("htine-media")
      .getPublicUrl(path);

    return data.publicUrl;
  }

  function clearSelectedMedia() {
    setSelectedImageFile(null);
    setSelectedVideoFile(null);

    const imageInput = document.getElementById(
      "htime-image-upload"
    ) as HTMLInputElement | null;

    const videoInput = document.getElementById(
      "htime-video-upload"
    ) as HTMLInputElement | null;

    if (imageInput) imageInput.value = "";
    if (videoInput) videoInput.value = "";
  }

  function openNewArticle() {
    clearSelectedMedia();
    setEditingId(null);
    setOriginalText(null);
    setEditingHasTranslations(false);
    setSelectedImageFile(null);
    setSelectedVideoFile(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  }

  function openEditArticle(article: Article) {
    clearSelectedMedia();
    setEditingId(article.id);
    setSelectedImageFile(null);
    setSelectedVideoFile(null);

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
      video: article.video,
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

  async function saveArticle(event: FormEvent<HTMLFormElement>) {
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
        translationFields = {
          title_fr: null,
          description_fr: null,
          content_fr: null,
          title_en: null,
          description_en: null,
          content_en: null,
        };

        setMessage("Atik la ap tradui. Tanpri tann...");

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
        translationFields = {
          title_fr: null,
          description_fr: null,
          content_fr: null,
          title_en: null,
          description_en: null,
          content_en: null,
        };
      }

      let imageUrl = form.image.trim() || null;
      let videoUrl = form.video.trim() || null;

      if (selectedImageFile || selectedVideoFile) {
        setMessage("Fichye yo ap telechaje. Tanpri tann...");
      }

      if (selectedImageFile) {
        imageUrl = await uploadMedia(selectedImageFile, "images");
      }

      if (selectedVideoFile) {
        videoUrl = await uploadMedia(selectedVideoFile, "videos");
      }

      const articleData: Record<string, unknown> = {
        title: cleanTitle,
        description: cleanDescription,
        content: cleanContent,
        image_url: imageUrl,
        video_url: videoUrl,
        category: form.category,
        author: form.author.trim(),
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
        ...translationFields,
      };

      if (editingId === null || textChanged) {
        articleData.slug = createSlug(cleanTitle);
      }

      if (editingId !== null) {
        const { error } = await supabase
          .from("articles")
          .update(articleData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("articles")
          .insert(articleData);

        if (error) throw error;
      }

      await loadArticles();

      clearSelectedMedia();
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
      console.error("Erè pandan anrejistreman atik la:", error);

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
    clearSelectedMedia();
    setForm(emptyForm);
    setEditingId(null);
    setOriginalText(null);
    setEditingHasTranslations(false);
    setShowForm(false);
    setMessage("");
  }

  async function deleteArticle(id: string) {
    if (!confirm("Èske ou vle efase atik sa a?")) return;

    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadArticles();
      setMessage("Atik la efase avèk siksè.");
    } catch (error) {
      console.error("Erè pandan efasman atik la:", error);
      setMessage("Nou pa kapab efase atik sa a. Tanpri eseye ankò.");
    }
  }

  const filteredArticles = articles.filter((article) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return [
      article.title,
      article.description,
      article.category,
      article.author,
      article.status,
    ].some((value) => (value || "").toLowerCase().includes(query));
  });

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 max-w-7xl flex-col px-5 py-4">

        {message && (
          <div className="mb-4 shrink-0 rounded-lg border border-gray-200 bg-white p-4 text-sm">
            {message}
          </div>
        )}

        {showForm && (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            {/* TIT AK BOUTON FÈMEN ANLÈ ADWAT */}
            <div className="mb-6 flex shrink-0 items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId !== null
                  ? "Modifye Atik la"
                  : "Ekri yon nouvo atik"}
              </h2>

              <button
                type="button"
                onClick={cancelForm}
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

            <form
              onSubmit={saveArticle}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-2 pb-5">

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

                  <div className="mt-3">
                    <label
                      htmlFor="htime-image-upload"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                      Chwazi foto
                    </label>

                    <input
                      id="htime-image-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (file.size > 10 * 1024 * 1024) {
                          setMessage(
                            "Foto a twò lou. Tanpri chwazi yon foto ki pa depase 10 MB."
                          );
                          e.target.value = "";
                          return;
                        }

                        setMessage("");
                        setSelectedImageFile(file);
                      }}
                    />

                    {selectedImageFile && (
                      <p className="mt-2 text-xs font-medium text-red-700">
                        Foto chwazi: {selectedImageFile.name}
                      </p>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-gray-600">
                    Antre lyen foto a. Ou ka antre yon lyen foto oswa chwazi
                    yon foto pou telechaje.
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

                <div className="rounded-xl border border-gray-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6 text-red-600"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m10 9 5 3-5 3V9Z" />
                    </svg>
                    <label className="text-sm font-semibold">
                      Lyen videyo (YouTube, TikTok oswa Facebook)
                    </label>
                  </div>

                  <input
                    type="url"
                    value={form.video}
                    onChange={(e) => updateField("video", e.target.value)}
                    placeholder="Kole lyen videyo a isit la: https://..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />

                  <p className="mt-2 text-xs text-gray-600">
                    Ou ka kole yon lyen videyo YouTube, TikTok oswa Facebook.
                  </p>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="htime-video-upload"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m10 9 5 3-5 3V9Z" />
                    </svg>
                    Chwazi videyo
                  </label>

                  <input
                    id="htime-video-upload"
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      if (file.size > 50 * 1024 * 1024) {
                        setMessage(
                          "Videyo a twò lou. Tanpri chwazi yon videyo ki pa depase 50 MB."
                        );
                        e.target.value = "";
                        return;
                      }

                      setMessage("");
                      setSelectedVideoFile(file);
                      updateField("video", "");
                    }}
                  />

                  {selectedVideoFile && (
                    <p className="mt-2 text-xs font-medium text-red-700">
                      Videyo chwazi: {selectedVideoFile.name}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-gray-600">
                    Si ou chwazi yon fichye videyo, li pral sèvi olye lyen
                    videyo ekstèn lan.
                  </p>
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
              </div>

              <div className="shrink-0 border-t border-gray-200 bg-white pt-4">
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
                    className="rounded-lg bg-gray-200 px-6 py-3 font-bold text-gray-900 hover:bg-gray-300 disabled:opacity-60"
                  >
                    Anile
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        {!showForm && (
          <section className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="flex shrink-0 flex-col gap-4 border-b border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Lis Atik ak Nouvèl yo
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Jere tout atik ki sou platfòm HTIME la
                </p>
              </div>

              <button
                type="button"
                onClick={openNewArticle}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
                Nouvo Atik
              </button>
            </div>

            <div className="shrink-0 border-b border-gray-100 bg-gray-50 p-5">
              <div className="relative max-w-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-red-600"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" strokeLinecap="round" />
                </svg>

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechèch atik, kategori oswa otè..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                <div className="min-w-full">
                  <table className="w-full min-w-[850px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-5 py-4 font-bold">
                          Atik
                        </th>
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Kategori
                        </th>
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Otè
                        </th>
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Dat
                        </th>
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Estati
                        </th>
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-5 py-4 text-right font-bold">
                          Aksyon
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredArticles.map((article) => (
                        <tr
                          key={article.id}
                          className="transition hover:bg-red-50/30"
                        >
                          <td className="px-5 py-4">
                            <div className="flex min-w-[280px] items-center gap-3">
                              {article.image ? (
                                <img
                                  src={article.image}
                                  alt={article.title}
                                  className="h-16 w-20 shrink-0 rounded-lg border border-gray-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-600">
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    className="h-7 w-7"
                                  >
                                    <rect
                                      x="3"
                                      y="4"
                                      width="18"
                                      height="16"
                                      rx="2"
                                    />
                                    <circle cx="8.5" cy="9" r="1.5" />
                                    <path d="m21 15-5-5L5 20" />
                                  </svg>
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="line-clamp-2 font-bold text-gray-900">
                                  {article.title}
                                </p>
                                <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                                  {article.description}
                                </p>
                                <div className="mt-1 flex flex-wrap gap-2 text-xs">
                                  <span
                                    className={
                                      article.hasTranslations
                                        ? "text-green-700"
                                        : "text-gray-500"
                                    }
                                  >
                                    {article.hasTranslations
                                      ? "Tradiksyon disponib"
                                      : "Pa gen tradiksyon"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                              {article.category}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-sm text-gray-700">
                            {article.author || "Pa disponib"}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
                            {article.date}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                article.status === "Pibliye"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              {article.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => openEditArticle(article)}
                                title="Modifye atik la"
                                aria-label="Modifye atik la"
                                className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 hover:text-red-800"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-5 w-5"
                                >
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteArticle(article.id)}
                                title="Efase atik la"
                                aria-label="Efase atik la"
                                className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 hover:text-red-800"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-5 w-5"
                                >
                                  <path d="M3 6h18" />
                                  <path d="M8 6V4h8v2" />
                                  <path d="m19 6-1 14H6L5 6" />
                                  <path d="M10 11v5M14 11v5" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredArticles.length === 0 && searchTerm.trim() !== "" && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-12 text-center text-sm text-gray-500"
                          >
                            Pa gen atik ki koresponn ak rechèch sa a.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
