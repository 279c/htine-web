
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Interview = {
  id: string;
  title: string;
  guestName: string;
  description: string;
  guestPhoto: string;
  videoUrl: string;
  category: string;
  status: "Pibliye" | "Bouyon";
  createdAt: string;
};

type DatabaseInterview = {
  id: string;
  title: string;
  guest_name: string;
  description: string | null;
  guest_photo: string | null;
  video_url: string | null;
  category: string | null;
  status: "draft" | "published";
  created_at: string;
};

const emptyForm = {
  title: "",
  guestName: "",
  description: "",
  guestPhoto: "",
  videoUrl: "",
  category: "Sosyete",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

function mapInterview(interview: DatabaseInterview): Interview {
  return {
    id: interview.id,
    title: interview.title,
    guestName: interview.guest_name,
    description: interview.description || "",
    guestPhoto: interview.guest_photo || "",
    videoUrl: interview.video_url || "",
    category: interview.category || "Sosyete",
    status: interview.status === "published" ? "Pibliye" : "Bouyon",
    createdAt: interview.created_at,
  };
}

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("ht-HT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminInterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [form, setForm] = useState(emptyForm);

  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);

  const [photoPreview, setPhotoPreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");

  const supabase = createClient();

  async function loadInterviews() {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("interviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setInterviews(
        ((data || []) as DatabaseInterview[]).map(mapInterview)
      );
    } catch (error) {
      console.error("Erreur chargement entretiens:", error);
      setMessage("Nou pa kapab chaje entèvyou yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInterviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedPhoto) {
      setPhotoPreview("");
      return;
    }

    const url = URL.createObjectURL(selectedPhoto);
    setPhotoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedPhoto]);

  useEffect(() => {
    if (!selectedVideo) {
      setVideoPreview("");
      return;
    }

    const url = URL.createObjectURL(selectedVideo);
    setVideoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedVideo]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedPhoto(null);
    setSelectedVideo(null);
    setShowForm(false);
    setMessage("");

    const photoInput = document.getElementById(
      "interview-photo-upload"
    ) as HTMLInputElement | null;

    const videoInput = document.getElementById(
      "interview-video-upload"
    ) as HTMLInputElement | null;

    if (photoInput) photoInput.value = "";
    if (videoInput) videoInput.value = "";
  };

  const openNewInterview = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditInterview = (interview: Interview) => {
    setForm({
      title: interview.title,
      guestName: interview.guestName,
      description: interview.description,
      guestPhoto: interview.guestPhoto,
      videoUrl: interview.videoUrl,
      category: interview.category,
      status: interview.status,
    });

    setSelectedPhoto(null);
    setSelectedVideo(null);
    setEditingId(interview.id);
    setMessage("");
    setShowForm(true);
  };

  const handlePhotoChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Tanpri chwazi yon fichye foto ki valab.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Foto a pa dwe depase 10 MB.");
      return;
    }

    setSelectedPhoto(file);
    setForm((previous) => ({
      ...previous,
      guestPhoto: "",
    }));
    setMessage("");
  };

  const handleVideoChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setMessage("Tanpri chwazi yon fichye videyo ki valab.");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setMessage("Videyo a pa dwe depase 100 MB.");
      return;
    }

    setSelectedVideo(file);
    setForm((previous) => ({
      ...previous,
      videoUrl: "",
    }));
    setMessage("");
  };

  async function uploadPhoto() {
    if (!selectedPhoto) return form.guestPhoto.trim() || null;

    const extension = selectedPhoto.name.split(".").pop() || "jpg";
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const filePath = `images/interviews/${fileName}`;

    const { error } = await supabase.storage
      .from("htime-media")
      .upload(filePath, selectedPhoto, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function uploadVideo() {
    if (!selectedVideo) return form.videoUrl.trim() || null;

    const extension = selectedVideo.name.split(".").pop() || "mp4";
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const filePath = `videos/interviews/${fileName}`;

    const { error } = await supabase.storage
      .from("htime-media")
      .upload(filePath, selectedVideo, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveInterview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim() || !form.guestName.trim()) {
      setMessage("Tanpri ranpli tit entèvyou a ak non envite a.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const guestPhotoUrl = await uploadPhoto();
      const videoUrl = await uploadVideo();

      const interviewData = {
        title: form.title.trim(),
        guest_name: form.guestName.trim(),
        description: form.description.trim(),
        guest_photo: guestPhotoUrl,
        video_url: videoUrl,
        category: form.category,
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("interviews")
          .update(interviewData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("interviews")
          .insert(interviewData);

        if (error) throw error;
      }

      await loadInterviews();
      resetForm();
      setMessage("Entèvyou a anrejistre avèk siksè.");
    } catch (error) {
      console.error("Erreur sauvegarde entretien:", error);
      setMessage(
        "Nou pa kapab anrejistre entèvyou a. Verifye fichye yo ak koneksyon an, epi eseye ankò."
      );
    } finally {
      setSaving(false);
    }
  }

  const deleteInterview = async (id: string) => {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase entèvyou sa a?"
    );

    if (!confirmed) return;

    setMessage("");

    try {
      const { error } = await supabase
        .from("interviews")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadInterviews();
      setMessage("Entèvyou a efase avèk siksè.");
    } catch (error) {
      console.error("Erreur suppression entretien:", error);
      setMessage("Nou pa kapab efase entèvyou sa a. Tanpri eseye ankò.");
    }
  };

  const filteredInterviews = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return interviews;

    return interviews.filter((interview) =>
      [
        interview.title,
        interview.guestName,
        interview.category,
        interview.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [interviews, searchTerm]);

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 max-w-7xl flex-col px-5 py-4">

        {message && (
          <div className="mb-3 shrink-0 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
            {message}
          </div>
        )}

        {showForm ? (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId !== null
                    ? "Modifye entèvyou"
                    : "Ajoute yon nouvo entèvyou"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Ranpli enfòmasyon entèvyou a anba a.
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

            <form
              onSubmit={saveInterview}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-2 pb-5">

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Tit entèvyou a *
                    </label>
                    <input
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 p-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      placeholder="Ekri tit entèvyou a"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Non envite a *
                    </label>
                    <input
                      required
                      value={form.guestName}
                      onChange={(e) =>
                        setForm({ ...form, guestName: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 p-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      placeholder="Non moun k ap fè entèvyou a"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Deskripsyon
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Ekri yon ti prezantasyon sou entèvyou a"
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-lg border border-gray-200 p-4">
                    <label className="mb-3 block text-sm font-semibold text-gray-700">
                      Foto envite a
                    </label>

                    <input
                      id="interview-photo-upload"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) =>
                        handlePhotoChange(e.target.files?.[0] || null)
                      }
                      className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:font-semibold file:text-red-700 hover:file:bg-red-100"
                    />

                    <p className="mt-2 text-xs text-gray-500">
                      Chwazi yon foto sou telefòn oswa òdinatè ou. Maksimòm 10 MB.
                    </p>

                    {(photoPreview || form.guestPhoto) && (
                      <img
                        src={photoPreview || form.guestPhoto}
                        alt="Foto envite"
                        className="mt-4 h-32 w-32 rounded-lg border border-gray-200 object-cover"
                      />
                    )}

                    <div className="mt-4">
                      <label className="mb-2 block text-xs font-semibold text-gray-600">
                        Oswa mete lyen foto a
                      </label>
                      <input
                        type="url"
                        value={form.guestPhoto}
                        onChange={(e) => {
                          setForm({
                            ...form,
                            guestPhoto: e.target.value,
                          });
                          setSelectedPhoto(null);
                        }}
                        className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-red-500"
                        placeholder="https://..."
                      />
                    </div>

                    {selectedPhoto && (
                      <button
                        type="button"
                        onClick={() => setSelectedPhoto(null)}
                        className="mt-3 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Retire foto chwazi a
                      </button>
                    )}
                  </div>

                  <div className="rounded-lg border border-gray-200 p-4">
                    <label className="mb-3 block text-sm font-semibold text-gray-700">
                      Videyo entèvyou a
                    </label>

                    <input
                      id="interview-video-upload"
                      type="file"
                      accept="video/*"
                      onChange={(e) =>
                        handleVideoChange(e.target.files?.[0] || null)
                      }
                      className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:font-semibold file:text-red-700 hover:file:bg-red-100"
                    />

                    <p className="mt-2 text-xs text-gray-500">
                      Chwazi yon videyo sou telefòn oswa òdinatè ou. Maksimòm 100 MB.
                    </p>

                    {videoPreview && (
                      <video
                        src={videoPreview}
                        controls
                        playsInline
                        className="mt-4 max-h-48 w-full rounded-lg bg-black"
                      />
                    )}

                    <div className="mt-4">
                      <label className="mb-2 block text-xs font-semibold text-gray-600">
                        Oswa mete lyen YouTube / lòt platfòm
                      </label>
                      <input
                        type="url"
                        value={form.videoUrl}
                        onChange={(e) => {
                          setForm({
                            ...form,
                            videoUrl: e.target.value,
                          });
                          setSelectedVideo(null);
                        }}
                        className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-red-500"
                        placeholder="https://..."
                      />
                    </div>

                    {selectedVideo && (
                      <button
                        type="button"
                        onClick={() => setSelectedVideo(null)}
                        className="mt-3 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Retire videyo chwazi a
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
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
                      <option>Sosyete</option>
                      <option>Politik</option>
                      <option>Ekonomi</option>
                      <option>Edikasyon</option>
                      <option>Kilti</option>
                      <option>Espò</option>
                      <option>Entènasyonal</option>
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
              </div>

              <div className="shrink-0 border-t border-gray-200 bg-white pt-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Ap anrejistre..."
                      : editingId !== null
                        ? "Anrejistre modifikasyon"
                        : "Anrejistre entèvyou"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Anile
                  </button>
                </div>
              </div>
            </form>
          </section>
        ) : (
          <section className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-5 py-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Entèvyou
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Jere tout entèvyou HTIME yo.
                </p>
              </div>

              <button
                onClick={openNewInterview}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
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
                Nouvo Entèvyou
              </button>
            </div>

            <div className="shrink-0 border-b border-gray-200 px-5 py-4">
              <div className="relative max-w-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechèch entèvyou, envite, kategori..."
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4 font-semibold">Entèvyou</th>
                    <th className="px-5 py-4 font-semibold">Envite</th>
                    <th className="px-5 py-4 font-semibold">Kategori</th>
                    <th className="px-5 py-4 font-semibold">Dat</th>
                    <th className="px-5 py-4 font-semibold">Estati</th>
                    <th className="px-5 py-4 text-right font-semibold">Aksyon</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                        Ap chaje entèvyou yo...
                      </td>
                    </tr>
                  ) : filteredInterviews.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                        {searchTerm
                          ? "Pa gen entèvyou ki koresponn ak rechèch sa a."
                          : "Pa gen entèvyou ki anrejistre pou kounye a."}
                      </td>
                    </tr>
                  ) : (
                    filteredInterviews.map((interview) => (
                      <tr
                        key={interview.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {interview.guestPhoto ? (
                              <img
                                src={interview.guestPhoto}
                                alt={interview.guestName}
                                className="h-12 w-12 shrink-0 rounded-lg border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-400">
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.7"
                                  className="h-6 w-6"
                                >
                                  <rect x="3" y="7" width="18" height="14" rx="2" />
                                  <circle cx="12" cy="14" r="3" />
                                  <path d="M8 7l1-3h6l1 3" />
                                </svg>
                              </div>
                            )}

                            <div className="max-w-xs">
                              <p className="font-semibold text-gray-900">
                                {interview.title}
                              </p>
                              <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                                {interview.description || "Pa gen deskripsyon"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {interview.guestName}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {interview.category}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                          {formatDate(interview.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              interview.status === "Pibliye"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {interview.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => openEditInterview(interview)}
                              title="Modifye entèvyou"
                              className="rounded-md p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="h-5 w-5"
                              >
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                              </svg>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteInterview(interview.id)}
                              title="Efase entèvyou"
                              className="rounded-md p-2 text-red-600 transition hover:bg-red-50"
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

            <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-white px-5 py-3 text-xs text-gray-500">
              <span>
                {filteredInterviews.length} entèvyou
                {filteredInterviews.length > 1 ? " yo" : ""}
              </span>
              <span>HTIME — Konekte Ak Ayiti</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
