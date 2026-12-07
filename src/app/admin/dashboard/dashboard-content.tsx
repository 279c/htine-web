"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type IconName =
  | "newspaper" | "mic" | "video" | "tv" | "film"
  | "palette" | "football" | "graduation" | "palm"
  | "mail" | "users" | "settings" | "home"
  | "logout" | "arrow" | "search" | "bell" | "plus"
  | "eye";

function Icon({ name, size = 21 }: { name: IconName; size?: number }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...common}>
      {name === "newspaper" && <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 8h5v5H7zM15 8h3M15 12h3M7 16h11" />
      </>}
      {name === "mic" && <>
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8" />
      </>}
      {name === "video" && <>
        <rect x="3" y="5" width="13" height="14" rx="2" />
        <path d="m16 10 5-3v10l-5-3z" />
      </>}
      {name === "tv" && <>
        <rect x="3" y="6" width="18" height="13" rx="2" />
        <path d="m8 2 4 4 4-4M8 22h8" />
      </>}
      {name === "film" && <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" />
      </>}
      {name === "palette" && <>
        <path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h.8A4.8 4.8 0 0 0 22 10c0-3.9-4.5-7-10-7Z" />
        <circle cx="7.5" cy="10" r="1" />
        <circle cx="11" cy="7" r="1" />
        <circle cx="15.5" cy="8" r="1" />
      </>}
      {name === "football" && <>
        <circle cx="12" cy="12" r="9" />
        <path d="m12 7 3 2v4l-3 2-3-2V9zM12 7l1-4M15 9l5-2M15 13l4 5M9 13l-4 5M9 9 4 7M12 15l-1 6" />
      </>}
      {name === "graduation" && <>
        <path d="m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6" />
      </>}
      {name === "palm" && <>
        <path d="M12 11v10M9 21h6M12 11C8 5 4 7 3 9c4-1 6 1 9 2ZM12 11c1-7 6-7 8-6-3 2-4 4-8 6ZM12 11c-5-3-8-1-9 2 4-1 6 0 9-2ZM12 11c5-3 8-1 9 2-4-1-6 0-9-2Z" />
      </>}
      {name === "mail" && <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>}
      {name === "users" && <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1" />
      </>}
      {name === "settings" && <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" />
      </>}
      {name === "home" && <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z" />}
      {name === "logout" && <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>}
      {name === "arrow" && <path d="M7 17 17 7M7 7h10v10" />}
      {name === "search" && <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>}
      {name === "bell" && <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>}
      {name === "plus" && <path d="M12 5v14M5 12h14" />}
      {name === "eye" && <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>}
    </svg>
  );
}

const menuGroups: {
  title: string;
  items: { name: string; icon: IconName; href: string }[];
}[] = [
  {
    title: "Kontni",
    items: [
      { name: "Atik ak Nouvèl", icon: "newspaper", href: "/admin/atik" },
      { name: "Entèvyou", icon: "mic", href: "/admin/entervyou" },
      { name: "Videyo", icon: "video", href: "/admin/videyo" },
      { name: "Emisyon", icon: "tv", href: "/admin/emisyon" },
      { name: "Dokimantè", icon: "film", href: "/admin/dokimante" },
    ],
  },
  {
    title: "Kategori",
    items: [
      { name: "Kilti", icon: "palette", href: "/admin/kilti" },
      { name: "Espò", icon: "football", href: "/admin/espo" },
      { name: "Edikasyon", icon: "graduation", href: "/admin/edikasyon" },
      { name: "Touris", icon: "palm", href: "/admin/touris" },
    ],
  },
  {
    title: "Administrasyon",
    items: [
      { name: "Mesaj", icon: "mail", href: "/admin/mesaj" },
      { name: "Itilizatè", icon: "users", href: "/admin/itilizate" },
      { name: "Paramèt", icon: "settings", href: "/admin/paramet" },
    ],
  },
];

const statistics: { label: string; icon: IconName }[] = [
  { label: "Atik ak Nouvèl", icon: "newspaper" },
  { label: "Videyo", icon: "video" },
  { label: "Mesaj", icon: "mail" },
  { label: "Itilizatè", icon: "users" },
];

const quickActions: {
  label: string;
  icon: IconName;
  href: string;
}[] = [
  { label: "Ajoute Atik", icon: "newspaper", href: "/admin/atik" },
  { label: "Ajoute Videyo", icon: "video", href: "/admin/videyo" },
  { label: "Nouvo Emisyon", icon: "tv", href: "/admin/emisyon" },
  { label: "Jesyon Itilizatè", icon: "users", href: "/admin/itilizate" },
];

