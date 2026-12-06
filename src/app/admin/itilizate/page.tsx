"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "journalist",
    status: "Aktif",
  });

  const activeUsers = users.filter(
    (user) => user.status === "Aktif"
  ).length;

  const inactiveUsers = users.filter(
    (user) => user.status === "Inaktif"
  ).length;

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

  function resetForm() {
    setForm({
      name: "",
      email: "",
      role: "journalist",
      status: "Aktif",
    });
    setShowForm(false);
  }

  async function saveUser(e: React.FormEvent<HTMLFormElement>) {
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
              Administrasyon Itilizatè
            </h1>

            <p className="mt-2 text-gray-600">
              Jere itilizatè ak responsablite ekip HTIME la.
            </p>
          </div>

          <button
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
            className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700"
          >
            + Ajoute yon itilizatè
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total itilizatè</p>
            <p className="mt-2 text-3xl font-bold">{users.length}</p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Itilizatè aktif</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {activeUsers}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Itilizatè inaktif</p>
            <p className="mt-2 text-3xl font-bold text-orange-500">
              {inactiveUsers}
            </p>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={saveUser}
            className="mb-8 space-y-5 rounded-xl bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold">
              Ajoute yon itilizatè
            </h2>

            <div>
              <label className="mb-2 block font-semibold">
                Non konplè *
              </label>
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="Non ak siyati"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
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
                className="w-full rounded-lg border border-gray-300 p-3"
                placeholder="egzanp@htime.com"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Wòl itilizatè a
              </label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                <option value="journalist">Jounalis</option>
                <option value="editor">Editè</option>
                <option value="admin">Administratè</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Estati
              </label>
              <select
                value={form.status}
                disabled
                className="w-full rounded-lg border border-gray-300 bg-gray-100 p-3"
              >
                <option value="Aktif">Aktif</option>
              </select>
              <p className="mt-2 text-xs text-gray-500">
                Nouvo kont yo kreye kòm kont aktif.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {saving ? "Tanpri tann..." : "Voye envitasyon"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-100"
              >
                Anile
              </button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
            <h2 className="text-xl font-bold">Lis itilizatè yo</h2>

            <button
              onClick={() => void loadUsers()}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50"
            >
              Rafrechi
            </button>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Ap chaje itilizatè yo...
            </div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-gray-700">
                Pa gen itilizatè nan lis la pou kounye a.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {users.map((user) => (
                <article
                  key={user.id}
                  className="flex flex-col gap-4 p-5 md:flex-row md:items-center"
                >
                  <div className="flex-1">
                    <h3 className="font-bold">{user.full_name}</h3>

                    <p className="mt-1 text-sm text-gray-600">
                      {user.email}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                        {roleLabels[user.role] || user.role}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.status === "Aktif"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {user.status}
                      </span>
                    </div>
                  </div>

                  {user.role !== "super_admin" && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => void changeStatus(user)}
                        disabled={busyUserId === user.id}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                          user.status === "Aktif"
                            ? "bg-orange-600 hover:bg-orange-700"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {user.status === "Aktif"
                          ? "Mete Inaktif"
                          : "Aktive"}
                      </button>

                      <button
                        onClick={() => void deleteUser(user)}
                        disabled={busyUserId === user.id}
                        className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                      >
                        Siprime
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}