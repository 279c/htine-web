"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const sections = [
  {
    name: "Atik ak Nouvèl",
    icon: "📰",
    description: "Ekri, modifye ak pibliye nouvèl.",
    href: "/admin/atik",
  },
  {
    name: "Entèvyou",
    icon: "🎙️",
    description: "Jere entèvyou HTIME yo.",
    href: "/admin/entervyou",
  },
  {
    name: "Videyo",
    icon: "🎬",
    description: "Jere videyo ak repòtaj.",
    href: "/admin/videyo",
  },
  {
    name: "Emisyon",
    icon: "📺",
    description: "Jere pwogram ak emisyon.",
    href: "/admin/emisyon",
  },
  {
    name: "Dokimantè",
    icon: "🎥",
    description: "Jere dokimantè yo.",
    href: "/admin/dokimante",
  },
  {
    name: "Kilti",
    icon: "🎭",
    description: "Kontni sou kilti ak tradisyon.",
    href: "/admin/kilti",
  },
  {
    name: "Espò",
    icon: "⚽",
    description: "Jere nouvèl espòtif.",
    href: "/admin/espo",
  },
  {
    name: "Edikasyon",
    icon: "🎓",
    description: "Jere fòmasyon ak edikasyon.",
    href: "/admin/edikasyon",
  },
  {
    name: "Touris",
    icon: "🌴",
    description: "Jere destinasyon touristik.",
    href: "/admin/touris",
  },
  {
    name: "Mesaj",
    icon: "✉️",
    description: "Konsilte mesaj vizitè yo.",
    href: "/admin/mesaj",
  },
  {
    name: "Itilizatè",
    icon: "👥",
    description: "Jere manm ekip HTIME lan.",
    href: "/admin/itilizate",
  },
  {
    name: "Paramèt",
    icon: "⚙️",
    description: "Paramèt platfòm nan.",
    href: "/admin/paramet",
  },
];

export default function DashboardContent() {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      window.location.href = "/admin";
    } catch {
      alert("Nou pa kapab dekonekte kounye a. Eseye ankò.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black text-red-700">
              HTIME<span className="text-gray-900">.</span>
            </h1>
            <p className="text-xs tracking-widest text-gray-500">
              ESPAS ADMINISTRASYON
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm font-semibold text-gray-600 hover:text-red-700"
            >
              ← Retounen sou sit la
            </Link>

            <button
              onClick={handleLogout}
              disabled={loading}
              className="rounded-lg bg-red-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-800 disabled:opacity-60"
            >
              {loading ? "TANN..." : "DEKONEKTE"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold text-red-700">
            BYENVENI NAN ADMINISTRASYON AN
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Dashboard HTIME
          </h2>

          <p className="mt-2 text-gray-600">
            Jere kontni, ekip ak aktivite platfòm HTIME lan.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Atik ak nouvèl", value: "—", icon: "📰" },
            { label: "Videyo", value: "—", icon: "🎬" },
            { label: "Mesaj", value: "—", icon: "✉️" },
            { label: "Itilizatè", value: "—", icon: "👥" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{item.icon}</span>
                <span className="text-2xl font-bold text-gray-900">
                  {item.value}
                </span>
              </div>

              <p className="mt-3 text-sm text-gray-600">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900">
            Zouti administrasyon yo
          </h3>

          <span className="text-xs text-gray-500">12 seksyon</span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <Link
              key={section.name}
              href={section.href}
              className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-red-300 hover:shadow-md"
            >
              <span className="text-3xl">{section.icon}</span>

              <h4 className="mt-4 text-lg font-bold text-gray-900 group-hover:text-red-700">
                {section.name}
              </h4>

              <p className="mt-2 text-sm text-gray-600">
                {section.description}
              </p>

              <p className="mt-5 text-xs font-bold text-red-700">
                ALE NAN SEKSYON AN →
              </p>
            </Link>
          ))}
        </div>

        <footer className="mt-12 pb-6 text-center text-xs text-gray-400">
          HTIME ©️ 2026 — Fòme, Enfòme epi Enspire
        </footer>
      </div>
    </main>
  );
}