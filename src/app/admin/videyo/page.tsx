"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Video = {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  category: string;
  author: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm = {
  title: "",
  description: "",
  thumbnail: "",
  videoUrl: "",
  category: "Aktualite",
  author: "",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadVideos();
  }, []);

  async function loadVideos() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("videos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setVideos(
        (data || []).map((video) => ({
          id: video.id,
          title: video.title,
          description: video.description || "",
          thumbnail: video.thumbnail || "",
          videoUrl: video.video_url,
          category: video.category || "Aktualite",
          author: video.author,
          status: video.status === "published" ? "Pibliye" : "Bouyon",
        }))
      );
    } catch {
      setError("Nou pa kapab chaje videyo yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function openNewVideo() {
    setError("");
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEditVideo(video: Video) {
    setError("");

    setForm({
      title: video.title,
      description: video.description,
      thumbnail: video.thumbnail,
      videoUrl: video.videoUrl,
      category: video.category,
      author: video.author,
      status: video.status,
    });

    setEditingId(video.id);
    setShowForm(true);
  }

  async function saveVideo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const supabase = createClient();

      const videoData = {
        title: form.title.trim(),
        description: form.description.trim(),
        thumbnail: form.thumbnail.trim() || null,
        video_url: form.videoUrl.trim(),
        category: form.category,
        author: form.author.trim(),
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("videos")
          .update(videoData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("videos")
          .insert(videoData);

        if (error) throw error;
      }

      resetForm();
      await loadVideos();
    } catch {
      setError("Nou pa kapab anrejistre videyo a. Verifye koneksyon an epi eseye ankò.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteVideo(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase videyo sa a?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("videos")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadVideos();
    } catch {
      setError("Nou pa kapab efase videyo sa a. Tanpri eseye ankò.");
    }
  }

  const published = videos.filter(
    (video) => video.status === "Pibliye"
  ).length;

  const drafts = videos.filter(
    (video) => video.status === "Bouyon"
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
              Administrasyon Videyo
            </h1>

            <p className="mt-2 text-gray-600">
              Jere videyo HTIME yo nan yon sèl espas.
            </p>
          </div>

          <button
            onClick={openNewVideo}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Nouvo videyo
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total videyo</p>
            <p className="mt-2 text-3xl font-bold">{videos.length}</p>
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

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {showForm && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold">
              {editingId !== null
                ? "Modifye videyo"
                : "Ajoute yon nouvo videyo"}
            </h2>

            <form onSubmit={saveVideo} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold">
                  Tit videyo a
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri tit videyo a"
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
                  placeholder="Prezante videyo a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Lyen foto kouvèti a (URL)
                </label>
                <input
                  type="url"
                  value={form.thumbnail}
                  onChange={(e) =>
                    setForm({ ...form, thumbnail: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="https://..."
                />

                {form.thumbnail && (
                  <img
                    src={form.thumbnail}
                    alt="Foto kouvèti videyo"
                    className="mt-3 h-40 w-full max-w-sm rounded-lg object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Lyen videyo a
                </label>
                <input
                  required
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm({ ...form, videoUrl: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="https://www.youtube.com/watch?v=..."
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
                  <option>Aktualite</option>
                  <option>Entèvyou</option>
                  <option>Reportaj</option>
                  <option>Dokimantè</option>
                  <option>Kilti</option>
                  <option>Espò</option>
                  <option>Edikasyon</option>
                  <option>Touris</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Non otè a oswa pwodiktè a
                </label>
                <input
                  required
                  value={form.author}
                  onChange={(e) =>
                    setForm({ ...form, author: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Non responsab videyo a"
                />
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
                  className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {saving
                    ? "Ap anrejistre..."
                    : editingId !== null
                      ? "Anrejistre modifikasyon"
                      : "Anrejistre videyo"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-800 hover:bg-gray-300"
                >
                  Anile
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">Lis videyo yo</h2>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Ap chaje videyo yo...
            </p>
          ) : videos.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              Pa gen videyo ki anrejistre pou kounye a.
            </p>
          ) : (
            <div className="space-y-4">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="flex flex-col gap-4 border-b border-gray-200 pb-5 last:border-0 md:flex-row md:items-center"
                >
                  {video.thumbnail ? (
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-24 w-full rounded-lg object-cover md:w-40"
                    />
                  ) : (
                    <div className="flex h-24 w-full items-center justify-center rounded-lg bg-gray-200 text-3xl md:w-40">
                      ▶️
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="font-bold">{video.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {video.description}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {video.category} · {video.author}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        video.status === "Pibliye"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {video.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditVideo(video)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteVideo(video.id)}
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