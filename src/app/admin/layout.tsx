"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type IconName =
  | "home" | "newspaper" | "mic" | "video" | "tv" | "film"
  | "palette" | "football" | "graduation" | "palm"
  | "mail" | "users" | "settings" | "logout"
  | "search" | "bell" | "external" | "menu" | "close";

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "home":
      return <svg {...common}><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></svg>;
    case "newspaper":
      return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 8h4v4H7zM14 8h3M14 12h3M7 16h10" /></svg>;
    case "mic":
      return <svg {...common}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" /></svg>;
    case "video":
      return <svg {...common}><rect x="3" y="5" width="13" height="14" rx="2" /><path d="m16 10 5-3v10l-5-3z" /></svg>;
    case "tv":
      return <svg {...common}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="m8 3 4 3 4-3M9 22h6" /></svg>;
    case "film":
      return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" /></svg>;
    case "palette":
      return <svg {...common}><path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1.1A3.5 3.5 0 0 0 21 11.2 8.5 8.5 0 0 0 12 3Z" /><path d="M7.5 10h.01M10 7h.01M15 7.5h.01M17 11h.01" /></svg>;
    case "football":
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="m12 7 3 2-1 4h-4l-1-4zM12 7V3M8 9l-4-2M9 13l-2 5M14 13l4 5M15 9l5-2" /></svg>;
    case "graduation":
      return <svg {...common}><path d="m2 9 10-5 10 5-10 5zM6 11v5c4 3 8 3 12 0v-5M22 9v6" /></svg>;
    case "palm":
      return <svg {...common}><path d="M12 22V10M12 12C8 8 4 9 3 5c4-1 7 1 9 5M12 10c1-5 4-7 8-6 0 4-3 6-8 6M12 10c-1-4-1-7 2-9 3 3 2 6-2 9M8 22h8" /></svg>;
    case "mail":
      return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
    case "users":
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></svg>;
    case "settings":
      return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" /></svg>;
    case "logout":
      return <svg {...common}><path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
    case "bell":
      return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
    case "external":
      return <svg {...common}><path d="M14 3h7v7M21 3l-9 9" /><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" /></svg>;
    case "menu":
      return <svg {...common}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
    case "close":
      return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
  }
}

