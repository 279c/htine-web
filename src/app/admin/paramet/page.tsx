"use client";

import { useState } from "react";

export default function ParametPage() {
  const [settings, setSettings] = useState({
    platformName: "HTIME",
    slogan: "Konekte Ak Ayiti",
    email: "",
    phone: "",
    defaultLanguage: "Kreyòl",
    languages: ["Kreyòl", "Franse", "Anglè"],
    facebook: "",
    instagram: "",
    youtube: "",
    approval: true,
  });

  const [saved, setSaved] = useState(false);

  function updateSetting(field: string, value: string | boolean) {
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

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-red-600";

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-red-600">
            ADMINISTRATION HTIME
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Paramèt platfòm nan
          </h1>
          <p className="mt-2 text-gray-600">
            Jere enfòmasyon jeneral ak preferans HTIME.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Enfòmasyon jeneral
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block font-semibold text-gray-800">
                  Non platfòm nan
                </label>
                <input
                  className={inputClass}
                  value={settings.platformName}
                  onChange={(e) =>
                    updateSetting("platformName", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-800">
                  Slogan
                </label>
                <input
                  className={inputClass}
                  value={settings.slogan}
                  onChange={(e) => updateSetting("slogan", e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Enfòmasyon kontak
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block font-semibold text-gray-800">
                  Imèl
                </label>
                <input
                  type="email"
                  className={inputClass}
                  placeholder="kontak@htime.com"
                  value={settings.email}
                  onChange={(e) => updateSetting("email", e.target.value)}
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-800">
                  Telefòn
                </label>
                <input
                  className={inputClass}
                  placeholder="+509 ..."
                  value={settings.phone}
                  onChange={(e) => updateSetting("phone", e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Lang platfòm nan
            </h2>

            <label className="mb-2 block font-semibold text-gray-800">
              Lang prensipal
            </label>
            <select
              className={inputClass}
              value={settings.defaultLanguage}
              onChange={(e) =>
                updateSetting("defaultLanguage", e.target.value)
              }
            >
              <option>Kreyòl</option>
              <option>Franse</option>
              <option>Anglè</option>
            </select>

            <p className="mb-3 mt-5 font-semibold text-gray-800">
              Lang ki disponib
            </p>

            <div className="space-y-3">
              {["Kreyòl", "Franse", "Anglè"].map((language) => (
                <label
                  key={language}
                  className="flex items-center gap-3 text-gray-800"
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
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Rezo sosyal
            </h2>

            <div className="space-y-4">
              {[
                 ["tiktok", "tiktok"],
                ["facebook", "Facebook"],
                ["instagram", "Instagram"],
                ["youtube", "YouTube"],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="mb-2 block font-semibold text-gray-800">
                    {label}
                  </label>
                  <input
                    className={inputClass}
                    placeholder="https://..."
                    value={settings[field as keyof typeof settings] as string}
                    onChange={(e) => updateSetting(field, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Piblikasyon
            </h2>

            <label className="flex items-center gap-3 text-gray-800">
              <input
                type="checkbox"
                checked={settings.approval}
                onChange={(e) => updateSetting("approval", e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
              Atik jounalis yo dwe jwenn apwobasyon anvan piblikasyon.
            </label>
          </section>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="rounded-lg bg-red-600 px-6 py-3 font-bold text-white transition hover:bg-red-700"
            >
              Anrejistre paramèt yo
            </button>

            {saved && (
              <p className="font-semibold text-green-700">
                Paramèt yo valide pou sesyon sa a.
              </p>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}