export default function DashboardContent() {
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      window.location.href = "/admin";
    } catch {
      alert("Nou pa kapab dekonekte kounye a. Eseye ankò.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f8] text-gray-950">
      <div className="min-h-screen lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">

        {/* SIDEBAR */}
        <aside className="z-40 flex flex-col border-r border-gray-200 bg-white lg:sticky lg:top-0 lg:h-screen">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
            <Link href="/admin/dashboard" onClick={() => setMenuOpen(false)}>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-700 text-2xl font-black text-white">
                  H
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-gray-950">
                    HTIME
                  </h1>
                  <p className="text-[9px] font-extrabold tracking-widest text-gray-600">
                    KONEKTE AK AYITI
                  </p>
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg border border-gray-200 p-2 text-red-700 hover:bg-red-50 lg:hidden"
              aria-label="Ouvri oswa fèmen meni"
              aria-expanded={menuOpen}
            >
              <span className="text-xl">{menuOpen ? "✕" : "☰"}</span>
            </button>
          </div>

          <nav className={`${menuOpen ? "block" : "hidden"} flex-1 space-y-5 overflow-y-auto px-3 py-5 lg:block`}>
            <Link
              href="/admin/dashboard"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl bg-red-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-800"
            >
              <Icon name="home" />
              Dashboard
            </Link>

            {menuGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 px-3 text-[11px] font-extrabold uppercase tracking-widest text-red-700">
                  {group.title}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-red-50 hover:text-red-700"
                    >
                      <span className="text-red-700">
                        <Icon name={item.icon} />
                      </span>
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className={`${menuOpen ? "block" : "hidden"} border-t border-gray-200 bg-white p-4 lg:block`}>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loading}
              className="flex w-full items-center gap-3 rounded-xl border border-red-200 px-4 py-3 text-sm font-extrabold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
            >
              <Icon name="logout" />
              {loading ? "TANN..." : "Dekonekte"}
            </button>
          </div>
        </aside>

        {/* KONTNI PRINCIPAL */}
        <section className="min-w-0">

          {/* HEADER */}
          <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-3 shadow-sm lg:px-8">
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-gray-500">
                Espas administrasyon
              </p>
              <h2 className="text-lg font-black text-gray-950">
                Dashboard HTIME
              </h2>
            </div>

            <div className="flex flex-1 items-center gap-3 sm:max-w-md">
              <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5">
                <span className="text-gray-500">
                  <Icon name="search" size={19} />
                </span>
                <input
                  type="search"
                  placeholder="Rechèch..."
                  aria-label="Rechèch"
                  className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full text-red-700 hover:bg-red-50">
                <Icon name="bell" size={22} />
              </div>

              <div className="flex items-center gap-2 border-l border-gray-200 pl-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-700 text-sm font-black text-white">
                  A
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-extrabold text-gray-950">Admin</p>
                  <p className="text-[11px] font-semibold text-gray-500">Administratè</p>
                </div>
              </div>

              <Link
                href="/"
                title="Gade sit la"
                className="hidden rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 md:inline-flex md:items-center md:gap-2"
              >
                Gade sit la
                <Icon name="arrow" size={15} />
              </Link>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 px-5 py-7 lg:px-8 lg:py-8">

            {/* BYENVENI */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-4">
                <span className="text-4xl" aria-hidden="true">👋</span>
                <div>
                  <h3 className="text-2xl font-black tracking-tight text-gray-950 sm:text-3xl">
                    Byenvini sou Dashboard la!
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-gray-600">
                    Jere kontni HTIME ou fasilman.
                  </p>
                </div>
              </div>
            </section>

            {/* ESTATISTIK */}
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-black text-gray-950">
                  Rezime aktivite
                </h3>
                <p className="mt-1 text-sm font-semibold text-gray-500">
                  Yon apèsi sou aktivite platfòm nan
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-red-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
                        <Icon name={item.icon} size={24} />
                      </div>
                      <span className="text-2xl font-black text-red-700">—</span>
                    </div>
                    <p className="mt-4 text-sm font-extrabold text-gray-800">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* JESYON KONTNI AK DENYE ATIK */}
            <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">

              <div>
                <div className="mb-4">
                  <h3 className="text-lg font-black text-gray-950">
                    Jesyon Kontni
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-gray-500">
                    Aksè rapid pou jere platfòm nan
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
                  {quickActions.map((action) => (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="group flex min-h-[125px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:border-red-300 hover:shadow-md"
                    >
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700 transition group-hover:bg-red-700 group-hover:text-white">
                        <Icon name={action.icon} size={25} />
                      </div>
                      <span className="text-xs font-extrabold text-gray-800">
                        {action.label}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-black text-gray-950">
                      Dènye Atik yo
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-gray-500">
                      Kontni ki sou platfòm nan
                    </p>
                  </div>

                  <Link
                    href="/admin/atik"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-red-700 hover:text-red-900"
                  >
                    Wè tout
                    <Icon name="arrow" size={14} />
                  </Link>
                </div>

                <div className="flex min-h-[125px] items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                    <Icon name="newspaper" size={30} />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-gray-900">
                      Atik ou yo ap parèt isit la
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-5 text-gray-500">
                      Ou kapab ale nan seksyon Atik ak Nouvèl pou jere piblikasyon yo.
                    </p>
                    <Link
                      href="/admin/atik"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-red-700 hover:underline"
                    >
                      Ale nan atik yo
                      <Icon name="arrow" size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-gray-200 py-6 text-center">
              <p className="text-xs font-bold text-gray-500">
                HTIME © 2026 — Konekte Ak Ayiti
              </p>
              <p className="mt-1 text-xs font-semibold text-red-700">
                Fòme, Enfòme epi Enspire
              </p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}