"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Tourism = {
  id: string;
  title: string;
  location: string;
  description: string;
  content: string;
  image: string;
  category: string;
  contact: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm = {
  title: "",
  location: "",
  description: "",
  content: "",
  image: "",
  category: "Destinasyon",
  contact: "",
  status: "Bouyon" as "Pibliye" | "Bouyon",
};

const categories = [
  "Destinasyon",
  "Plaj",
  "Moniman istorik",
  "Otèl",
  "Restoran",
  "Ekotouris",
  "Lòt",
];

export default function AdminTourismPage() {
  const [items, setItems] = useState<Tourism[]>([]);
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
      .from("tourism")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje kontni touris yo.");
      setLoading(false);
      return;
    }

    const formattedItems: Tourism[] = (data || []).map((item) => ({
      id: item.id,
      title: item.title || "",
      location: item.location || "",
      description: item.description || "",
      content: item.content || "",
      image: item.image || "",
      category: item.category || "Destinasyon",
      contact: item.contact || "",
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

    const tourismData = {
      title: form.title.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      image: form.image.trim() || null,
      category: form.category,
      contact: form.contact.trim(),
      status: form.status === "Pibliye" ? "published" : "draft",
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from("tourism")
          .update(tourismData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("tourism")
          .insert(tourismData);

        if (error) throw error;
      }

      resetForm();
      await loadItems();
    } catch {
      setError("Gen yon pwoblèm. Kontni touris la pa t kapab anrejistre.");
    } finally {
      setSaving(false);
    }
  }

  function editItem(item: Tourism) {
    setForm({
      title: item.title,
      location: item.location,
      description: item.description,
      content: item.content,
      image: item.image,
      category: item.category,
      contact: item.contact,
      status: item.status,
    });

    setEditingId(item.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteItem(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase kontni sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("tourism")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Nou pa kapab efase kontni touris sa a.");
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
              Administrasyon Touris
            </h1>

            <p className="mt-2 text-gray-600">
              Jere destinasyon, atraksyon ak enfòmasyon touris HTIME.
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
              <label className="mb-2 block font-semibold">
                Tit *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Non destinasyon oswa atraksyon an"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Kote li ye *
              </label>
              <input
                required
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Egzanp: Jakmèl, Sidès"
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
                placeholder="Prezante destinasyon an..."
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
                placeholder="Bay plis detay sou kote a..."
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
                Kontak oswa sit entènèt
              </label>
              <input
                value={form.contact}
                onChange={(e) =>
                  setForm({ ...form, contact: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Telefòn, imèl oswa sit entènèt"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block font-semibold">
                  Kategori
                </label>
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
            <h2 className="text-xl font-bold">Lis kontni touris yo</h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Ap chaje kontni yo...
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-gray-700">
                Pa gen kontni touris pou kounye a.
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

                    <p className="mt-2 text-sm text-gray-500">
                      Kote: {item.location}
                    </p>

                    {item.contact && (
                      <p className="mt-1 text-sm text-gray-500">
                        Kontak: {item.contact}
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