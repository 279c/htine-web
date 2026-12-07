
"use client";

import { useEffect, useState } from "react";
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

type EducationForm = {
  title: string;
  description: string;
  content: string;
  image: string;
  organization: string;
  category: string;
  date: string;
  status: "Pibliye" | "Bouyon";
};

const emptyForm: EducationForm = {
  title: "",
  description: "",
  content: "",
  image: "",
  organization: "",
  category: "Fòmasyon",
  date: "",
  status: "Bouyon",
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
  const supabase = createClient();

  const [items, setItems] = useState<Education[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EducationForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  // Kreye aperçu foto moun nan chwazi a.
  useEffect(() => {
    if (!selectedFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedFile]);

  // Chaje kontni edikatif yo nan Supabase.
  async function loadItems() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("education")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Erè pandan chajman kontni edikatif:", fetchError);
      setError("Nou pa kapab chaje kontni edikatif yo. Tanpri eseye ankò.");
      setItems([]);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setSelectedFile(null);
    setImagePreview("");
    setShowForm(false);
    setError("");
  }

  function handleInputChange(
    field: keyof EducationForm,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleFileChange(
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
    setSelectedFile(file);
  }

  function removeSelectedImage() {
    setSelectedFile(null);
    setImagePreview("");
    setForm((previous) => ({
      ...previous,
      image: "",
    }));

    const fileInput = document.getElementById(
      "education-image-upload"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  }

  // Voye foto a nan Supabase Storage.
  async function uploadImage(): Promise<string | null> {
    if (!selectedFile) {
      return form.image.trim() || null;
    }

    const fileExtension =
      selectedFile.name.split(".").pop()?.toLowerCase() || "jpg";

    const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;
    const filePath = `images/education/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("htime-media")
      .upload(filePath, selectedFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: selectedFile.type,
      });

    if (uploadError) {
      console.error("Erè pandan foto a ap telechaje:", uploadError);
      throw new Error(
        "Foto a pa kapab telechaje. Verifye depo medya HTIME lan."
      );
    }

    const { data } = supabase.storage
      .from("htime-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  // Anrejistre oswa modifye kontni edikatif.
  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      setError("Tanpri ranpli tit la ak deskripsyon an.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const imageUrl = await uploadImage();

      const educationData = {
        title: form.title.trim(),
        description: form.description.trim(),
        content: form.content.trim(),
        image: imageUrl || "",
        organization: form.organization.trim(),
        category: form.category,
        event_date: form.date || null,
        status: form.status === "Pibliye" ? "published" : "draft",
        updated_at: new Date().toISOString(),
      };

      let saveError;

      if (editingId) {
        const result = await supabase
          .from("education")
          .update(educationData)
          .eq("id", editingId);

        saveError = result.error;
      } else {
        const result = await supabase
          .from("education")
          .insert(educationData);

        saveError = result.error;
      }

      if (saveError) {
        console.error("Erè pandan anrejistreman:", saveError);
        throw new Error(
          "Kontni an pa kapab anrejistre. Tanpri verifye koneksyon an."
        );
      }

      resetForm();
      await loadItems();
    } catch (saveError) {
      console.error(saveError);

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Gen yon erè ki anpeche anrejistreman an."
      );
    } finally {
      setSaving(false);
    }
  }

  // Louvri fòm pou modifye yon kontni.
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

    setSelectedFile(null);
    setEditingId(item.id);
    setError("");
    setShowForm(true);
  }

  // Efase yon kontni.
  async function deleteItem(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase kontni edikatif sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error: deleteError } = await supabase
      .from("education")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("Erè pandan efasman:", deleteError);
      setError("Kontni an pa kapab efase. Tanpri eseye ankò.");
      return;
    }

    await loadItems();
  }

  const filteredItems = items.filter((item) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return [
      item.title,
      item.description,
      item.content,
      item.organization,
      item.category,
      item.status,
      item.date,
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
                  {editingId
                    ? "Modifye kontni edikatif"
                    : "Ajoute yon kontni edikatif"}
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Ranpli enfòmasyon yo pou jere kontni edikatif HTIME.
                </p>
              </div>

                <button
                type="button"
                onClick={removeSelectedImage}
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

                {/* Tit */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Tit kontni an *
                  </label>

                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      handleInputChange("title", e.target.value)
                    }
                    placeholder="Antre tit kontni an"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Deskripsyon */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Deskripsyon *
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    placeholder="Ekri yon ti deskripsyon sou kontni an"
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Kontni konplè */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Kontni konplè
                  </label>

                  <textarea
                    rows={7}
                    value={form.content}
                    onChange={(e) =>
                      handleInputChange("content", e.target.value)
                    }
                    placeholder="Ekri kontni edikatif la..."
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Foto */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Foto kontni an
                  </label>

                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">

                    {currentImage ? (
                      <div className="mb-4">
                        <div className="relative h-52 w-full overflow-hidden rounded-lg bg-gray-100 sm:w-80">
                          <img
                            src={currentImage}
                            alt="Aperçu foto kontni an"
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={removeSelectedImage}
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
                          Chwazi yon foto nan aparèy ou
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Laptop oswa telefòn · Maksimòm 10 MB
                        </p>
                      </div>
                    )}

                    <label
                      htmlFor="education-image-upload"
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

                      {currentImage ? "Chwazi yon lòt foto" : "Chwazi foto"}
                    </label>

                    <input
                      id="education-image-upload"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {selectedFile && (
                      <p className="mt-3 break-all text-xs text-gray-500">
                        Foto chwazi: {selectedFile.name}
                      </p>
                    )}

                    <div className="mt-5 border-t border-gray-200 pt-4">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Oswa mete lyen foto a (URL)
                      </label>

                      <input
                        type="url"
                        value={form.image}
                        onChange={(e) => {
                          setSelectedFile(null);
                          handleInputChange("image", e.target.value);
                        }}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Òganizasyon */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Òganizasyon / Enstitisyon
                  </label>

                  <input
                    type="text"
                    value={form.organization}
                    onChange={(e) =>
                      handleInputChange("organization", e.target.value)
                    }
                    placeholder="Non òganizasyon oswa enstitisyon an"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Kategori ak dat */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Kategori
                    </label>

                    <select
                      value={form.category}
                      onChange={(e) =>
                        handleInputChange("category", e.target.value)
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
                      Dat
                    </label>

                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) =>
                        handleInputChange("date", e.target.value)
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    />
                  </div>
                </div>

                {/* Estati */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Estati piblikasyon
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      handleInputChange(
                        "status",
                        e.target.value as "Pibliye" | "Bouyon"
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="Bouyon">Bouyon</option>
                    <option value="Pibliye">Pibliye</option>
                  </select>
                </div>
              </div>

              {/* Bouton anba fòm nan */}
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
                    ? "Anrejistreman..."
                    : editingId
                      ? "Anrejistre modifikasyon"
                      : "Anrejistre kontni"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* LIS KONTNI YO */}
        {!showForm && (
          <section className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Tèt seksyon an */}
            <div className="flex shrink-0 flex-col justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  Kontni edikatif
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Jere fòmasyon, bous etid ak opòtinite edikatif HTIME.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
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

                Nouvo Kontni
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
                  placeholder="Chèche yon kontni..."
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            {/* Tablo ak lis ki ka defile poukont li */}
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-gray-50">
                  <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-4 font-semibold">Kontni</th>
                    <th className="px-5 py-4 font-semibold">Kategori</th>
                    <th className="px-5 py-4 font-semibold">Òganizasyon</th>
                    <th className="px-5 py-4 font-semibold">Dat</th>
                    <th className="px-5 py-4 font-semibold">Estati</th>
                    <th className="px-5 py-4 text-right font-semibold">Aksyon</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center text-sm text-gray-500"
                      >
                        Ap chaje kontni edikatif yo...
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center text-sm text-gray-500"
                      >
                        {searchTerm
                          ? "Pa gen kontni ki koresponn ak rechèch sa a."
                          : "Pa gen kontni edikatif pou kounye a."}
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.title}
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
                                  <circle cx="8.5" cy="8.5" r="1.5" />
                                  <path d="m21 15-5-5L5 21" />
                                </svg>
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="max-w-xs truncate text-sm font-semibold text-gray-900">
                                {item.title}
                              </p>

                              <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.category}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.organization || "—"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                          {item.date || "—"}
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
                              title="Modifye"
                              aria-label="Modifye kontni"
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
                              onClick={() => deleteItem(item.id)}
                              title="Efase"
                              aria-label="Efase kontni"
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
              <span>
                {filteredItems.length} kontni
              </span>

              <span>HTIME · Kontni edikatif</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
