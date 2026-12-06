"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "Kesyon jeneral",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase.from("messages").insert({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject,
        message: form.message.trim(),
      });

      if (error) {
        throw error;
      }

      setSubmitted(true);
    } catch {
      setError(
        "Nou pa kapab voye mesaj la kounye a. Tanpri eseye ankò."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      subject: "Kesyon jeneral",
      message: "",
    });
    setSubmitted(false);
    setError("");
  }

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <div className="bg-neutral-950 px-5 py-3 text-center text-xs font-semibold text-white">
        HTIME — FÒME, ENFÒME EPI ENPIRE
      </div>

      <header className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between border-b py-5">
          <Link href="/" className="block">
            <h1 className="text-4xl font-black tracking-tighter text-red-700">
              HTIME<span className="text-neutral-900">.</span>
            </h1>
            <p className="text-xs font-semibold tracking-widest text-neutral-500">
              KONEKTE AK AYITI
            </p>
          </Link>

          <Link
            href="/"
            className="text-sm font-bold hover:text-red-700"
          >
            ← RETOUNEN LAKAY
          </Link>
        </div>
      </header>

      <section className="bg-neutral-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-black tracking-[0.25em] text-red-400">
            NOU LA POU NOU KOUTE W
          </p>

          <h2 className="mt-4 text-4xl font-black sm:text-5xl">
            KONTAKTE <span className="text-red-600">HTIME</span>
          </h2>

          <p className="mt-5 max-w-2xl text-base leading-8 text-neutral-300">
            Ou gen yon kesyon, yon sijesyon, yon enfòmasyon pou pataje
            oswa yon pwopozisyon kolaborasyon? Ekri ekip HTIME.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-3">
        <div>
          <div className="border-l-4 border-red-700 pl-4">
            <h2 className="text-2xl font-black">
              ANN KOMINKE
            </h2>
            <p className="mt-2 text-sm leading-7 text-neutral-600">
              Opinyon ak kontribisyon ou enpòtan pou nou.
              Kontakte nou pou nenpòt enfòmasyon oswa
              sijesyon ki kapab ede HTIME grandi.
            </p>
          </div>

          <div className="mt-9 space-y-7">
            <div>
              <h3 className="font-black text-red-700">
                <span className="mr-2">✉</span> IMÈL
              </h3>
              <p className="mt-2 text-sm text-neutral-600">
                Adrès imèl ofisyèl HTIME ap disponib isit la.
              </p>
            </div>

            <div>
              <h3 className="font-black text-red-700">
                <span className="mr-2">◎</span> REZO SOSYAL
              </h3>
              <p className="mt-2 text-sm leading-7 text-neutral-600">
                Swiv HTIME sou rezo sosyal yo pou rete
                konekte ak dènye piblikasyon nou yo.
              </p>
            </div>

            <div>
              <h3 className="font-black text-red-700">
                <span className="mr-2">◷</span> KOLABORASYON
              </h3>
              <p className="mt-2 text-sm leading-7 text-neutral-600">
                Nou ouvè pou pwopozisyon entèvyou,
                repòtaj, patenarya ak lòt inisyativ.
              </p>
            </div>
          </div>
        </div>

        <div className="border border-neutral-200 p-6 sm:p-9 lg:col-span-2">
          <h2 className="text-2xl font-black">
            VOYE YON MESAJ
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Ranpli enfòmasyon ki anba yo.
          </p>

          {submitted ? (
            <div className="mt-8 border border-green-200 bg-green-50 p-6">
              <h3 className="font-black text-green-800">
                MESAJ LA BYEN VOYE!
              </h3>

              <p className="mt-3 text-sm leading-7 text-green-800">
                Mèsi paske ou kontakte HTIME. Nou resevwa mesaj ou a
                epi ekip nou an ap kapab konsilte li.
              </p>

              <button
                type="button"
                onClick={resetForm}
                className="mt-5 bg-neutral-950 px-5 py-3 text-xs font-bold text-white"
              >
                VOYE YON LÒT MESAJ
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-bold">
                  Non konplè
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Ekri non ou"
                  className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-red-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Adrès imèl
                </label>
                <input
                  type="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  placeholder="egzanp@email.com"
                  className="w-full border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-red-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Sijè mesaj la
                </label>
                <select
                  value={form.subject}
                  onChange={(event) =>
                    setForm({ ...form, subject: event.target.value })
                  }
                  className="w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-700"
                >
                  <option>Kesyon jeneral</option>
                  <option>Pwopozisyon entèvyou</option>
                  <option>Enfòmasyon pou pataje</option>
                  <option>Kolaborasyon ak patenarya</option>
                  <option>Sijesyon ak rekòmandasyon</option>
                  <option>Lòt demann</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Mesaj ou
                </label>
                <textarea
                  required
                  maxLength={10000}
                  rows={6}
                  value={form.message}
                  onChange={(event) =>
                    setForm({ ...form, message: event.target.value })
                  }
                  placeholder="Ekri mesaj ou isit la..."
                  className="w-full resize-y border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-red-700"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-700 px-7 py-4 text-sm font-black text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loading ? "AP VOYE MESAJ LA..." : "VOYE MESAJ LA →"}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="bg-neutral-950 px-5 py-10 text-center text-white">
        <Link href="/" className="text-3xl font-black text-red-600">
          HTIME.
        </Link>

        <p className="mt-2 text-xs text-neutral-400">
          KONEKTE AK AYITI
        </p>

        <p className="mt-6 text-xs text-neutral-500">
          ©️ 2026 HTIME. Tout dwa rezève.
        </p>
      </footer>
    </main>
  );
}