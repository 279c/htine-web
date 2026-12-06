"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Sport = {
  id: string;
  title: string;
  competition: string;
  description: string;
  image: string;
  videoUrl: string;
  category: string;
  date: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm = {
  title: "",
  competition: "",
  description: "",
  image: "",
  videoUrl: "",
  category: "Foutbòl",
  date: "",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

const categories = [
  "Foutbòl",
  "Basketball",
  "Volleyball",
  "Atletis",
  "Boks",
  "Lòt espò",
];

export default function AdminSportsPage() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const supabase = createClient();

  async function loadSports() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("sports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje enfòmasyon espò yo.");
      setLoading(false);
      return;
    }

    const formattedSports: Sport[] = (data || []).map((item) => ({
      id: item.id,
      title: item.title || "",
      competition: item.competition || "",
      description: item.description || "",
      image: item.image || "",
      videoUrl: item.video_url || "",
      category: item.category || "Foutbòl",
      date: item.event_date || "",
      status: item.status === "published" ? "Pibliye" : "Bouyon",
    }));

    setSports(formattedSports);
    setLoading(false);
  }

  useEffect(() => {
    loadSports();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const sportData = {
      title: form.title.trim(),
      competition: form.competition.trim(),
      description: form.description.trim(),
      image: form.image.trim() || null,
      video_url: form.videoUrl.trim() || null,
      category: form.category,
      event_date: form.date || null,
      status: form.status === "Pibliye" ? "published" : "draft",
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from("sports")
          .update(sportData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("sports")
          .insert(sportData);

        if (error) throw error;
      }

      resetForm();
      await loadSports();
    } catch {
      setError("Gen yon pwoblèm. Espò a pa t kapab anrejistre.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(sport: Sport) {
    setForm({
      title: sport.title,
      competition: sport.competition,
      description: sport.description,
      image: sport.image,
      videoUrl: sport.videoUrl,
      category: sport.category,
      date: sport.date,
      status: sport.status,
    });

    setEditingId(sport.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase enfòmasyon espò sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("sports")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Nou pa kapab efase enfòmasyon espò sa a.");
      return;
    }

    await loadSports();
  }

  const total = sports.length;
  const published = sports.filter(
    (sport) => sport.status === "Pibliye"
  ).length;
  const drafts = sports.filter(
    (sport) => sport.status === "Bouyon"
  ).length;

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-3 inline-block text-sm font-semibold text-red-600 hover:underline"
            >
              ← Retounen nan Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-gray-900">
              Administrasyon Espò
            </h1>

            <p className="mt-2 text-gray-500">
              Jere nouvèl, konpetisyon ak aktivite espòtif HTIME yo.
            </p>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total espò</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{total}</p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pibliye</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {published}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Bouyon</p>
            <p className="mt-2 text-3xl font-bold text-orange-500">
              {drafts}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-8 rounded-xl bg-white p-5 shadow-sm md:p-7">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {editingId ? "Modifye enfòmasyon espò" : "Ajoute yon nouvèl espòtif"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Tit
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="Tit nouvèl espòtif la"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Konpetisyon
                </label>
                <input
                  type="text"
                  name="competition"
                  value={form.competition}
                  onChange={handleChange}
                  placeholder="Egzanp: Chanpyona Ayiti"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Kategori
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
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
                  Dat
                </label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Lyen foto
                </label>
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Lyen videyo
                </label>
                <input
                  type="url"
                  name="videoUrl"
                  value={form.videoUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Deskripsyon
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Ekri detay nouvèl espòtif la..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Estati
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 md:w-1/2"
              >
                <option value="Bouyon">Bouyon</option>
                <option value="Pibliye">Pibliye</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving
                  ? "Ap anrejistre..."
                  : editingId
                    ? "Sove modifikasyon"
                    : "Ajoute nouvèl espòtif"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Anile
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm md:p-7">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            Lis nouvèl espòtif yo
          </h2>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Ap chaje enfòmasyon yo...
            </p>
          ) : sports.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              Pa gen nouvèl espòtif pou kounye a.
            </p>
          ) : (
            <div className="space-y-4">
              {sports.map((sport) => (
                <div
                  key={sport.id}
                  className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 md:flex-row md:items-center"
                >
                  {sport.image && (
                    <img
                      src={sport.image}
                      alt={sport.title}
                      className="h-28 w-full rounded-lg object-cover md:w-40"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                        {sport.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          sport.status === "Pibliye"
                            ? "bg-green-50 text-green-700"
                            : "bg-orange-50 text-orange-700"
                        }`}
                      >
                        {sport.status}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900">
                      {sport.title}
                    </h3>

                    {sport.competition && (
                      <p className="mt-1 text-sm text-gray-600">
                        {sport.competition}
                      </p>
                    )}

                    {sport.date && (
                      <p className="mt-1 text-sm text-gray-500">
                        Dat: {sport.date}
                      </p>
                    )}

                    {sport.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                        {sport.description}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(sport)}
                      className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Modifye
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(sport.id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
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