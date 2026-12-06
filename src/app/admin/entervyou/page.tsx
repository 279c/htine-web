"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  };
}

export default function AdminInterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState(emptyForm);

  async function loadInterviews() {
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("interviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setInterviews((data as DatabaseInterview[]).map(mapInterview));
    } catch (error) {
      console.error("Erreur chargement entretiens:", error);
      setMessage("Nou pa kapab chaje entèvyou yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInterviews();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setMessage("");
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

    setEditingId(interview.id);
    setMessage("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  async function saveInterview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();

      const interviewData = {
        title: form.title.trim(),
        guest_name: form.guestName.trim(),
        description: form.description.trim(),
        guest_photo: form.guestPhoto.trim() || null,
        video_url: form.videoUrl.trim() || null,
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
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      setMessage("Entèvyou a anrejistre avèk siksè.");
    } catch (error) {
      console.error("Erreur sauvegarde entretien:", error);
      setMessage("Nou pa kapab anrejistre entèvyou a. Tanpri eseye ankò.");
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
      const supabase = createClient();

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

  const published = interviews.filter(
    (interview) => interview.status === "Pibliye"
  ).length;

  const drafts = interviews.filter(
    (interview) => interview.status === "Bouyon"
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

            <h1 className="text-3xl font-bold">Administrasyon Entèvyou</h1>
            <p className="mt-2 text-gray-600">
              Jere tout entèvyou HTIME yo.
            </p>
          </div>

          <button
            onClick={openNewInterview}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Nouvo entèvyou
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total entèvyou</p>
            <p className="mt-2 text-3xl font-bold">{interviews.length}</p>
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

        {message && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 text-sm">
            {message}
          </div>
        )}

        {showForm && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold">
              {editingId !== null
                ? "Modifye entèvyou"
                : "Ajoute yon nouvo entèvyou"}
            </h2>

            <form onSubmit={saveInterview} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold">
                  Tit entèvyou a
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri tit entèvyou a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Non envite a
                </label>
                <input
                  required
                  value={form.guestName}
                  onChange={(e) =>
                    setForm({ ...form, guestName: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Non moun k ap fè entèvyou a"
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
                  placeholder="Ekri yon ti prezantasyon sou entèvyou a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Foto envite a (URL)
                </label>
                <input
                  type="url"
                  value={form.guestPhoto}
                  onChange={(e) =>
                    setForm({ ...form, guestPhoto: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="https://..."
                />

                {form.guestPhoto && (
                  <img
                    src={form.guestPhoto}
                    alt="Foto envite"
                    className="mt-3 h-32 w-32 rounded-lg object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Lyen videyo a
                </label>
                <input
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm({ ...form, videoUrl: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Lyen YouTube oswa lòt platfòm videyo"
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
                      : "Anrejistre entèvyou"}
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
          <h2 className="mb-5 text-xl font-bold">Lis entèvyou yo</h2>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Ap chaje entèvyou yo...
            </p>
          ) : interviews.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              Pa gen entèvyou ki anrejistre pou kounye a.
            </p>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview) => (
                <div
                  key={interview.id}
                  className="flex flex-col gap-4 border-b border-gray-200 pb-5 last:border-0 md:flex-row md:items-center"
                >
                  {interview.guestPhoto ? (
                    <img
                      src={interview.guestPhoto}
                      alt={interview.guestName}
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-200 text-2xl">
                      🎤
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="font-bold">{interview.title}</h3>
                    <p className="text-sm text-gray-600">
                      Envite: {interview.guestName}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {interview.category}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        interview.status === "Pibliye"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {interview.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditInterview(interview)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteInterview(interview.id)}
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