
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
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
  createdAt: string;
};

type DatabaseTourism = {
  id: string;
  title: string | null;
  location: string | null;
  description: string | null;
  content: string | null;
  image: string | null;
  category: string | null;
  contact: string | null;
  status: "draft" | "published";
  created_at: string;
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

function mapTourism(item: DatabaseTourism): Tourism {
  return {
    id: item.id,
    title: item.title || "",
    location: item.location || "",
    description: item.description || "",
    content: item.content || "",
    image: item.image || "",
    category: item.category || "Destinasyon",
    contact: item.contact || "",
    status: item.status === "published" ? "Pibliye" : "Bouyon",
    createdAt: item.created_at,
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

export default function AdminTourismPage() {
  const [items, setItems] = useState<Tourism[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const supabase = createClient();

  async function loadItems() {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("tourism")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setItems(((data || []) as DatabaseTourism[]).map(mapTourism));
    } catch (err) {
      console.error("Erreur chargement tourisme:", err);
      setError("Nou pa kapab chaje kontni touris yo.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const url = URL.createObjectURL(selectedImage);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedImage(null);
    setShowForm(false);
    setError("");

    const imageInput = document.getElementById(
      "tourism-image-upload"
    ) as HTMLInputElement | null;

    if (imageInput) imageInput.value = "";
  }

  function openNewItem() {
    resetForm();
    setShowForm(true);
  }

  function handleImageChange(file: File | null) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Tanpri chwazi yon fichye foto ki valab.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Foto a pa dwe depase 10 MB.");
      return;
    }

    setSelectedImage(file);
    setForm((previous) => ({
      ...previous,
      image: "",
    }));
    setError("");
  }

  async function uploadImage() {
    if (!selectedImage) {
      return form.image.trim() || null;
    }

    const extension = selectedImage.name.split(".").pop() || "jpg";
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const filePath = `images/tourism/${fileName}`;

    const { error } = await supabase.storage
      .from("htime-media")
      .upload(filePath, selectedImage, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      setError("Tanpri ranpli tit, kote li ye ak deskripsyon kout la.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const imageUrl = await uploadImage();

      const tourismData = {
        title: form.title.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        content: form.content.trim(),
        image: imageUrl,
        category: form.category,
        contact: form.contact.trim(),
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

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

      await loadItems();
      resetForm();
    } catch (err) {
      console.error("Erreur sauvegarde tourisme:", err);
      setError(
        "Gen yon pwoblèm. Kontni touris la pa t kapab anrejistre. Verifye foto a epi eseye ankò."
      );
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

    setSelectedImage(null);
    setEditingId(item.id);
    setError("");
    setShowForm(true);
  }

  async function deleteItem(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase kontni sa a?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const { error } = await supabase
        .from("tourism")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadItems();
    } catch (err) {
      console.error("Erreur suppression tourisme:", err);
      setError("Nou pa kapab efase kontni touris sa a.");
    }
  }

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return items;

    return items.filter((item) =>
      [
        item.title,
        item.location,
        item.description,
        item.content,
        item.category,
        item.contact,
        item.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [items, searchTerm]);

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 max-w-7xl flex-col px-5 py-4">

        {error && (
          <div className="mb-3 shrink-0 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {showForm ? (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="mb-5 flex shrink-0 items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? "Modifye kontni touris" : "Ajoute yon kontni touris"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Ranpli enfòmasyon sou destinasyon oswa atraksyon an.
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
              onSubmit={saveItem}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-2 pb-5">

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Tit *
                    </label>
                    <input
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      placeholder="Non destinasyon oswa atraksyon an"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Kote li ye *
                    </label>
                    <input
                      required
                      value={form.location}
                      onChange={(e) =>
                        setForm({ ...form, location: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      placeholder="Egzanp: Jakmèl, Sidès"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Deskripsyon kout *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Prezante destinasyon an..."
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Kontni konplè
                  </label>
                  <textarea
                    rows={7}
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Bay plis detay sou kote a..."
                  />
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <label className="mb-3 block text-sm font-semibold text-gray-700">
                    Foto destinasyon an
                  </label>

                  <input
                    id="tourism-image-upload"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) =>
                      handleImageChange(e.target.files?.[0] || null)
                    }
                    className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:font-semibold file:text-red-700 hover:file:bg-red-100"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Chwazi yon foto sou telefòn oswa òdinatè ou. Maksimòm 10 MB.
                  </p>

                  {(imagePreview || form.image) && (
                    <img
                      src={imagePreview || form.image}
                      alt="Foto destinasyon"
                      className="mt-4 h-40 w-full max-w-sm rounded-lg border border-gray-200 object-cover"
                    />
                  )}

                  <div className="mt-4">
                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                      Oswa mete lyen foto a
                    </label>
                    <input
                      type="url"
                      value={form.image}
                      onChange={(e) => {
                        setForm({
                          ...form,
                          image: e.target.value,
                        });
                        setSelectedImage(null);
                      }}
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-red-500"
                      placeholder="https://..."
                    />
                  </div>

                  {selectedImage && (
                    <button
                      type="button"
                      onClick={() => setSelectedImage(null)}
                      className="mt-3 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Retire foto chwazi a
                    </button>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Kontak oswa sit entènèt
                  </label>
                  <input
                    value={form.contact}
                    onChange={(e) =>
                      setForm({ ...form, contact: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Telefòn, imèl oswa sit entènèt"
                  />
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
                    className="rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving
                      ? "Ap anrejistre..."
                      : editingId
                        ? "Anrejistre chanjman"
                        : "Anrejistre kontni"}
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
                  Touris
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Jere destinasyon, atraksyon ak enfòmasyon touris HTIME.
                </p>
              </div>

              <button
                type="button"
                onClick={openNewItem}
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
                Nouvo Kontni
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
                  placeholder="Rechèch tit, kote, kategori..."
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4 font-semibold">Kontni</th>
                    <th className="px-5 py-4 font-semibold">Kote</th>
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
                        Ap chaje kontni touris yo...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                        {searchTerm
                          ? "Pa gen kontni ki koresponn ak rechèch sa a."
                          : "Pa gen kontni touris pou kounye a."}
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <tr key={item.id} className="transition hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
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
                                  <rect x="3" y="4" width="18" height="16" rx="2" />
                                  <circle cx="8.5" cy="9" r="1.5" />
                                  <path d="m21 15-5-5L5 20" />
                                </svg>
                              </div>
                            )}

                            <div className="max-w-xs">
                              <p className="font-semibold text-gray-900">
                                {item.title}
                              </p>
                              <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                                {item.description || "Pa gen deskripsyon"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {item.location}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.category}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              item.status === "Pibliye"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => editItem(item)}
                              title="Modifye kontni"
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
                              onClick={() => deleteItem(item.id)}
                              title="Efase kontni"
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
              <span>{filteredItems.length} kontni touris</span>
              <span>HTIME — Konekte Ak Ayiti</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
