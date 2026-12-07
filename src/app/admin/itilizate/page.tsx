
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type User = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  created_at?: string;
};

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Administratè",
  editor: "Editè",
  journalist: "Jounalis",
};

function ActionIcon({
  type,
}: {
  type: "add" | "refresh" | "search" | "activate" | "delete" | "close";
}) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "add":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );

    case "refresh":
      return (
        <svg {...common}>
          <path d="M20 7v5h-5" />
          <path d="M4 17v-5h5" />
          <path d="M5.5 9a7 7 0 0 1 11.6-2L20 12" />
          <path d="M18.5 15a7 7 0 0 1-11.6 2L4 12" />
        </svg>
      );

    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );

    case "activate":
      return (
        <svg {...common}>
          <path d="M12 2v10" />
          <path d="M5.6 5.6a9 9 0 1 0 12.8 0" />
        </svg>
      );

    case "delete":
      return (
        <svg {...common}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="m19 6-1 14H6L5 6" />
          <path d="M10 11v5M14 11v5" />
        </svg>
      );

    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );
  }
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "journalist",
    status: "Aktif",
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/users");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Nou pa kapab chaje itilizatè yo."
        );
      }

      setUsers(result.users || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gen yon pwoblèm pandan chajman itilizatè yo."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filteredUsers = users.filter((user) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return (
      user.full_name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query) ||
      roleLabels[user.role]?.toLowerCase().includes(query) ||
      user.status?.toLowerCase().includes(query)
    );
  });

  function resetForm() {
    setForm({
      name: "",
      email: "",
      role: "journalist",
      status: "Aktif",
    });

    setShowForm(false);
  }

  async function saveUser(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Nou pa kapab kreye kont lan."
        );
      }

      alert("Envitasyon an voye avèk siksè!");

      resetForm();
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gen yon pwoblèm pandan kreyasyon kont lan."
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(user: User) {
    if (user.role === "super_admin") {
      setError("Ou pa kapab chanje estati yon kont Super Admin.");
      return;
    }

    const newStatus =
      user.status === "Aktif" ? "Inaktif" : "Aktif";

    if (
      !window.confirm(
        `Èske ou vle mete kont ${user.full_name} sou ${newStatus}?`
      )
    ) {
      return;
    }

    setBusyUserId(user.id);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: user.id,
          status: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Nou pa kapab chanje estati kont lan."
        );
      }

      await loadUsers();
      alert(result.message || "Estati a chanje avèk siksè.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gen yon pwoblèm pandan chanjman estati a."
      );
    } finally {
      setBusyUserId("");
    }
  }

  async function deleteUser(user: User) {
    if (user.role === "super_admin") {
      setError("Ou pa kapab siprime yon kont Super Admin.");
      return;
    }

    if (
      !window.confirm(
        `ATANSYON!\n\nÈske ou sèten ou vle siprime kont ${user.full_name} (${user.email}) nèt?\n\nAksyon sa a pa kapab anile.`
      )
    ) {
      return;
    }

    setBusyUserId(user.id);
    setError("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: user.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Nou pa kapab siprime kont lan."
        );
      }

      await loadUsers();
      alert(result.message || "Kont lan siprime avèk siksè.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gen yon pwoblèm pandan sipresyon kont lan."
      );
    } finally {
      setBusyUserId("");
    }
  }

  function formatDate(date?: string) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function statusStyle(status: string) {
    return status === "Aktif"
      ? "border-green-200 bg-green-50 text-green-700"
      : "border-gray-200 bg-gray-100 text-gray-600";
  }

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-7xl flex-col px-5 py-4">
        {error && (
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Fèmen mesaj erè a"
              className="text-red-700 hover:text-red-900"
            >
              <ActionIcon type="close" />
            </button>
          </div>
        )}

        {showForm ? (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 pb-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Ajoute yon itilizatè
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Kreye yon nouvo kont pou ekip HTIME la.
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
              onSubmit={saveUser}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain py-5 pr-2 pb-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Non konplè *
                  </label>

                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="Non ak siyati"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Adrès imèl *
                  </label>

                  <input
                    required
                    type="email"
                    maxLength={254}
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    placeholder="egzanp@htime.com"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Wòl itilizatè a
                  </label>

                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="journalist">Jounalis</option>
                    <option value="editor">Editè</option>
                    <option value="admin">Administratè</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Estati
                  </label>

                  <select
                    value={form.status}
                    disabled
                    className="w-full rounded-lg border border-gray-300 bg-gray-100 p-3 text-sm text-gray-600"
                  >
                    <option value="Aktif">Aktif</option>
                  </select>

                  <p className="mt-2 text-xs text-gray-500">
                    Nouvo kont yo kreye kòm kont aktif.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-3 border-t border-gray-200 bg-white pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ActionIcon type="add" />
                  {saving ? "Tanpri tann..." : "Voye envitasyon"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
                >
                  Anile
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="shrink-0 border-b border-gray-200 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    Itilizatè yo
                  </h1>

                  <p className="mt-1 text-sm text-gray-500">
                    Jere kont ak responsablite ekip HTIME la.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadUsers()}
                    disabled={loading}
                    title="Rafrechi lis la"
                    aria-label="Rafrechi lis la"
                    className="rounded-lg border border-gray-300 p-3 text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                  >
                    <ActionIcon type="refresh" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setShowForm(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <ActionIcon type="add" />
                    Nouvo Itilizatè
                  </button>
                </div>
              </div>

              <div className="relative">
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <ActionIcon type="search" />
                </div>

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Chèche selon non, imèl, wòl oswa estati..."
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="grid shrink-0 grid-cols-[minmax(0,1.4fr)_minmax(130px,0.8fr)_120px_110px_120px] gap-4 border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-gray-600 max-md:hidden">
              <span>Itilizatè</span>
              <span>Wòl</span>
              <span>Dat kreyasyon</span>
              <span>Estati</span>
              <span className="text-right">Aksyon</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {loading ? (
                <div className="p-10 text-center text-sm text-gray-500">
                  Ap chaje itilizatè yo...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-semibold text-gray-700">
                    {users.length === 0
                      ? "Pa gen itilizatè nan lis la pou kounye a."
                      : "Pa gen itilizatè ki koresponn ak rechèch sa a."}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    {users.length === 0
                      ? "Nouvo itilizatè yo ap parèt la lè ou kreye kont yo."
                      : "Eseye chèche avèk yon lòt mo."}
                  </p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <article
                    key={user.id}
                    className="grid grid-cols-1 gap-3 border-b border-gray-100 px-5 py-4 transition hover:bg-gray-50 md:grid-cols-[minmax(0,1.4fr)_minmax(130px,0.8fr)_120px_110px_120px] md:items-center md:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">
                        {user.full_name || "Non pa disponib"}
                      </p>

                      <p className="mt-1 truncate text-sm text-gray-500">
                        {user.email}
                      </p>
                    </div>

                    <div>
                      <span className="inline-flex rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                        {roleLabels[user.role] || user.role}
                      </span>
                    </div>

                    <div className="text-sm text-gray-600">
                      <span className="md:hidden font-semibold text-gray-500">
                        Dat:{" "}
                      </span>
                      {formatDate(user.created_at)}
                    </div>

                    <div>
                      <span
                        className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                          user.status
                        )}`}
                      >
                        {user.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 md:justify-end">
                      {user.role !== "super_admin" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void changeStatus(user)}
                            disabled={busyUserId === user.id}
                            title={
                              user.status === "Aktif"
                                ? "Mete kont lan inaktif"
                                : "Aktive kont lan"
                            }
                            aria-label={
                              user.status === "Aktif"
                                ? "Mete kont lan inaktif"
                                : "Aktive kont lan"
                            }
                            className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ActionIcon type="activate" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteUser(user)}
                            disabled={busyUserId === user.id}
                            title="Siprime itilizatè"
                            aria-label="Siprime itilizatè"
                            className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ActionIcon type="delete" />
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-medium text-gray-400">
                          Pwoteje
                        </span>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-white px-5 py-3 text-xs text-gray-500">
              <span>
                {filteredUsers.length} itilizatè sou {users.length}
              </span>

              <span>HTIME · Administrasyon</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