const menuGroups: {
  title: string;
  items: { name: string; icon: IconName; href: string }[];
}[] = [
  {
    title: "KONTNI",
    items: [
      { name: "Atik ak Nouvèl", icon: "newspaper", href: "/admin/atik" },
      { name: "Entèvyou", icon: "mic", href: "/admin/entervyou" },
      { name: "Videyo", icon: "video", href: "/admin/videyo" },
      { name: "Emisyon", icon: "tv", href: "/admin/emisyon" },
      { name: "Dokimantè", icon: "film", href: "/admin/dokimante" },
    ],
  },
  {
    title: "KATEGORI",
    items: [
      { name: "Kilti", icon: "palette", href: "/admin/kilti" },
      { name: "Espò", icon: "football", href: "/admin/espo" },
      { name: "Edikasyon", icon: "graduation", href: "/admin/edikasyon" },
      { name: "Touris", icon: "palm", href: "/admin/touris" },
    ],
  },
  {
    title: "ADMINISTRASYON",
    items: [
      { name: "Mesaj", icon: "mail", href: "/admin/mesaj" },
      { name: "Itilizatè", icon: "users", href: "/admin/itilizate" },
      { name: "Paramèt", icon: "settings", href: "/admin/paramet" },
    ],
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("Admin");
  const [profileRole, setProfileRole] = useState("Administratè");

  useEffect(() => {
    let cancelled = false;

    async function loadAdminProfile() {
      try {
        const supabase = createClient();

        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) return;

        const user = authData.user;
        const metadata = user.user_metadata || {};

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role, avatar_url")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          console.error("Erè chajman pwofil:", profileError.message);
        }

        if (cancelled) return;

        const name =
          metadata.full_name ||
          metadata.name ||
          metadata.display_name ||
          user.email?.split("@")[0] ||
          "Admin";

        const roleLabels: Record<string, string> = {
          super_admin: "Super Admin",
          admin: "Administratè",
          editor: "Editè",
          journalist: "Jounalis",
        };

        setProfileName(String(name));
        setProfileRole(
          roleLabels[profile?.role || ""] || "Administratè"
        );

        setProfilePhoto(
          profile?.avatar_url ||
          metadata.avatar_url ||
          metadata.picture ||
          null
        );
      } catch (error) {
        console.error("Erè pandan chajman pwofil:", error);
      }
    }

    loadAdminProfile();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/dashboard")
  ) {
    return <>{children}</>;
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      window.location.href = "/admin";
    } catch {
      alert("Nou pa kapab dekonekte kounye a. Eseye ankò.");
      setLoggingOut(false);
    }
  }

  return (
    <main className="h-screen overflow-hidden bg-[#f7f7f8] text-gray-950">
      <div className="h-full min-h-0 lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="relative z-40 flex max-h-dvh flex-col overflow-hidden border-r border-gray-200 bg-white lg:sticky lg:top-0 lg:h-screen">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
            <Link href="/admin/dashboard" onClick={() => setMenuOpen(false)}>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-700 text-2xl font-black text-white">
                  H
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-gray-950">HTIME</h1>
                  <p className="text-[9px] font-extrabold tracking-widest text-gray-600">KONEKTE AK AYITI</p>
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg border border-gray-200 p-2 text-red-700 lg:hidden"
              aria-label="Ouvri oswa fèmen meni"
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>

          <nav className={`${menuOpen ? "block" : "hidden"} min-h-0 flex-1 max-h-[calc(100dvh-10rem)] space-y-5 overflow-y-auto overscroll-contain px-3 py-5 lg:max-h-none lg:block`}>
            <Link
              href="/admin/dashboard"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-gray-800 transition hover:bg-red-50 hover:text-red-700"
            >
              <Icon name="home" className="h-5 w-5 text-red-700" />
              Dashboard
            </Link>

            {menuGroups.map((group) => (
              <div key={group.title}>
                <p className="mb-2 px-3 text-[11px] font-extrabold tracking-widest text-red-700">
                  {group.title}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active =
                      pathname === item.href ||
                      pathname.startsWith(item.href + "/");

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "bg-red-700 text-white shadow-sm"
                            : "text-gray-800 hover:bg-red-50 hover:text-red-700"
                        }`}
                      >
                        <Icon
                          name={item.icon}
                          className={`h-5 w-5 shrink-0 ${
                            active ? "text-white" : "text-red-700"
                          }`}
                        />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className={`${menuOpen ? "block" : "hidden"} shrink-0 border-t border-gray-200 p-4 lg:block`}>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-3 rounded-xl border border-red-200 px-4 py-3 text-sm font-extrabold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
            >
              <Icon name="logout" />
              {loggingOut ? "TANN..." : "Dekonekte"}
            </button>
          </div>
        </aside>

        <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
          <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 shadow-sm sm:px-6 lg:px-8">
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-gray-500">Espas administrasyon</p>
              <h2 className="text-lg font-black text-gray-950">Jesyon HTIME</h2>
            </div>

            <div className="flex flex-1 items-center gap-3 sm:max-w-md">
              <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5">
                <Icon name="search" className="h-4 w-4 text-red-700" />
                <input
                  type="search"
                  placeholder="Rechèch..."
                  aria-label="Rechèch"
                  className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full text-red-700">
                <Icon name="bell" className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2 border-l border-gray-200 pl-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-red-200 bg-red-700 text-sm font-black text-white">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Foto pwofil"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    profileName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[130px] truncate text-sm font-extrabold text-gray-950">
                    {profileName}
                  </p>
                  <p className="text-[11px] font-semibold text-gray-500">
                    {profileRole}
                  </p>
                </div>
              </div>
              <Link
                href="/"
                className="hidden items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 md:inline-flex"
              >
                Gade sit la
                <Icon name="external" className="h-4 w-4" />
              </Link>
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-7xl min-h-0 flex-1 flex-col overflow-hidden px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>

          <footer className="shrink-0 border-t border-gray-200 px-5 py-4 text-center">
            <p className="text-xs font-bold text-gray-500">HTIME © 2026 — Konekte Ak Ayiti</p>
            <p className="mt-1 text-xs font-semibold text-red-700">Fòme, Enfòme epi Enspire</p>
          </footer>
        </section>
      </div>
    </main>
  );
}

