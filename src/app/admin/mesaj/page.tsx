"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
  status: "Nouvo" | "Li" | "Reponn";
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] =
    useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const supabase = createClient();

  async function loadMessages() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Nou pa kapab chaje mesaj yo.");
    } else {
      setMessages(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadMessages();
  }, []);

  const newMessages = messages.filter(
    (message) => message.status === "Nouvo"
  ).length;

  const readMessages = messages.filter(
    (message) => message.status === "Li"
  ).length;

  const repliedMessages = messages.filter(
    (message) => message.status === "Reponn"
  ).length;

  async function changeStatus(
    id: string,
    status: Message["status"]
  ) {
    const { error } = await supabase
      .from("messages")
      .update({ status })
      .eq("id", id);

    if (error) {
      alert("Nou pa kapab chanje estati mesaj la.");
      return;
    }

    setMessages((previous) =>
      previous.map((message) =>
        message.id === id ? { ...message, status } : message
      )
    );

    setSelectedMessage((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    );
  }

  async function deleteMessage(id: string) {
    if (!window.confirm("Èske ou sèten ou vle efase mesaj sa a?")) {
      return;
    }

    const { error } = await supabase
      .from("messages")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Nou pa kapab efase mesaj sa a.");
      return;
    }

    setMessages((previous) =>
      previous.filter((message) => message.id !== id)
    );

    if (selectedMessage?.id === id) {
      setSelectedMessage(null);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/admin/dashboard"
            className="mb-3 inline-block text-sm font-semibold text-red-600 hover:underline"
          >
            ← Retounen nan Dashboard
          </Link>

          <h1 className="text-3xl font-bold">
            Administrasyon Mesaj
          </h1>

          <p className="mt-2 text-gray-600">
            Konsilte epi jere mesaj moun voye bay HTIME.
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total mesaj</p>
            <p className="mt-2 text-3xl font-bold">
              {messages.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Nouvo mesaj</p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {newMessages}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Mesaj li</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {readMessages}
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Mesaj reponn</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {repliedMessages}
            </p>
          </div>
        </div>

        {selectedMessage && (
          <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Detay mesaj la</h2>

              <button
                onClick={() => setSelectedMessage(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 font-semibold hover:bg-gray-100"
              >
                Fèmen
              </button>
            </div>

            <div className="space-y-3">
              <p><strong>Non:</strong> {selectedMessage.name}</p>
              <p><strong>Imèl:</strong> {selectedMessage.email}</p>
              <p><strong>Sijè:</strong> {selectedMessage.subject}</p>
              <p>
                <strong>Dat:</strong>{" "}
                {formatDate(selectedMessage.created_at)}
              </p>

              <div>
                <strong>Mesaj:</strong>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-gray-50 p-4">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  "Repons HTIME: " + selectedMessage.subject
                )}`}
                className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
              >
                Reponn pa imèl
              </a>

              <button
                onClick={() =>
                  changeStatus(selectedMessage.id, "Li")
                }
                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Make kòm li
              </button>

              <button
                onClick={() =>
                  changeStatus(selectedMessage.id, "Reponn")
                }
                className="rounded-lg bg-gray-800 px-5 py-3 font-semibold text-white hover:bg-gray-900"
              >
                Make kòm reponn
              </button>
            </div>
          </section>
        )}

        <section className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-xl font-bold">Bwat resepsyon</h2>
          </div>

          {loading ? (
            <p className="p-10 text-center text-gray-600">
              Ap chaje mesaj yo...
            </p>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                onClick={loadMessages}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white"
              >
                Eseye ankò
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-gray-700">
                Pa gen mesaj pou kounye a.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Mesaj moun voye yo ap parèt la lè yo kòmanse voye mesaj.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {messages.map((message) => (
                <article
                  key={message.id}
                  className="flex flex-col gap-4 p-5 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{message.subject}</h3>

                    <p className="mt-1 text-sm text-gray-600">
                      {message.name} · {message.email}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {message.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {formatDate(message.created_at)}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">
                      {message.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSelectedMessage(message);

                        if (message.status === "Nouvo") {
                          changeStatus(message.id, "Li");
                        }
                      }}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Gade
                    </button>

                    <button
                      onClick={() => deleteMessage(message.id)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Efase
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}