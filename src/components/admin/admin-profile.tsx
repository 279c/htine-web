"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Administratè",
  editor: "Editè",
  journalist: "Jounalis",
};

export default function AdminProfile() {
  const [name, setName] = useState("Admin");
  const [role, setRole] = useState("Administratè");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const supabase = createClient();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user || !active) return;

      const user = userData.user;
      const metadata = user.user_metadata || {};

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Erè chajman pwofil:", error);
      }

      setName(
        metadata.full_name ||
        metadata.name ||
        user.email?.split("@")[0] ||
        "Admin"
      );

      setRole(roleLabels[profile?.role || "admin"] || "Administratè");

      setAvatarUrl(
        profile?.avatar_url ||
        metadata.avatar_url ||
        metadata.picture ||
        null
      );
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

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

    setUploading(true);

    try {
      const supabase = createClient();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Ou dwe konekte pou mete foto pwofil ou.");
      }

      const user = userData.user;
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath =
        `profile-photos/${user.id}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("htine-media")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw new Error(`UPLOAD STORAGE: ${uploadError.message}`);
      }

      const { data: publicData } = supabase.storage
        .from("htine-media")
        .getPublicUrl(filePath);

      const newUrl = publicData.publicUrl;

      const { data: updatedProfile, error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: newUrl })
        .eq("id", user.id)
        .select("id, avatar_url")
        .maybeSingle();

      if (updateError) {
        throw new Error(`UPDATE PROFILES: ${updateError.message}`);
      }

      if (!updatedProfile?.avatar_url) {
        throw new Error(
          "Supabase pa konfime chanjman an. Verifye dwa UPDATE sou tab profiles la."
        );
      }

      setAvatarUrl(updatedProfile.avatar_url);
      alert("Foto pwofil ou anrejistre avèk siksè.");
    } catch (error) {
      console.error("Erè foto pwofil:", error);
      alert(
        error instanceof Error
          ? `Nou pa kapab mete foto a: ${error.message}`
          : "Nou pa kapab mete foto a. Eseye ankò."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex items-center gap-2 border-l border-gray-200 pl-2 sm:pl-3">
      <label
        htmlFor="htime-shared-profile-photo"
        title="Klike pou mete oswa chanje foto pwofil"
        className={`group relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-red-200 bg-red-700 text-sm font-black text-white transition hover:border-red-500 sm:h-10 sm:w-10 ${
          uploading ? "cursor-wait opacity-60" : "cursor-pointer"
        }`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Foto pwofil"
            className="h-full w-full object-cover"
          />
        ) : (
          (name.trim().charAt(0) || "A").toUpperCase()
        )}

        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
          {uploading ? "..." : "+"}
        </span>
      </label>

      <input
        id="htime-shared-profile-photo"
        type="file"
        accept="image/*"
        disabled={uploading}
        className="sr-only"
        onChange={handlePhotoChange}
      />

      <div className="hidden sm:block">
        <p className="text-sm font-extrabold text-gray-950">{name}</p>
        <p className="text-[11px] font-semibold text-gray-500">{role}</p>
      </div>
    </div>
  );
}