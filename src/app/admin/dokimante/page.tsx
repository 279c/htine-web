
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Documentary = {
  id: string;
  title: string;
  description: string;
  image: string;
  videoUrl: string;
  director: string;
  duration: string;
  category: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm = {
  title: "",
  description: "",
  image: "",
  videoUrl: "",
  director: "",
  duration: "",
  category: "Istwa",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

export default function AdminDocumentariesPage() {
  const [documentaries, setDocumentaries] = useState<Documentary[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  async function loadDocumentaries() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("documentaries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formatted: Documentary[] = (data || []).map((item) => ({
        id: item.id,
        title: item.title || "",
        description: item.description || "",
        image: item.image || "",
        videoUrl: item.video_url || "",
        director: item.director || "",
        duration: item.duration || "",
        category: item.category || "Istwa",
        status: item.status === "published" ? "Pibliye" : "Bouyon",
      }));

      setDocumentaries(formatted);
    } catch (err) {
      console.error("Erè pandan chajman dokimantè yo:", err);
      setError("Nou pa kapab chaje dokimantè yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocumentaries();
  }, []);

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function openNewDocumentary() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditDocumentary(documentary: Documentary) {
    setForm({
      title: documentary.title,
      description: documentary.description,
      image: documentary.image,
      videoUrl: documentary.videoUrl,
      director: documentary.director,
      duration: documentary.duration,
      category: documentary.category,
      status: documentary.status,
    });

    setEditingId(documentary.id);
    setError("");
    setShowForm(true);
  }

  async function saveDocumentary(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.director.trim()
    ) {
      setError("Tanpri ranpli tout chan obligatwa yo.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const supabase = createClient();

      const documentaryData = {
        title: form.title.trim(),
        description: form.description.trim(),
        image: form.image.trim() || null,
        video_url: form.videoUrl.trim() || null,
        director: form.director.trim(),
        duration: form.duration.trim(),
        category: form.category,
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("documentaries")
          .update(documentaryData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("documentaries")
          .insert(documentaryData);

        if (error) throw error;
      }

      await loadDocumentaries();

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      setSearchTerm("");
    } catch (err) {
      console.error("Erè pandan anrejistreman dokimantè a:", err);
      setError(
        "Nou pa kapab anrejistre dokimantè a. Verifye enfòmasyon yo epi eseye ankò."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteDocumentary(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase dokimantè sa a?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("documentaries")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadDocumentaries();
      setError("");
    } catch (err) {
      console.error("Erè pandan efasman dokimantè a:", err);
      setError("Nou pa kapab efase dokimantè sa a. Tanpri eseye ankò.");
    }
  }

  const filteredDocumentaries = documentaries.filter((documentary) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return [
      documentary.title,
      documentary.description,
      documentary.category,
      documentary.director,
      documentary.duration,
      documentary.status,
    ].some((value) => (value || "").toLowerCase().includes(query));
  });

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 max-w-7xl flex-col px-5 py-4">

        {error && (
          <div className="mb-4 shrink-0 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {showForm && (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-6 shrink-0 text-xl font-bold">
              {editingId !== null
                ? "Modifye dokimantè a"
                : "Ajoute yon nouvo dokimantè"}
            </h2>

            <form
              onSubmit={saveDocumentary}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-2 pb-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Tit dokimantè a *
                  </label>

                  <input
                    required
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Ekri tit dokimantè a"
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Deskripsyon *
                  </label>

                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    placeholder="Prezante dokimantè a..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Foto kouvèti (URL)
                  </label>

                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) => updateField("image", e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />

                  <p className="mt-2 text-xs text-gray-600">
                    Antre lyen foto kouvèti dokimantè a.
                  </p>

                  {form.image && (
                    <div className="mt-3">
                      <img
                        src={form.image}
                        alt="Foto kouvèti dokimantè"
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
                      Lyen videyo dokimantè a
                    </label>
                  </div>

                  <input
                    type="url"
                    value={form.videoUrl}
                    onChange={(e) =>
                      updateField("videoUrl", e.target.value)
                    }
                    placeholder="https://www.youtube.com/..."
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />

                  <p className="mt-2 text-xs text-gray-600">
                    Kole lyen videyo dokimantè a (YouTube oswa lòt platfòm).
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Reyalizatè *
                  </label>

                  <input
                    required
                    value={form.director}
                    onChange={(e) =>
                      updateField("director", e.target.value)
                    }
                    placeholder="Non reyalizatè a"
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Dire dokimantè a
                  </label>

                  <input
                    value={form.duration}
                    onChange={(e) =>
                      updateField("duration", e.target.value)
                    }
                    placeholder="Egzanp: 45 minit"
                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none placeholder:text-gray-500 focus:border-red-600"
                  />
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
                      <option>Istwa</option>
                      <option>Kilti</option>
                      <option>Sosyete</option>
                      <option>Politik</option>
                      <option>Ekonomi</option>
                      <option>Lanati</option>
                      <option>Edikasyon</option>
                      <option>Touris</option>
                      <option>Espò</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Estati dokimantè a
                    </label>

                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateField(
                          "status",
                          e.target.value as "Pibliye" | "Bouyon"
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
                    >
                      <option value="Bouyon">Sove kòm bouyon</option>
                      <option value="Pibliye">Pibliye</option>
                    </select>
                  </div>
                </div>

              </div>

              <div className="shrink-0 border-t border-gray-200 bg-white pt-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Ap anrejistre..."
                      : editingId !== null
                        ? "Anrejistre Modifikasyon yo"
                        : "Anrejistre Dokimantè a"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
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
                  Lis Dokimantè yo
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Jere tout dokimantè ki sou platfòm HTIME la
                </p>
              </div>

              <button
                type="button"
                onClick={openNewDocumentary}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path
                    d="M12 5v14M5 12h14"
                    strokeLinecap="round"
                  />
                </svg>
                Nouvo Dokimantè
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
                  placeholder="Rechèch dokimantè, kategori oswa reyalizatè..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {loading ? (
                <div className="p-12 text-center text-gray-600">
                  Ap chaje dokimantè yo...
                </div>
              ) : documentaries.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-600">
                    Pa gen dokimantè ki anrejistre pou kounye a.
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Klike sou “Nouvo Dokimantè” pou kòmanse.
                  </p>
                </div>
              ) : (
                <div className="min-w-full">
                  <table className="w-full min-w-[850px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-5 py-4 font-bold">
                          Dokimantè
                        </th>

                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Kategori
                        </th>

                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Reyalizatè
                        </th>

                        <th className="sticky top-0 z-20 border-b border-gray-200 bg-gray-50 px-4 py-4 font-bold">
                          Dire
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
                      {filteredDocumentaries.map((documentary) => (
                        <tr
                          key={documentary.id}
                          className="transition hover:bg-red-50/30"
                        >
                          <td className="px-5 py-4">
                            <div className="flex min-w-[280px] items-center gap-3">
                              {documentary.image ? (
                                <img
                                  src={documentary.image}
                                  alt={documentary.title}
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
                                      y="5"
                                      width="18"
                                      height="14"
                                      rx="2"
                                    />
                                    <path d="m10 9 5 3-5 3V9Z" />
                                  </svg>
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="line-clamp-2 font-bold text-gray-900">
                                  {documentary.title}
                                </p>

                                <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                                  {documentary.description}
                                </p>

                                {documentary.videoUrl && (
                                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-green-700">
                                    <svg
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      className="h-3.5 w-3.5"
                                    >
                                      <path d="m9 6 10 6-10 6V6Z" />
                                    </svg>
                                    Videyo disponib
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                              {documentary.category}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-sm text-gray-700">
                            {documentary.director || "Pa disponib"}
                          </td>

                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                            {documentary.duration || "Pa disponib"}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                documentary.status === "Pibliye"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              {documentary.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  openEditDocumentary(documentary)
                                }
                                title="Modifye dokimantè a"
                                aria-label="Modifye dokimantè a"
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
                                onClick={() =>
                                  deleteDocumentary(documentary.id)
                                }
                                title="Efase dokimantè a"
                                aria-label="Efase dokimantè a"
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

                      {filteredDocumentaries.length === 0 &&
                        searchTerm.trim() !== "" && (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-5 py-12 text-center text-sm text-gray-500"
                            >
                              Pa gen dokimantè ki koresponn ak rechèch sa a.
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
