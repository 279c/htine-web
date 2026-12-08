
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type IconName =
  | "newspaper" | "mic" | "video" | "tv" | "film"
  | "palette" | "football" | "graduation" | "palm"
  | "mail" | "users" | "settings" | "home"
  | "logout" | "arrow" | "search" | "bell" | "plus"
  | "eye";

type Article = {
  id: string;
  title: string;
  category: string | null;
  status: string | null;
  created_at: string;
  image_url: string | null;
};

type DashboardCounts = {
  articles: number;
  videos: number;
  messages: number;
  users: number;
};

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

const statistics: {
  label: string;
  icon: IconName;
  key: keyof DashboardCounts;
}[] = [
  { label: "Atik ak Nouvèl", icon: "newspaper", key: "articles" },
  { label: "Videyo", icon: "video", key: "videos" },
  { label: "Mesaj", icon: "mail", key: "messages" },
  { label: "Itilizatè", icon: "users", key: "users" },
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

const initialCounts: DashboardCounts = {
  articles: 0,
  videos: 0,
  messages: 0,
  users: 0,
};

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Dat pa disponib";
  }

  return new Intl.DateTimeFormat("ht-HT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

export default function DashboardContent() {
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [counts, setCounts] = useState<DashboardCounts>(initialCounts);
  const [countsLoading, setCountsLoading] = useState(true);
  const [latestArticles, setLatestArticles] = useState<Article[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [unreadMessages, setUnreadMessages] = useState(0);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [adminName, setAdminName] = useState("Admin");
  const [adminRole, setAdminRole] = useState("Administratè");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const supabase = createClient();

      try {
        const [
          articlesResult,
          videosResult,
          messagesResult,
          usersResult,
          latestResult,
          userResult,
        ] = await Promise.all([
          supabase.from("articles").select("*", { count: "exact", head: true }),
          supabase.from("videos").select("*", { count: "exact", head: true }),
          supabase.from("messages").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase
            .from("articles")
            .select("id, title, category, status, created_at, image_url")
            .order("created_at", { ascending: false })
            .limit(4),
          supabase.auth.getUser(),
        ]);

        if (!active) return;

        setCounts({
          articles: articlesResult.count ?? 0,
          videos: videosResult.count ?? 0,
          messages: messagesResult.count ?? 0,
          users: usersResult.count ?? 0,
        });

        if (articlesResult.error) console.error("Erè estatistik atik yo:", articlesResult.error);
        if (videosResult.error) console.error("Erè estatistik videyo yo:", videosResult.error);
        if (messagesResult.error) console.error("Erè estatistik mesaj yo:", messagesResult.error);
        if (usersResult.error) console.error("Erè estatistik itilizatè yo:", usersResult.error);
        if (latestResult.error) console.error("Erè lè n ap chaje dènye atik yo:", latestResult.error);

        setLatestArticles((latestResult.data ?? []) as Article[]);

        if (userResult.error) {
          console.error("Erè lè n ap verifye sesyon an:", userResult.error);
        }

        const user = userResult.data.user;

        if (user) {
          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role, avatar_url")
            .eq("id", user.id)
            .maybeSingle();

          if (profileError) {
            console.error(
              "Erè lè n ap chèche wòl administratè a:",
              JSON.stringify(profileError, null, 2)
            );
          }

          if (!active) return;

          const metadata = user.user_metadata || {};

          const roleLabels: Record<string, string> = {
            super_admin: "Super Admin",
            admin: "Administratè",
            editor: "Editè",
            journalist: "Jounalis",
          };

          const role = profile?.role || "admin";

          setAdminRole(roleLabels[role] || role);
          setAdminName(
            metadata.full_name ||
              metadata.name ||
              user.email?.split("@")[0] ||
              "Admin"
          );
          setAvatarUrl(profile?.avatar_url || null);
        }
      } catch (error) {
        console.error("Erè lè Dashboard la ap chaje:", error);
      } finally {
        if (active) {
          setCountsLoading(false);
          setArticlesLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadUnreadMessages() {
      const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("status", "Nouvo");

      if (!active) return;

      if (error) {
        console.error(
          "Erè lè n ap konte nouvo mesaj yo:",
          JSON.stringify(error, null, 2)
        );
        return;
      }

      setUnreadMessages(count ?? 0);
    }

    loadUnreadMessages();

    const channel = supabase
      .channel("dashboard-unread-messages")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
        },
        () => loadUnreadMessages()
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") loadUnreadMessages();
      });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredArticles = latestArticles.filter((article) => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return true;

    return (
      article.title.toLowerCase().includes(query) ||
      (article.category || "").toLowerCase().includes(query) ||
      (article.status || "").toLowerCase().includes(query)
    );
  });

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Tanpri chwazi yon fichye imaj.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Foto a pa dwe depase 5 MB.");
      return;
    }

    setUploadingPhoto(true);

    try {
      const supabase = createClient();
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Ou dwe konekte pou mete foto pwofil ou.");
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `profile-photos/${userData.user.id}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("htine-media")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw new Error(`UPLOAD STORAGE: ${uploadError.message}`);

      const { data: publicUrlData } = supabase.storage
        .from("htine-media")
        .getPublicUrl(filePath);

      const newAvatarUrl = publicUrlData.publicUrl;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: newAvatarUrl })
        .eq("id", userData.user.id);

      if (updateError) throw new Error(`UPDATE PROFILES: ${updateError.message}`);

      setAvatarUrl(newAvatarUrl);
      alert("Foto pwofil ou anrejistre avèk siksè.");
    } catch (error) {
      console.error("Profile photo upload error:", error);
      alert(
        error instanceof Error
          ? `Nou pa kapab mete foto a: ${error.message}`
          : "Nou pa kapab mete foto a. Eseye ankò."
      );
    } finally {
      setUploadingPhoto(false);
    }
  }


  async function handleRemovePhoto() {
    if (!avatarUrl || deletingPhoto || uploadingPhoto) return;

    const confirmed = window.confirm(
      "Èske ou sèten ou vle retire foto pwofil ou a?"
    );

    if (!confirmed) return;

    setDeletingPhoto(true);

    try {
      const supabase = createClient();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Ou dwe konekte pou retire foto pwofil ou a.");
      }

      const user = userData.user;

      const marker = "/storage/v1/object/public/htine-media/";
      const pathname = new URL(avatarUrl).pathname;
      const markerIndex = pathname.indexOf(marker);

      const filePath =
        markerIndex >= 0
          ? decodeURIComponent(pathname.slice(markerIndex + marker.length))
          : null;

      const { data: updatedProfile, error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: null })
        .eq("id", user.id)
        .select("id")
        .maybeSingle();

      if (updateError) {
        throw new Error(`UPDATE PROFILES: ${updateError.message}`);
      }

      if (!updatedProfile) {
        throw new Error("Supabase pa konfime retire foto a.");
      }

      setAvatarUrl(null);

      if (filePath) {
        const { error: removeError } = await supabase.storage
          .from("htine-media")
          .remove([filePath]);

        if (removeError) {
          console.error("Storage photo cleanup error:", removeError.message);
          alert(
            "Foto a retire nan pwofil la, men fichye a pa t kapab efase nan depo a. Kontakte administratè a."
          );
          return;
        }
      }

      alert("Foto pwofil ou a retire avèk siksè.");
    } catch (error) {
      console.error("Erè pandan retire foto pwofil la:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Yon erè rive pandan n ap retire foto a."
      );
    } finally {
      setDeletingPhoto(false);
    }
  }
  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      window.location.href = "/admin";
    } catch (error) {
      console.error("Erè lè n ap dekonekte:", error);
      alert("Nou pa kapab dekonekte kounye a. Eseye ankò.");
      setLoading(false);
    }
  }

  return (
    <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-[#f7f7f8] text-gray-950 lg:flex-row">
      {/* SIDEBAR */}
      <aside className="z-40 flex max-h-dvh min-h-0 shrink-0 flex-col border-b border-gray-200 bg-white lg:h-full lg:w-[240px] lg:border-b-0 lg:border-r">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gray-100 px-3 py-4 sm:px-5">
          <Link
            href="/admin/dashboard"
            onClick={() => setMenuOpen(false)}
            className="shrink-0"
          >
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

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-lg bg-red-700 px-2.5 py-2.5 text-xs font-extrabold text-white transition hover:bg-red-800 disabled:cursor-wait disabled:opacity-60 sm:px-3 lg:hidden"
            >
              <Icon name="logout" size={17} />
              <span>{loading ? "TANN..." : "Dekonekte"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg border border-gray-200 p-2 text-red-700 hover:bg-red-50 lg:hidden"
              aria-label="Ouvri oswa fèmen meni"
              aria-expanded={menuOpen}
            >
              <span className="text-xl">{menuOpen ? "×" : "☰"}</span>
            </button>
          </div>
        </div>

        <nav
          className={`${
            menuOpen ? "flex" : "hidden"
          } min-h-0 flex-1 flex-col space-y-5 overflow-y-auto overscroll-contain px-3 py-5 [webkit-overflow-scrolling:touch] lg:flex`}
          style={{
            maxHeight: menuOpen ? "calc(100dvh - 76px)" : undefined,
          }}
        >
          <Link
            href="/admin/dashboard"
            onClick={() => setMenuOpen(false)}
            className="flex shrink-0 items-center gap-3 rounded-xl bg-red-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-800"
          >
            <Icon name="home" />
            Dashboard
          </Link>

          {menuGroups.map((group) => (
            <div key={group.title} className="shrink-0">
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
                    <span className="shrink-0 text-red-700">
                      <Icon name={item.icon} />
                    </span>
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="hidden shrink-0 border-t border-gray-200 bg-white p-4 lg:block">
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
      <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-30 flex min-h-[76px] shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-3 shadow-sm sm:gap-4 sm:px-5 lg:px-8">
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-gray-500">
              Espas administrasyon
            </p>
            <h2 className="text-lg font-black text-gray-950">
              Dashboard HTIME
            </h2>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-3 sm:max-w-md">
            <div className="flex w-full min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2.5 sm:px-4">
              <span className="shrink-0 text-gray-500">
                <Icon name="search" size={19} />
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Chèche nan dènye atik yo..."
                aria-label="Chèche nan dènye atik yo"
                className="w-full min-w-0 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="shrink-0 text-xs font-bold text-red-700 hover:text-red-900"
                  aria-label="Efase rechèch la"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/admin/mesaj"
              title={`${unreadMessages} nouvo mesaj ki poko li`}
              aria-label={`${unreadMessages} nouvo mesaj ki poko li`}
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-red-700 transition hover:bg-red-50 sm:h-10 sm:w-10"
            >
              <Icon name="bell" size={22} />
              {unreadMessages > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[21px] min-w-[21px] items-center justify-center rounded-full border-2 border-white bg-red-700 px-1 text-[10px] font-black leading-none text-white">
                  {unreadMessages > 99 ? "99+" : unreadMessages}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2 border-l border-gray-200 pl-2 sm:pl-3">
              {/* FOTO PWOFIL */}
<button
  type="button"
  disabled={uploadingPhoto || deletingPhoto}
  onClick={() => {
    if (uploadingPhoto || deletingPhoto) return;

    if (avatarUrl) {
      const wantsChange = window.confirm(
        "Èske ou vle chanje foto pwofil la?\n\nOK = Chanje foto\nAnile = Retire foto"
      );

      if (wantsChange) {
        document.getElementById("htime-profile-photo")?.click();
      } else {
        void handleRemovePhoto();
      }

      return;
    }

    document.getElementById("htime-profile-photo")?.click();
  }}
  title={avatarUrl ? "Chanje oswa retire foto pwofil" : "Mete foto pwofil"}
  aria-label={avatarUrl ? "Chanje oswa retire foto pwofil" : "Mete foto pwofil"}
  className="group relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-red-200 bg-red-700 text-sm font-black text-white transition hover:border-red-500 sm:h-10 sm:w-10 disabled:cursor-wait disabled:opacity-60"
>
  {avatarUrl ? (
    <img
      src={avatarUrl}
      alt="Foto pwofil administratè"
      className="h-full w-full object-cover"
    />
  ) : (
    <span>
      {(adminName.trim().charAt(0) || "A").toUpperCase()}
    </span>
  )}

  <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
    {uploadingPhoto || deletingPhoto ? (
      <span className="text-[9px] font-bold">...</span>
    ) : (
      <Icon name="plus" size={19} />
    )}
  </span>
</button>

<input
  id="htime-profile-photo"
  type="file"
  accept="image/*"
  disabled={uploadingPhoto || deletingPhoto}
  className="sr-only"
  onChange={handlePhotoChange}
/>
<div className="hidden sm:block">
                <p className="text-sm font-extrabold text-gray-950">
                  {adminName}
                </p>
                <p className="text-[11px] font-semibold text-gray-500">
                  {adminRole}
                </p>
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

        {/* TOUT KONTNI DASHBOARD LA DEFILE ANSANM */}
        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="mx-auto max-w-7xl space-y-7 px-4 py-5 sm:px-5 sm:py-7 lg:px-8 lg:py-8">
            {/* BYENVENI */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                  <Icon name="home" size={25} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-black tracking-tight text-gray-950 sm:text-2xl lg:text-3xl">
                    Byenvini sou Dashboard la!
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-gray-600">
                    Jere kontni HTIME ou fasilman.
                  </p>
                </div>
              </div>
            </section>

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
                      <span className="text-2xl font-black text-red-700">
                        {countsLoading ? "..." : counts[item.key]}
                      </span>
                    </div>
                    <p className="mt-4 text-sm font-extrabold text-gray-800">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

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

                <div className="space-y-3">
                  {articlesLoading ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
                      <p className="text-sm font-semibold text-gray-500">
                        N ap chaje dènye atik yo...
                      </p>
                    </div>
                  ) : filteredArticles.length > 0 ? (
                    filteredArticles.map((article) => (
                      <div
                        key={article.id}
                        className="flex gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm"
                      >
                        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-red-50">
                          {article.image_url ? (
                            <img
                              src={article.image_url}
                              alt={article.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-red-700">
                              <Icon name="newspaper" size={28} />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-extrabold text-gray-900">
                            {article.title}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-gray-500">
                            {article.category || "AYITI"} ·{" "}
                            {formatDate(article.created_at)}
                          </p>
                          <span
                            className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                              article.status === "published"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {article.status === "published"
                              ? "Pibliye"
                              : "Bouyon"}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex min-h-[125px] items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                        <Icon name="newspaper" size={30} />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-gray-900">
                          {searchQuery
                            ? "Pa gen atik ki koresponn ak rechèch la."
                            : "Atik ou yo ap parèt isit la"}
                        </p>
                        <p className="mt-1 text-xs font-semibold leading-5 text-gray-500">
                          {searchQuery
                            ? "Eseye yon lòt mo pou chèche."
                            : "Ou kapab ale nan seksyon Atik ak Nouvèl pou jere piblikasyon yo."}
                        </p>
                        {!searchQuery && (
                          <Link
                            href="/admin/atik"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-red-700 hover:underline"
                          >
                            Ale nan atik yo
                            <Icon name="arrow" size={13} />
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <footer className="border-t border-gray-200 py-6 text-center">
              <p className="text-xs font-bold text-gray-500">
                HTIME © 2026 — Konekte Ak Ayiti
              </p>
              <p className="mt-1 text-xs font-semibold text-red-700">
                Fòme, Enfòme epi Enspire
              </p>
            </footer>
          </div>
        </div>
      </section>
    </main>
  );
}
