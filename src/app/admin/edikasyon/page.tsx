"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Education = {
  id: string;
  title: string;
  description: string;
  content: string;
  image: string;
  organization: string;
  category: string;
  date: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm = {
  title: "",
  description: "",
  content: "",
  image: "",
  organization: "",
  category: "Fòmasyon",
  date: "",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

const categories = [
  "Fòmasyon",
  "Bous etid",
  "Opòtinite",
  "Inivèsite",
  "Teknoloji",
  "Lòt",
];

export default function AdminEducationPage() {
  const [items, setItems] = useState<Education[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const supabase = createClient();

  async function loadItems() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("education")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje kontni edikatif yo.");
      setLoading(false);
      return;
    }

    const formattedItems: Education[] = (data || []).map((item) => ({
      id: item.id,
      title: item.title || "",
      description: item.description || "",
      content: item.content || "",
      image: item.image || "",
      organization: item.organization || "",
      category: item.category || "Fòmasyon",
      date: item.event_date || "",
      status: item.status === "published" ? "Pibliye" : "Bouyon",
    }));

    setItems(formattedItems);
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  async function saveItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const educationData = {
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      image: form.image.trim() || null,
      organization: form.organization.trim(),
      category: form.category,
      event_date: form.date || null,
      status: form.status === "Pibliye" ? "published" : "draft",
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from("education")
          .update(educationData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("education")
          .insert(educationData);

        if (error) throw error;
      }

      resetForm();
      await loadItems();
    } catch {
      setError("Gen yon pwoblèm. Kontni an pa t kapab anrejistre.");
    } finally {
      setSaving(false);
    }
  }

  function editItem(item: Education) {
    setForm({
      title: item.title,
      description: item.description,
      content: item.content,
      image: item.image,
      organization: item.organization,
      category: item.category,
      date: item.date,
      status: item.status,
    });

    setEditingId(item.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteItem(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase enfòmasyon sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("education")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Nou pa kapab efase kontni sa a.");
      return;
    }

    await loadItems();
  }

  const published = items.filter(
    (item) => item.status === "Pibliye"
  ).length;

  const drafts = items.filter(
    (item) => item.status === "Bouyon"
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
              Administrasyon Edikasyon
            </h1>

            <p className="mt-2 text-gray-600">
              Jere fòmasyon, opòtinite ak enfòmasyon edikatif HTIME.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Ajoute yon kontni
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total kontni</p>
            <p className="mt-2 text-3xl font-bold">{items.length}</p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Kontni pibliye</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {published}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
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

        {showForm && (
          <form
            onSubmit={saveItem}
            className="mb-8 space-y-5 rounded-xl bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold">
              {editingId ? "Modifye kontni" : "Ajoute yon kontni"}
            </h2>

            <div>
              <label className="mb-2 block font-semibold">Tit *</label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Tit kontni edikatif la"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Deskripsyon kout *
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Yon ti rezime sou kontni an..."
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Kontni konplè
              </label>
              <textarea
                rows={7}
                value={form.content}
                onChange={(e) =>
                  setForm({ ...form, content: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Ekri tout enfòmasyon yo..."
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Lyen foto (URL)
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
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Enstitisyon oswa òganizasyon
              </label>
              <input
                value={form.organization}
                onChange={(e) =>
                  setForm({ ...form, organization: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Non enstitisyon an"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block font-semibold">Kategori</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-semibold">Dat</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm({ ...form, date: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold">Estati</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "Pibliye" | "Bouyon",
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="Bouyon">Bouyon</option>
                  <option value="Pibliye">Pibliye</option>
                </select>
              </div>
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
                    ? "Anrejistre chanjman"
                    : "Anrejistre"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-100"
              >
                Anile
              </button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-xl font-bold">Lis kontni edikatif yo</h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Ap chaje kontni yo...
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-gray-700">
                Pa gen kontni edikatif pou kounye a.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Klike sou bouton anlè a pou ajoute premye kontni an.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 p-5 md:flex-row md:items-center"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-28 w-full rounded-lg object-cover md:w-40"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold uppercase text-red-600">
                      {item.category}
                    </span>

                    <h3 className="mt-1 text-lg font-bold">{item.title}</h3>

                    <p className="mt-1 text-sm text-gray-600">
                      {item.description}
                    </p>

                    {item.organization && (
                      <p className="mt-2 text-sm text-gray-500">
                        Òganizasyon: {item.organization}
                      </p>
                    )}

                    {item.date && (
                      <p className="mt-1 text-sm text-gray-500">
                        Dat: {item.date}
                      </p>
                    )}

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Pibliye"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => editItem(item)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Modifye
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Efase
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}