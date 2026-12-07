
"use client";

import { useEffect, useState } from "react";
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

function ActionIcon({
  type,
}: {
  type: "view" | "delete" | "close" | "mail" | "check";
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
    case "view":
      return (
        <svg {...common}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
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

    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );
  }
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedMessage, setSelectedMessage] =
    useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);

  const supabase = createClient();

  async function loadMessages() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erreur chargement messages:", error);
      setError("Nou pa kapab chaje mesaj yo. Tanpri eseye ankò.");
    } else {
      setMessages((data || []) as Message[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadMessages();
  }, []);

  const filteredMessages = messages.filter((message) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return (
      message.name?.toLowerCase().includes(query) ||
      message.email?.toLowerCase().includes(query) ||
      message.subject?.toLowerCase().includes(query) ||
      message.message?.toLowerCase().includes(query) ||
      message.status?.toLowerCase().includes(query)
    );
  });

  async function changeStatus(
    id: string,
    status: Message["status"]
  ) {
    setSavingStatus(true);

    const { error } = await supabase
      .from("messages")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Erreur changement statut:", error);
      setError("Nou pa kapab chanje estati mesaj la.");
      setSavingStatus(false);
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

    setSavingStatus(false);
  }

  async function deleteMessage(id: string) {
    const confirmed = window.confirm(
      "Èske ou sèten ou vle efase mesaj sa a?"
    );

    if (!confirmed) return;

    setError("");

    const { error } = await supabase
      .from("messages")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Erreur suppression message:", error);
      setError("Nou pa kapab efase mesaj sa a.");
      return;
    }

    setMessages((previous) =>
      previous.filter((message) => message.id !== id)
    );

    if (selectedMessage?.id === id) {
      setSelectedMessage(null);
    }
  }

  function openMessage(message: Message) {
    setSelectedMessage(message);

    if (message.status === "Nouvo") {
      changeStatus(message.id, "Li");
    }
  }

  function formatDate(date: string) {
    if (!date) return "Dat pa disponib";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Dat pa disponib";
    }

    return parsedDate.toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function statusStyle(status: Message["status"]) {
    switch (status) {
      case "Nouvo":
        return "border-red-200 bg-red-50 text-red-700";
      case "Li":
        return "border-gray-200 bg-gray-100 text-gray-700";
      case "Reponn":
        return "border-green-200 bg-green-50 text-green-700";
    }
  }

  const newMessages = messages.filter(
    (message) => message.status === "Nouvo"
  ).length;

  return (
    <main className="h-full min-h-0 overflow-hidden bg-gray-100 text-gray-900">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-7xl flex-col px-5 py-4">
        {error && (
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-red-700 hover:text-red-900"
              aria-label="Fèmen mesaj erè a"
            >
              <ActionIcon type="close" />
            </button>
          </div>
        )}

        {selectedMessage ? (
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 pb-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Detay mesaj la
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Konsilte epi jere mesaj moun voye bay HTIME.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                <ActionIcon type="close" />
                Fèmen
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain py-5 pr-2">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Non moun nan
                  </p>
                  <p className="font-semibold text-gray-900">
                    {selectedMessage.name}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Adrès imèl
                  </p>
                  <p className="break-all font-semibold text-gray-900">
                    {selectedMessage.email}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Dat resepsyon
                  </p>
                  <p className="font-semibold text-gray-900">
                    {formatDate(selectedMessage.created_at)}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Estati mesaj la
                  </p>
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                      selectedMessage.status
                    )}`}
                  >
                    {selectedMessage.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Sijè mesaj la
                </p>
                <h2 className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-lg font-bold text-gray-900">
                  {selectedMessage.subject}
                </h2>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Kontni mesaj la
                </p>
                <div className="min-h-40 whitespace-pre-wrap break-words rounded-lg border border-gray-200 bg-gray-50 p-5 text-sm leading-7 text-gray-700">
                  {selectedMessage.message}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3 border-t border-gray-200 bg-white pt-4">
              <a
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                  "Repons HTIME: " + selectedMessage.subject
                )}`}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <ActionIcon type="mail" />
                Reponn pa imèl
              </a>

              <button
                type="button"
                disabled={savingStatus}
                onClick={() => changeStatus(selectedMessage.id, "Li")}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <ActionIcon type="check" />
                Make kòm li
              </button>

              <button
                type="button"
                disabled={savingStatus}
                onClick={() => changeStatus(selectedMessage.id, "Reponn")}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <ActionIcon type="check" />
                Make kòm reponn
              </button>
            </div>
          </section>
        ) : (
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="shrink-0 border-b border-gray-200 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    Bwat resepsyon
                  </h1>
                  <p className="mt-1 text-sm text-gray-500">
                    Jere mesaj moun voye bay HTIME.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2">
                  <span className="h-2 w-2 rounded-full bg-red-600" />
                  <span className="text-sm font-semibold text-red-700">
                    {newMessages} nouvo mesaj
                  </span>
                </div>
              </div>

              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>

                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Chèche selon non, imèl, sijè oswa mesaj..."
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_minmax(130px,0.65fr)_minmax(140px,0.7fr)_180px] gap-4 border-b border-gray-200 bg-gray-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-gray-600 max-md:hidden">
              <span>Mesaj</span>
              <span>Voye pa</span>
              <span>Dat</span>
              <span>Estati / Aksyon</span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {loading ? (
                <div className="p-10 text-center text-sm text-gray-500">
                  Ap chaje mesaj yo...
                </div>
              ) : error && messages.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-semibold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={loadMessages}
                    className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  >
                    Eseye ankò
                  </button>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-semibold text-gray-700">
                    {messages.length === 0
                      ? "Pa gen mesaj pou kounye a."
                      : "Pa gen mesaj ki koresponn ak rechèch sa a."}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    {messages.length === 0
                      ? "Mesaj moun voye yo ap parèt la lè yo kòmanse voye mesaj."
                      : "Eseye chèche avèk yon lòt mo."}
                  </p>
                </div>
              ) : (
                filteredMessages.map((message) => (
                  <article
                    key={message.id}
                    className="grid grid-cols-1 gap-3 border-b border-gray-100 px-5 py-4 transition hover:bg-gray-50 md:grid-cols-[minmax(0,1fr)_minmax(130px,0.65fr)_minmax(140px,0.7fr)_180px] md:items-center md:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">
                        {message.subject || "San sijè"}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                        {message.message}
                      </p>
                      <p className="mt-1 text-xs text-gray-400 md:hidden">
                        {message.name} · {message.email}
                      </p>
                    </div>

                    <div className="hidden min-w-0 md:block">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {message.name}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {message.email}
                      </p>
                    </div>

                    <div className="hidden text-sm text-gray-600 md:block">
                      {formatDate(message.created_at)}
                    </div>

                    {/* Estati ak ikon aksyon yo sou menm liy */}
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <span
                        className={`inline-flex w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(
                          message.status
                        )}`}
                      >
                        {message.status}
                      </span>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openMessage(message)}
                          title="Gade mesaj"
                          aria-label="Gade mesaj"
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <ActionIcon type="view" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteMessage(message.id)}
                          title="Efase mesaj"
                          aria-label="Efase mesaj"
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <ActionIcon type="delete" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-gray-400 md:hidden">
                      {formatDate(message.created_at)}
                    </p>
                  </article>
                ))
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-white px-5 py-3 text-xs text-gray-500">
              <span>
                {filteredMessages.length} mesaj sou {messages.length}
              </span>
              <span>HTIME · Bwat resepsyon</span>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
