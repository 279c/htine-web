
"use client";

import { useEffect, useMemo, useState } from "react";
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

function ActionIcon({
  type,
}: {
  type: "plus" | "search" | "edit" | "delete" | "close" | "save" | "image" | "video";
}) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
    case "edit":
      return <svg {...common}><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>;
    case "delete":
      return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></svg>;
    case "close":
      return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
    case "save":
      return <svg {...common}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" /><path d="M17 21v-8H7v8M7 3v5h9" /></svg>;
    case "image":
      return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
    case "video":
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></svg>;
  }
}

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadVideos();
  }, []);

  useEffect(() => {
    return () => {
      if (thumbnailPreview.startsWith("blob:")) {
        URL.revokeObjectURL(thumbnailPreview);
      }
      if (videoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(videoPreview);
      }
    };
  }, [thumbnailPreview, videoPreview]);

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
          title: video.title || "",
          description: video.description || "",
          thumbnail: video.thumbnail || "",
          videoUrl: video.video_url || "",
          category: video.category || "Aktualite",
          author: video.author || "",
          status: video.status === "published" ? "Pibliye" : "Bouyon",
        }))
      );
    } catch (loadError) {
      console.error("Erè chajman videyo yo:", loadError);
      setError("Nou pa kapab chaje videyo yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  function clearSelectedFiles() {
    setThumbnailFile(null);
    setVideoFile(null);
    setThumbnailPreview("");
    setVideoPreview("");
  }

  function resetForm() {
    clearSelectedFiles();
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function openNewVideo() {
    clearSelectedFiles();
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditVideo(video: Video) {
    clearSelectedFiles();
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

  function handleThumbnailChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Tanpri chwazi yon fichye foto ki valab.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Foto a twò gwo. Limit la se 10 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  }

  function handleVideoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Tanpri chwazi yon fichye videyo ki valab.");
      event.target.value = "";
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("Videyo a twò gwo. Limit kòd sa a se 50 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
  }

  async function uploadMedia(
    file: File,
    folder: "images" | "videos"
  ): Promise<string> {
    const supabase = createClient();

    const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
    const filePath = `${folder}/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("htime-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveVideo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!videoFile && !form.videoUrl.trim()) {
      setError("Chwazi yon videyo sou aparèy ou oswa mete lyen videyo a.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const supabase = createClient();

      let thumbnailUrl = form.thumbnail.trim() || null;
      let videoUrl = form.videoUrl.trim();

      if (thumbnailFile) {
        thumbnailUrl = await uploadMedia(thumbnailFile, "images");
      }

      if (videoFile) {
        videoUrl = await uploadMedia(videoFile, "videos");
      }

      const videoData = {
        title: form.title.trim(),
        description: form.description.trim(),
        thumbnail: thumbnailUrl,
        video_url: videoUrl,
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

      clearSelectedFiles();
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await loadVideos();
    } catch (saveError) {
      console.error("Erè anrejistreman videyo:", saveError);
      setError(
        "Nou pa kapab anrejistre videyo a. Verifye koneksyon an, depo Supabase la ak limit fichye a."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteVideo(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase videyo sa a?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("videos")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setVideos((previous) =>
        previous.filter((video) => video.id !== id)
      );
    } catch (deleteError) {
      console.error("Erè efasman videyo:", deleteError);
      setError("Nou pa kapab efase videyo sa a. Tanpri eseye ankò.");
    } finally {
      setDeletingId(null);
    }
  }

  const filteredVideos = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return videos;

    return videos.filter((video) =>
      [
        video.title,
        video.description,
        video.category,
        video.author,
        video.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [videos, searchTerm]);

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-7xl flex-col px-5 py-4">

        <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Videyo</h1>
            <p className="mt-1 text-sm text-gray-500">
              Jere videyo HTIME yo.
            </p>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={openNewVideo}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
            >
              <ActionIcon type="plus" />
              Nouvo Videyo
            </button>
          )}
        </div>

        {error && (
          <div className="mb-3 flex shrink-0 items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Fèmen mesaj erè a"
              className="shrink-0"
            >
              <ActionIcon type="close" />
            </button>
          </div>
        )}

        {showForm ? (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="font-bold text-gray-900">
                  {editingId !== null ? "Modifye videyo" : "Ajoute yon nouvo videyo"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Ranpli enfòmasyon videyo a.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                aria-label="Fèmen fòm nan"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <ActionIcon type="close" />
              </button>
            </div>

            <form
              onSubmit={saveVideo}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">
                <div>
                  <label className={labelClass}>Tit videyo a</label>
                  <input
                    required
                    maxLength={200}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={inputClass}
                    placeholder="Ekri tit videyo a"
                  />
                </div>

                <div>
                  <label className={labelClass}>Deskripsyon</label>
                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className={inputClass}
                    placeholder="Prezante videyo a"
                  />
                </div>

                {/* FOTO KOUVÈTI */}
                <div className="rounded-xl border border-gray-200 p-4">
                  <label className={labelClass}>Foto kouvèti videyo a</label>

                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-red-200 bg-red-50 px-4 py-5 text-sm font-bold text-red-700 transition hover:bg-red-100">
                    <ActionIcon type="image" />
                    Chwazi foto sou telefòn oswa laptop
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailChange}
                      className="hidden"
                    />
                  </label>

                  <p className="mt-2 text-xs text-gray-500">
                    Fòma foto: JPG, PNG, WEBP. Maksimòm 10 MB.
                  </p>

                  {thumbnailPreview ? (
                    <div className="mt-4">
                      <img
                        src={thumbnailPreview}
                        alt="Aperçu foto kouvèti"
                        className="h-48 w-full max-w-md rounded-lg border border-gray-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnailFile(null);
                          setThumbnailPreview("");
                        }}
                        className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Retire foto mwen chwazi a
                      </button>
                    </div>
                  ) : form.thumbnail ? (
                    <div className="mt-4">
                      <img
                        src={form.thumbnail}
                        alt="Foto kouvèti aktyèl"
                        className="h-48 w-full max-w-md rounded-lg border border-gray-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, thumbnail: "" })}
                        className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Retire foto aktyèl la
                      </button>
                    </div>
                  ) : null}

                  <div className="mt-4">
                    <label className={labelClass}>
                      Oswa mete lyen foto a (URL)
                    </label>
                    <input
                      type="url"
                      value={form.thumbnail}
                      onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                      className={inputClass}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                {/* VIDEYO */}
                <div className="rounded-xl border border-gray-200 p-4">
                  <label className={labelClass}>Fichye videyo a</label>

                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-red-200 bg-red-50 px-4 py-5 text-sm font-bold text-red-700 transition hover:bg-red-100">
                    <ActionIcon type="video" />
                    Chwazi videyo sou telefòn oswa laptop
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoChange}
                      className="hidden"
                    />
                  </label>

                  <p className="mt-2 text-xs text-gray-500">
                    Fòma videyo selon navigatè a. Maksimòm 50 MB.
                  </p>

                  {videoPreview && (
                    <div className="mt-4">
                      <video
                        src={videoPreview}
                        controls
                        className="max-h-64 w-full max-w-xl rounded-lg bg-black"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setVideoFile(null);
                          setVideoPreview("");
                        }}
                        className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Retire videyo mwen chwazi a
                      </button>
                    </div>
                  )}

                  <div className="mt-4">
                    <label className={labelClass}>
                      Oswa mete lyen videyo a (YouTube, TikTok, elatriye)
                    </label>
                    <input
                      type="url"
                      required={!videoFile && !form.videoUrl.trim()}
                      value={form.videoUrl}
                      onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                      className={inputClass}
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Kategori</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className={inputClass}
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
                    <label className={labelClass}>Estati</label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as "Pibliye" | "Bouyon",
                        })
                      }
                      className={inputClass}
                    >
                      <option value="Bouyon">Bouyon</option>
                      <option value="Pibliye">Pibliye</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Non otè a oswa pwodiktè a</label>
                  <input
                    required
                    maxLength={150}
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className={inputClass}
                    placeholder="Non responsab videyo a"
                  />
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-gray-200 bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
                >
                  Anile
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ActionIcon type="save" />
                  {saving
                    ? "Ap telechaje epi anrejistre..."
                    : editingId !== null
                      ? "Anrejistre modifikasyon"
                      : "Anrejistre videyo"}
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
              <div>
                <h2 className="font-bold text-gray-900">Lis videyo yo</h2>
                <p className="mt-1 text-xs text-gray-500">
                  {filteredVideos.length} videyo jwenn
                </p>
              </div>

              <div className="relative w-full sm:max-w-sm">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <ActionIcon type="search" />
                </span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechèch videyo..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
              {loading ? (
                <p className="py-12 text-center text-sm text-gray-500">
                  Ap chaje videyo yo...
                </p>
              ) : filteredVideos.length === 0 ? (
                <div className="px-5 py-14 text-center">
                  <p className="font-semibold text-gray-700">
                    {videos.length === 0
                      ? "Pa gen videyo ki anrejistre pou kounye a."
                      : "Pa gen videyo ki koresponn ak rechèch sa a."}
                  </p>
                  {videos.length === 0 && (
                    <button
                      type="button"
                      onClick={openNewVideo}
                      className="mt-4 text-sm font-bold text-red-600 hover:underline"
                    >
                      Ajoute premye videyo a
                    </button>
                  )}
                </div>
              ) : (
                <table className="w-full min-w-[850px] border-collapse text-left">
                  <thead className="sticky top-0 z-10 bg-gray-50">
                    <tr className="border-b border-gray-200 text-xs font-bold uppercase tracking-wide text-gray-500">
                      <th className="px-5 py-4">Videyo</th>
                      <th className="px-4 py-4">Kategori</th>
                      <th className="px-4 py-4">Otè</th>
                      <th className="px-4 py-4">Estati</th>
                      <th className="px-5 py-4 text-right">Aksyon</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredVideos.map((video) => (
                      <tr key={video.id} className="transition hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            {video.thumbnail ? (
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                className="h-14 w-20 shrink-0 rounded-lg border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                                <ActionIcon type="video" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="max-w-sm truncate text-sm font-bold text-gray-900">
                                {video.title}
                              </p>
                              <p className="mt-1 max-w-sm truncate text-xs text-gray-500">
                                {video.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {video.category}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {video.author}
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            video.status === "Pibliye"
                              ? "bg-green-50 text-green-700"
                              : "bg-orange-50 text-orange-700"
                          }`}>
                            {video.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditVideo(video)}
                              title="Modifye videyo"
                              aria-label={`Modifye ${video.title}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                            >
                              <ActionIcon type="edit" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteVideo(video.id)}
                              disabled={deletingId === video.id}
                              title="Efase videyo"
                              aria-label={`Efase ${video.title}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                            >
                              <ActionIcon type="delete" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
