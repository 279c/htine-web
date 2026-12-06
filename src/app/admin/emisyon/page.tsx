"use client";

import Link from "next/link";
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

const emptyForm = {
  title: "",
  description: "",
  host: "",
  image: "",
  videoUrl: "",
  schedule: "",
  category: "Aktualite",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

export default function AdminShowsPage() {
  const [shows, setShows] = useState<Show[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadShows();
  }, []);

  async function loadShows() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("shows")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setShows(
        (data || []).map((show) => ({
          id: show.id,
          title: show.title,
          description: show.description || "",
          host: show.host,
          image: show.image || "",
          videoUrl: show.video_url || "",
          schedule: show.schedule || "",
          category: show.category || "Aktualite",
          status: show.status === "published" ? "Pibliye" : "Bouyon",
        }))
      );
    } catch {
      setError("Nou pa kapab chaje emisyon yo. Tanpri eseye ankò.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function openNewShow() {
    setError("");
    setForm(emptyForm);
    setEditingId(null);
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

    setEditingId(show.id);
    setShowForm(true);
  }

  async function saveShow(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const supabase = createClient();

      const showData = {
        title: form.title.trim(),
        description: form.description.trim(),
        host: form.host.trim(),
        image: form.image.trim() || null,
        video_url: form.videoUrl.trim() || null,
        schedule: form.schedule.trim(),
        category: form.category,
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("shows")
          .update(showData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("shows")
          .insert(showData);

        if (error) throw error;
      }

      resetForm();
      await loadShows();
    } catch {
      setError("Nou pa kapab anrejistre emisyon an. Verifye koneksyon an epi eseye ankò.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteShow(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase emisyon sa a?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("shows")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadShows();
    } catch {
      setError("Nou pa kapab efase emisyon sa a. Tanpri eseye ankò.");
    }
  }

  const published = shows.filter(
    (show) => show.status === "Pibliye"
  ).length;

  const drafts = shows.filter(
    (show) => show.status === "Bouyon"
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
              Administrasyon Emisyon
            </h1>

            <p className="mt-2 text-gray-600">
              Jere tout emisyon HTIME yo.
            </p>
          </div>

          <button
            onClick={openNewShow}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Nouvo emisyon
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total emisyon</p>
            <p className="mt-2 text-3xl font-bold">{shows.length}</p>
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
                ? "Modifye emisyon"
                : "Ajoute yon nouvo emisyon"}
            </h2>

            <form onSubmit={saveShow} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold">
                  Non emisyon an
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ekri non emisyon an"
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
                  placeholder="Prezante emisyon an"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Non animatè a
                </label>
                <input
                  required
                  value={form.host}
                  onChange={(e) =>
                    setForm({ ...form, host: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Non animatè oswa prezantatè a"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Foto emisyon an (URL)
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
                    alt="Foto emisyon"
                    className="mt-3 h-40 w-full max-w-sm rounded-lg object-cover"
                  />
                )}
              </div>

              <div>
                <label className="mb-2 block font-semibold">
                  Lyen videyo emisyon an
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
                  Jou ak lè difizyon
                </label>
                <input
                  value={form.schedule}
                  onChange={(e) =>
                    setForm({ ...form, schedule: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Egzanp: Chak vandredi, 8:00 PM"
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
                  <option>Deba</option>
                  <option>Kilti</option>
                  <option>Espò</option>
                  <option>Edikasyon</option>
                  <option>Divètisman</option>
                  <option>Sosyete</option>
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
                      : "Anrejistre emisyon"}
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
          <h2 className="mb-5 text-xl font-bold">Lis emisyon yo</h2>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Ap chaje emisyon yo...
            </p>
          ) : shows.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              Pa gen emisyon ki anrejistre pou kounye a.
            </p>
          ) : (
            <div className="space-y-4">
              {shows.map((show) => (
                <div
                  key={show.id}
                  className="flex flex-col gap-4 border-b border-gray-200 pb-5 last:border-0 md:flex-row md:items-center"
                >
                  {show.image ? (
                    <img
                      src={show.image}
                      alt={show.title}
                      className="h-24 w-full rounded-lg object-cover md:w-40"
                    />
                  ) : (
                    <div className="flex h-24 w-full items-center justify-center rounded-lg bg-gray-200 text-3xl md:w-40">
                      📺
                    </div>
                  )}

                  <div className="flex-1">
                    <h3 className="font-bold">{show.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {show.description}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Animatè: {show.host} · {show.category}
                    </p>

                    {show.schedule && (
                      <p className="mt-1 text-sm text-gray-500">
                        Difizyon: {show.schedule}
                      </p>
                    )}

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        show.status === "Pibliye"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {show.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditShow(show)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Modifye
                    </button>

                    <button
                      onClick={() => deleteShow(show.id)}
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