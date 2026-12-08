
"use client";

import { useEffect, useState, type FormEvent } from "react";

type Settings = {
  platformName: string;
  slogan: string;
  email: string;
  phone: string;
  defaultLanguage: string;
  languages: string[];
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  approval: boolean;
};

type SocialField = "facebook" | "instagram" | "youtube" | "tiktok";

const initialSettings: Settings = {
  platformName: "HTIME",
  slogan: "Konekte Ak Ayiti",
  email: "",
  phone: "",
  defaultLanguage: "Kreyòl",
  languages: ["Kreyòl", "Franse", "Anglè"],
  facebook: "",
  instagram: "",
  youtube: "",
  tiktok: "",
  approval: true,
};

function ActionIcon({
  type,
}: {
  type: "settings" | "save" | "check" | "info";
}) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" />
        </svg>
      );

    case "save":
      return (
        <svg {...common}>
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
          <path d="M17 21v-8H7v8M7 3v5h9" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "info":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      );
  }
}

export default function ParametPage() {
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingSocials, setLoadingSocials] = useState(true);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSocialSettings() {
      try {
        const response = await fetch("/api/site-settings", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Chajman lyen yo echwe.");
        }

        if (!cancelled) {
          setSettings((previous) => ({
            ...previous,
            facebook: result.facebook ?? "",
            instagram: result.instagram ?? "",
            youtube: result.youtube ?? "",
            tiktok: result.tiktok ?? "",
          }));
        }
      } catch (error) {
        if (!cancelled) {
          setSaveError(
            error instanceof Error
              ? error.message
              : "Nou pa kapab chaje lyen rezo sosyal yo."
          );
        }
      } finally {
        if (!cancelled) setLoadingSocials(false);
      }
    }

    void loadSocialSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateSetting<K extends keyof Settings>(
    field: K,
    value: Settings[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
  }

  function toggleLanguage(language: string) {
    setSettings((previous) => ({
      ...previous,
      languages: previous.languages.includes(language)
        ? previous.languages.filter((item) => item !== language)
        : [...previous.languages, language],
    }));

    setSaved(false);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setSaveError("");

    try {
      const response = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facebook: settings.facebook,
          instagram: settings.instagram,
          youtube: settings.youtube,
          tiktok: settings.tiktok,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Anrejistreman an echwe.");
      }

      setSaved(true);
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Nou pa kapab anrejistre lyen yo."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  const socialNetworks: {
    field: SocialField;
    label: string;
  }[] = [
    { field: "tiktok", label: "TikTok" },
    { field: "facebook", label: "Facebook" },
    { field: "instagram", label: "Instagram" },
    { field: "youtube", label: "YouTube" },
  ];

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-7xl flex-col px-5 py-4">
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* Tèt seksyon an */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <ActionIcon type="settings" />
              </div>

              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Paramèt platfòm nan
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Jere enfòmasyon jeneral ak preferans HTIME.
                </p>
              </div>
            </div>
          </div>

          {/* Kontni paramèt yo */}
          <form
            onSubmit={handleSave}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {/* Enfòmasyon jeneral */}
              <section className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-5 border-b border-gray-100 pb-3">
                  <h2 className="font-bold text-gray-900">
                    Enfòmasyon jeneral
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enfòmasyon prensipal sou platfòm HTIME.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Non platfòm nan
                    </label>
                    <input
                      required
                      className={inputClass}
                      value={settings.platformName}
                      onChange={(e) =>
                        updateSetting("platformName", e.target.value)
                      }
                      placeholder="HTIME"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Slogan</label>
                    <input
                      className={inputClass}
                      value={settings.slogan}
                      onChange={(e) =>
                        updateSetting("slogan", e.target.value)
                      }
                      placeholder="Konekte Ak Ayiti"
                    />
                  </div>
                </div>
              </section>

              {/* Enfòmasyon kontak */}
              <section className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-5 border-b border-gray-100 pb-3">
                  <h2 className="font-bold text-gray-900">
                    Enfòmasyon kontak
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Mwayen pou piblik la kontakte HTIME.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Imèl</label>
                    <input
                      type="email"
                      className={inputClass}
                      placeholder="kontak@htime.com"
                      value={settings.email}
                      onChange={(e) =>
                        updateSetting("email", e.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Telefòn</label>
                    <input
                      type="tel"
                      className={inputClass}
                      placeholder="+509 ..."
                      value={settings.phone}
                      onChange={(e) =>
                        updateSetting("phone", e.target.value)
                      }
                    />
                  </div>
                </div>
              </section>

              {/* Lang platfòm nan */}
              <section className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-5 border-b border-gray-100 pb-3">
                  <h2 className="font-bold text-gray-900">
                    Lang platfòm nan
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Chwazi lang prensipal ak lòt lang ki disponib yo.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Lang prensipal
                    </label>

                    <select
                      className={inputClass}
                      value={settings.defaultLanguage}
                      onChange={(e) =>
                        updateSetting("defaultLanguage", e.target.value)
                      }
                    >
                      <option value="Kreyòl">Kreyòl</option>
                      <option value="Franse">Franse</option>
                      <option value="Anglè">Anglè</option>
                    </select>
                  </div>

                  <div>
                    <p className={labelClass}>Lang ki disponib</p>

                    <div className="space-y-3 rounded-lg border border-gray-200 p-4">
                      {["Kreyòl", "Franse", "Anglè"].map((language) => (
                        <label
                          key={language}
                          className="flex cursor-pointer items-center gap-3 text-sm text-gray-700"
                        >
                          <input
                            type="checkbox"
                            checked={settings.languages.includes(language)}
                            onChange={() => toggleLanguage(language)}
                            className="h-4 w-4 accent-red-600"
                          />
                          {language}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Rezo sosyal */}
              <section className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-5 border-b border-gray-100 pb-3">
                  <h2 className="font-bold text-gray-900">
                    Rezo sosyal
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Ajoute lyen ofisyèl rezo sosyal HTIME yo.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {socialNetworks.map(({ field, label }) => (
                    <div key={field}>
                      <label className={labelClass}>{label}</label>
                      <input
                        type="url"
                        className={inputClass}
                        placeholder="https://..."
                        value={settings[field]}
                        onChange={(e) =>
                          updateSetting(field, e.target.value)
                        }
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Piblikasyon */}
              <section className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-5 border-b border-gray-100 pb-3">
                  <h2 className="font-bold text-gray-900">
                    Piblikasyon
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Kontwole fason atik jounalis yo pibliye.
                  </p>
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={settings.approval}
                    onChange={(e) =>
                      updateSetting("approval", e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
                  />

                  <span>
                    Atik jounalis yo dwe jwenn apwobasyon anvan piblikasyon.
                  </span>
                </label>
              </section>

              {/* Enfòmasyon sou anrejistreman */}
              <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                <span className="mt-0.5 text-gray-500">
                  <ActionIcon type="info" />
                </span>
                <p>
                  Paramèt sa yo ap rete nan eta paj la pandan sesyon sa a.
                  Pou yo rete anrejistre apre ou kite paj la oswa rechaje sit
                  la, fòk gen yon koneksyon ak bazdone oswa yon lòt sistèm
                  depo.
                </p>
              </div>
            </div>

            {/* Bouton anba a rete fiks */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white px-5 py-4">
              <div>
                {saved && (
                  <p className="flex items-center gap-2 text-sm font-semibold text-green-700">
                    <ActionIcon type="check" />
                    Paramèt yo valide pou sesyon sa a.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={saving || loadingSocials}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ActionIcon type="save" />
                Anrejistre paramèt yo
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
