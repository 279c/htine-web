"use client";

import { useEffect, useState } from "react";

type SocialSettings = {
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
};

type SocialNetwork = keyof SocialSettings;

function SocialIcon({ network }: { network: SocialNetwork }) {
  const common = {
    className: "h-5 w-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (network) {
    case "facebook":
      return (
        <svg {...common}>
          <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9a1 1 0 0 1 1-1Z" />
        </svg>
      );

    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </svg>
      );

    case "youtube":
      return (
        <svg {...common}>
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <path d="m10 9 5 3-5 3z" />
        </svg>
      );

    case "tiktok":
      return (
        <svg {...common}>
          <path d="M14 3v11.5a4.5 4.5 0 1 1-4-4.47" />
          <path d="M14 3c.5 3 2.5 5 5 5" />
        </svg>
      );
  }
}

export function SocialLinks() {
  const [settings, setSettings] = useState<SocialSettings>({
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadSocialSettings() {
      try {
        const response = await fetch("/api/site-settings", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Chajman lyen sosyal yo echwe.");
        }

        const data = await response.json();

        if (!cancelled) {
          setSettings({
            facebook: data.facebook ?? "",
            instagram: data.instagram ?? "",
            youtube: data.youtube ?? "",
            tiktok: data.tiktok ?? "",
          });
        }
      } catch (error) {
        console.error("Erè chajman rezo sosyal HTIME:", error);
      }
    }

    void loadSocialSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  const networks: SocialNetwork[] = [
    "facebook",
    "instagram",
    "youtube",
    "tiktok",
  ];

  const activeNetworks = networks.filter(
    (network) => settings[network].trim() !== ""
  );

  if (activeNetworks.length === 0) {
    return null;
  }

  return (
    <div className="mx-auto mt-6 flex w-fit items-center justify-center gap-3">
      {activeNetworks.map((network) => (
        <a
          key={network}
          href={settings[network]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={network.charAt(0).toUpperCase() + network.slice(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700 transition hover:border-red-700 hover:bg-red-700 hover:text-white"
        >
          <SocialIcon network={network} />
        </a>
      ))}
    </div>
  );
}