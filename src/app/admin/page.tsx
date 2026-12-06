"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError || !data.user) {
        setError("Imèl oswa modpas la pa kòrèk.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("status")
        .eq("id", data.user.id)
        .maybeSingle();

      if (
        profileError ||
        !profile ||
        profile.status !== "Aktif"
      ) {
        await supabase.auth.signOut();
        setError(
          "Kont sa a inaktif oswa li pa gen otorizasyon pou antre."
        );
        return;
      }

      window.location.href = "/admin/dashboard";
    } catch {
      setError("Gen yon pwoblèm pandan koneksyon an.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-red-700">
            HTIME<span className="text-gray-900">.</span>
          </h1>
          <p className="text-sm text-gray-500 mt-2">KONEKTE AK AYITI</p>
          <div className="w-16 h-1 bg-red-700 mx-auto mt-5 rounded-full"></div>
          <h2 className="text-2xl font-bold text-gray-900 mt-6">
            Administrasyon
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Konekte pou antre nan espas administrasyon HTIME lan.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Adrès imèl
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@htime.com"
              autoComplete="username"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Modpas
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Antre modpas ou"
              autoComplete="current-password"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold py-3 rounded-lg transition"
          >
            {loading ? "KONEKSYON AN AN KOU..." : "KONEKTE"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-8">
          HTIME © 2026 — Fòme, Enfòme epi Enspire
        </p>
      </div>
    </main>
  );
}