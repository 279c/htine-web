
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Show = {
  id: string;
  title: string;
  description: string;
  host: string;
  image: string;
  videoUrl: string;
  schedule: string;
  category: string;
  status: "Pibliye" | "Bouyon";
};

type ShowForm = {
  title: string;
  description: string;
  host: string;
  image: string;
  videoUrl: string;
  schedule: string;
  category: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm: ShowForm = {
  title: "",
  description: "",
  host: "",
  image: "",
  videoUrl: "",
  schedule: "",
  category: "Aktualite",
  status: "Bouyon",
};

const categories = [
  "Aktualite",
  "Deba",
  "Kilti",
  "Espò",
  "Edikasyon",
  "Divètisman",
  "Sosyete",
];

export default function AdminShowsPage() {
  const supabase = createClient();

  const [shows, setShows] = useState<Show[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ShowForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");

  // Kreye aperçu foto ak videyo yo.
  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const url = URL.createObjectURL(selectedImage);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  useEffect(() => {
    if (!selectedVideo) {
      setVideoPreview("");
      return;
    }

    const url = URL.createObjectURL(selectedVideo);
    setVideoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedVideo]);

  // Chaje emisyon yo.
  async function loadShows() {
    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("shows")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setShows(
        (data || []).map((show) => ({
          id: show.id,
          title: show.title || "",
          description: show.description || "",
          host: show.host || "",
          image: show.image || "",
          videoUrl: show.video_url || "",
          schedule: show.schedule || "",
          category: show.category || "Aktualite",
          status:
            show.status === "published" ? "Pibliye" : "Bouyon",
        }))
      );
    } catch (loadError) {
      console.error("Erè pandan chajman emisyon yo:", loadError);
      setError("Nou pa kapab chaje emisyon yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadShows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedImage(null);
    setSelectedVideo(null);
    setImagePreview("");
    setVideoPreview("");
    setShowForm(false);
    setError("");

    const imageInput = document.getElementById(
      "show-image-upload"
    ) as HTMLInputElement | null;

    const videoInput = document.getElementById(
      "show-video-upload"
    ) as HTMLInputElement | null;

    if (imageInput) imageInput.value = "";
    if (videoInput) videoInput.value = "";
  }

  function openNewShow() {
    setError("");
    setForm(emptyForm);
    setEditingId(null);
    setSelectedImage(null);
    setSelectedVideo(null);
    setShowForm(true);
  }

  function openEditShow(show: Show) {
    setError("");

    setForm({
      title: show.title,
      description: show.description,
      host: show.host,
      image: show.image,
      videoUrl: show.videoUrl,
      schedule: show.schedule,
      category: show.category,
      status: show.status,
    });

    setSelectedImage(null);
    setSelectedVideo(null);
    setEditingId(show.id);
    setShowForm(true);
  }

  // Chwazi foto nan laptop oswa telefòn.
  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Tanpri chwazi yon fichye imaj.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Foto a twò lou. Gwosè maksimòm lan se 10 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
  }

  // Chwazi videyo nan laptop oswa telefòn.
  function handleVideoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Tanpri chwazi yon fichye videyo.");
      event.target.value = "";
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError("Videyo a twò lou. Gwosè maksimòm lan se 100 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedVideo(file);
  }

  function removeImage() {
    setSelectedImage(null);
    setImagePreview("");

    setForm((previous) => ({
      ...previous,
      image: "",
    }));

    const input = document.getElementById(
      "show-image-upload"
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  function removeVideo() {
    setSelectedVideo(null);
    setVideoPreview("");

    setForm((previous) => ({
      ...previous,
      videoUrl: "",
    }));

    const input = document.getElementById(
      "show-video-upload"
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  // Upload foto a nan Supabase Storage.
  async function uploadImage(): Promise<string | null> {
    if (!selectedImage) {
      return form.image.trim() || null;
    }

    const extension =
      selectedImage.name.split(".").pop()?.toLowerCase() || "jpg";

    const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const filePath = `images/shows/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("htime-media")
      .upload(filePath, selectedImage, {
        cacheControl: "3600",
        upsert: false,
        contentType: selectedImage.type,
      });

    if (uploadError) {
      console.error("Erè upload foto emisyon an:", uploadError);
      throw new Error(
        "Foto a pa kapab telechaje. Verifye depo medya HTIME lan."
      );
    }

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  // Upload videyo a nan Supabase Storage.
  async function uploadVideo(): Promise<string | null> {
    if (!selectedVideo) {
      return form.videoUrl.trim() || null;
    }

    const extension =
      selectedVideo.name.split(".").pop()?.toLowerCase() || "mp4";

    const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const filePath = `videos/shows/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("htime-media")
      .upload(filePath, selectedVideo, {
        cacheControl: "3600",
        upsert: false,
        contentType: selectedVideo.type,
      });

    if (uploadError) {
      console.error("Erè upload videyo emisyon an:", uploadError);
      throw new Error(
        "Videyo a pa kapab telechaje. Verifye limit ak pèmisyon depo medya HTIME lan."
      );
    }

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  // Anrejistre oswa modifye emisyon.
  async function saveShow(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.host.trim()
    ) {
      setError(
        "Tanpri ranpli non emisyon an, deskripsyon an ak non animatè a."
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      const imageUrl = await uploadImage();
      const videoUrl = await uploadVideo();

      const showData = {
        title: form.title.trim(),
        description: form.description.trim(),
        host: form.host.trim(),
        image: imageUrl,
        video_url: videoUrl,
        schedule: form.schedule.trim(),
        category: form.category,
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

      if (editingId !== null) {
        const { error: updateError } = await supabase
          .from("shows")
          .update(showData)
          .eq("id", editingId);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("shows")
          .insert(showData);

        if (insertError) throw insertError;
      }

      resetForm();
      await loadShows();
    } catch (saveError) {
      console.error("Erè pandan anrejistreman emisyon an:", saveError);

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Nou pa kapab anrejistre emisyon an. Tanpri eseye ankò."
      );
    } finally {
      setSaving(false);
    }
  }

  // Efase yon emisyon.
  async function deleteShow(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase emisyon sa a?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const { error: deleteError } = await supabase
        .from("shows")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      await loadShows();
    } catch (deleteError) {
      console.error("Erè pandan efasman emisyon an:", deleteError);
      setError("Nou pa kapab efase emisyon sa a. Tanpri eseye ankò.");
    }
  }

  const filteredShows = shows.filter((show) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return [
      show.title,
      show.description,
      show.host,
      show.category,
      show.schedule,
      show.status,
    ].some((value) => value.toLowerCase().includes(query));
  });

  const currentImage = imagePreview || form.image;

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 max-w-7xl flex-col px-5 py-4">

        {/* Mesaj erè */}
        {error && (
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 text-red-600 hover:text-red-800"
              aria-label="Fèmen mesaj la"
            >
              ✕
            </button>
          </div>
        )}

        {/* FÒM AJOUTE / MODIFYE */}
        {showForm && (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="mb-5 flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 pb-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {editingId !== null
                    ? "Modifye emisyon"
                    : "Ajoute yon nouvo emisyon"}
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Jere enfòmasyon ak piblikasyon emisyon HTIME yo.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
              >
                Fèmen
              </button>
            </div>

            <form
              onSubmit={saveShow}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-2 pb-5">

                {/* Non emisyon */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Non emisyon an *
                  </label>

                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Ekri non emisyon an"
                  />
                </div>

                {/* Deskripsyon */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Deskripsyon *
                  </label>

                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Prezante emisyon an"
                  />
                </div>

                {/* Animatè */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Non animatè a *
                  </label>

                  <input
                    required
                    value={form.host}
                    onChange={(e) =>
                      setForm({ ...form, host: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Non animatè oswa prezantatè a"
                  />
                </div>

                {/* FOTO */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Foto emisyon an
                  </label>

                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
                    {currentImage ? (
                      <div className="mb-4">
                        <div className="relative h-52 w-full overflow-hidden rounded-lg bg-gray-100 sm:w-80">
                          <img
                            src={currentImage}
                            alt="Aperçu foto emisyon"
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={removeImage}
                          className="mt-3 text-sm font-medium text-red-600 hover:text-red-800"
                        >
                          Retire foto a
                        </button>
                      </div>
                    ) : (
                      <div className="mb-4 flex flex-col items-center justify-center py-5 text-center">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="mb-3 h-10 w-10 text-gray-400"
                        >
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="m21 15-5-5L5 21" />
                        </svg>

                        <p className="text-sm font-medium text-gray-700">
                          Chwazi foto nan aparèy ou
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Laptop oswa telefòn · Maksimòm 10 MB
                        </p>
                      </div>
                    )}

                    <label
                      htmlFor="show-image-upload"
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      Chwazi foto
                    </label>

                    <input
                      id="show-image-upload"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleImageChange}
                      className="hidden"
                    />

                    {selectedImage && (
                      <p className="mt-3 break-all text-xs text-gray-500">
                        {selectedImage.name}
                      </p>
                    )}

                    <div className="mt-5 border-t border-gray-200 pt-4">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Oswa mete lyen foto a
                      </label>

                      <input
                        type="url"
                        value={form.image}
                        onChange={(e) => {
                          setSelectedImage(null);
                          setForm({ ...form, image: e.target.value });
                        }}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>
                </div>

                {/* VIDEYO */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Videyo emisyon an
                  </label>

                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">

                    {videoPreview ? (
                      <div className="mb-4">
                        <video
                          src={videoPreview}
                          controls
                          playsInline
                          className="max-h-72 w-full rounded-lg bg-black sm:max-w-xl"
                        />

                        <button
                          type="button"
                          onClick={removeVideo}
                          className="mt-3 text-sm font-medium text-red-600 hover:text-red-800"
                        >
                          Retire videyo a
                        </button>
                      </div>
                    ) : selectedVideo ? null : form.videoUrl ? (
                      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3">
                        <p className="break-all text-sm text-gray-600">
                          Videyo aktyèl la: {form.videoUrl}
                        </p>

                        <button
                          type="button"
                          onClick={removeVideo}
                          className="mt-2 text-sm font-medium text-red-600 hover:text-red-800"
                        >
                          Retire lyen videyo a
                        </button>
                      </div>
                    ) : (
                      <div className="mb-4 flex flex-col items-center justify-center py-5 text-center">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          className="mb-3 h-10 w-10 text-gray-400"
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

                        <p className="text-sm font-medium text-gray-700">
                          Chwazi videyo nan aparèy ou
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Laptop oswa telefòn · Maksimòm 100 MB
                        </p>
                      </div>
                    )}

                    <label
                      htmlFor="show-video-upload"
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-4 w-4"
                      >
                        <path d="M12 16V4" />
                        <path d="m7 9 5-5 5 5" />
                        <path d="M20 16.5v3A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-3" />
                      </svg>

                      {selectedVideo
                        ? "Chwazi yon lòt videyo"
                        : "Chwazi videyo"}
                    </label>

                    <input
                      id="show-video-upload"
                      type="file"
                      accept="video/*"
                      onChange={handleVideoChange}
                      className="hidden"
                    />

                    {selectedVideo && (
                      <div className="mt-3">
                        <p className="break-all text-xs text-gray-500">
                          Videyo chwazi: {selectedVideo.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {(selectedVideo.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    )}

                    <div className="mt-5 border-t border-gray-200 pt-4">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Oswa mete lyen videyo a (YouTube, elatriye)
                      </label>

                      <input
                        type="url"
                        value={form.videoUrl}
                        onChange={(e) => {
                          setSelectedVideo(null);
                          setForm({
                            ...form,
                            videoUrl: e.target.value,
                          });
                        }}
                        placeholder="https://www.youtube.com/..."
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Jou ak lè difizyon */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Jou ak lè difizyon
                  </label>

                  <input
                    value={form.schedule}
                    onChange={(e) =>
                      setForm({ ...form, schedule: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Egzanp: Chak vandredi, 8:00 PM"
                  />
                </div>

                {/* Kategori ak estati */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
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
                          status: e.target.value as
                            | "Pibliye"
                            | "Bouyon",
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    >
                      <option value="Bouyon">Bouyon</option>
                      <option value="Pibliye">Pibliye</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Bouton fiks anba fòm nan */}
              <div className="flex shrink-0 flex-col-reverse justify-end gap-3 border-t border-gray-200 bg-white pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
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
                    : editingId !== null
                      ? "Anrejistre modifikasyon"
                      : "Anrejistre emisyon"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* LIS EMISYON YO */}
        {!showForm && (
          <section className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="flex shrink-0 flex-col justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  Lis emisyon yo
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Jere emisyon, animatè ak orè difizyon HTIME yo.
                </p>
              </div>

              <button
                type="button"
                onClick={openNewShow}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>

                Nouvo Emisyon
              </button>
            </div>

            {/* Rechèch */}
            <div className="shrink-0 border-b border-gray-200 px-5 py-4">
              <div className="relative max-w-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Chèche yon emisyon..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            {/* Tablo */}
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4 font-semibold">Emisyon</th>
                    <th className="px-5 py-4 font-semibold">Kategori</th>
                    <th className="px-5 py-4 font-semibold">Animatè</th>
                    <th className="px-5 py-4 font-semibold">Difizyon</th>
                    <th className="px-5 py-4 font-semibold">Estati</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Aksyon
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center text-sm text-gray-500"
                      >
                        Ap chaje emisyon yo...
                      </td>
                    </tr>
                  ) : filteredShows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center text-sm text-gray-500"
                      >
                        {searchTerm
                          ? "Pa gen emisyon ki koresponn ak rechèch sa a."
                          : "Pa gen emisyon ki anrejistre pou kounye a."}
                      </td>
                    </tr>
                  ) : (
                    filteredShows.map((show) => (
                      <tr
                        key={show.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            {show.image ? (
                              <img
                                src={show.image}
                                alt={show.title}
                                className="h-12 w-16 shrink-0 rounded-md border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50">
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  className="h-6 w-6 text-gray-400"
                                >
                                  <rect
                                    x="3"
                                    y="3"
                                    width="18"
                                    height="18"
                                    rx="2"
                                  />
                                  <path d="m7 10 3 3 3-3 4 5" />
                                  <path d="M8 7h.01" />
                                </svg>
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="max-w-xs truncate text-sm font-semibold text-gray-900">
                                {show.title}
                              </p>

                              <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                {show.description}
                              </p>

                              {show.videoUrl && (
                                <span className="mt-1 inline-flex items-center gap-1 text-xs text-gray-500">
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    className="h-3.5 w-3.5"
                                  >
                                    <path d="m9 6 10 6-10 6V6Z" />
                                    <rect
                                      x="3"
                                      y="3"
                                      width="18"
                                      height="18"
                                      rx="3"
                                    />
                                  </svg>
                                  Videyo disponib
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {show.category}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {show.host}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {show.schedule || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              show.status === "Pibliye"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {show.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => openEditShow(show)}
                              title="Modifye"
                              aria-label="Modifye emisyon"
                              className="rounded-md p-2 text-red-600 transition hover:bg-red-50 hover:text-red-800"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="h-5 w-5"
                              >
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                              </svg>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteShow(show.id)}
                              title="Efase"
                              aria-label="Efase emisyon"
                              className="rounded-md p-2 text-red-600 transition hover:bg-red-50 hover:text-red-800"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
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
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pye lis la */}
            <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-white px-5 py-3 text-xs text-gray-500">
              <span>{filteredShows.length} emisyon</span>
              <span>HTIME · Emisyon</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
