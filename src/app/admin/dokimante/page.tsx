"use client";

import Link from "next/link";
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

  const supabase = createClient();

  async function loadDocumentaries() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("documentaries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje dokimantè yo. Tanpri eseye ankò.");
      setLoading(false);
      return;
    }

    const formatted: Documentary[] = (data || []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description || "",
      image: item.image || "",
      videoUrl: item.video_url || "",
      director: item.director,
      duration: item.duration || "",
      category: item.category || "Istwa",
      status: item.status === "published" ? "Pibliye" : "Bouyon",
    }));

    setDocumentaries(formatted);
    setLoading(false);
  }

  useEffect(() => {
    loadDocumentaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openNewDocumentary = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditDocumentary = (documentary: Documentary) => {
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
    setShowForm(true);
    setError("");
  };

  async function saveDocumentary(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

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

    try {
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

      resetForm();
      await loadDocumentaries();
    } catch (err) {
      console.error("Erreur dokimantè:", err);
      setError("Nou pa kapab anrejistre dokimantè a. Verifye enfòmasyon yo epi eseye ankò.");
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

    const { error } = await supabase
      .from("documentaries")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Nou pa kapab efase dokimantè sa a.");
      return;
    }

    await loadDocumentaries();
  }

  const published = documentaries.filter(
    (documentary) => documentary.status === "Pibliye"
  ).length;

  const drafts = documentaries.filter(
    (documentary) => documentary.status === "Bouyon"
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
              Administrasyon Dokimantè
            </h1>

            <p className="mt-2 text-gray-600">
              Jere dokimantè HTIME yo.
            </p>
          </div>

          <button
            onClick={openNewDocumentary}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Nouvo dokimantè
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total dokimantè</p>
            <p className="mt-2 text-3xl font-bold">
              {documentaries.length}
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
                ? "Modifye dokimantè"
                : "Ajoute yon nouvo dokimantè"}
            </h2>

            <form onSubmit={saveDocumentary} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold">
                  Tit dokimantè a
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri tit dokimantè a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Deskripsyon
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Prezante dokimantè a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Foto kouvèti (URL)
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
                    alt="Foto kouvèti dokimantè"
                    className="mt-3 h-40 w-full max-w-sm rounded-lg object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Lyen videyo dokimantè a
                </label>
                <input
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm({ ...form, videoUrl: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="https://www.youtube.com/..."
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Reyalizatè
                </label>
                <input
                  required
                  value={form.director}
                  onChange={(e) =>
                    setForm({ ...form, director: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Non reyalizatè a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Dire dokimantè a
                </label>
                <input
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Egzanp: 45 minit"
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
                      : "Anrejistre dokimantè"}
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
            Lis dokimantè yo
          </h2>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Ap chaje dokimantè yo...
            </p>
          ) : documentaries.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              Pa gen dokimantè ki anrejistre pou kounye a.
            </p>
          ) : (
            <div className="space-y-4">
              {documentaries.map((documentary) => (
                <div
                  key={documentary.id}
                  className="flex flex-col gap-4 border-b border-gray-200 pb-5 last:border-0 md:flex-row md:items-center"
                >
                  {documentary.image ? (
                    <img
                      src={documentary.image}
                      alt={documentary.title}
                      className="h-24 w-full rounded-lg object-cover md:w-40"
                    />
                  ) : (
                    <div className="flex h-24 w-full items-center justify-center rounded-lg bg-gray-200 text-3xl md:w-40">
                      🎬
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="font-bold">{documentary.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {documentary.description}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {documentary.category} · Reyalizatè:{" "}
                      {documentary.director}
                    </p>

                    {documentary.duration && (
                      <p className="mt-1 text-sm text-gray-500">
                        Dire: {documentary.duration}
                      </p>
                    )}

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        documentary.status === "Pibliye"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {documentary.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditDocumentary(documentary)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteDocumentary(documentary.id)}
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