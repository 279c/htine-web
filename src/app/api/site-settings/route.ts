import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const socialFields = ["facebook", "instagram", "youtube", "tiktok"] as const;

type SocialSettings = {
  facebook: string;
  instagram: string;
  youtube: string;
  tiktok: string;
};

function validateSocialSettings(value: unknown): SocialSettings | null {
  if (!value || typeof value !== "object") return null;

  const input = value as Record<string, unknown>;
  const result = {} as SocialSettings;

  for (const field of socialFields) {
    const raw = input[field];

    if (typeof raw !== "string" || raw.length > 2048) return null;

    const url = raw.trim();

    if (url) {
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          return null;
        }
      } catch {
        return null;
      }
    }

    result[field] = url;
  }

  return result;
}

export async function GET() {
  try {
    const admin = createAdminClient();

    const { data, error } = await admin
      .from("site_settings")
      .select("facebook, instagram, youtube, tiktok")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error("Site settings GET:", error);
      return NextResponse.json(
        { error: "Nou pa kapab chaje lyen rezo sosyal yo." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      facebook: data?.facebook ?? "",
      instagram: data?.instagram ?? "",
      youtube: data?.youtube ?? "",
      tiktok: data?.tiktok ?? "",
    });
  } catch (error) {
    console.error("Site settings GET:", error);
    return NextResponse.json(
      { error: "Erè sèvè pandan chajman paramèt yo." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: "Ou dwe konekte pou modifye paramèt sa yo." },
        { status: 401 }
      );
    }

    const admin = createAdminClient();

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("role, status")
      .eq("id", authData.user.id)
      .single();

    if (
      profileError ||
      profile?.status !== "Aktif" ||
      !["admin", "super_admin"].includes(profile?.role ?? "")
    ) {
      return NextResponse.json(
        { error: "Ou pa gen otorizasyon pou modifye paramèt sa yo." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const socialSettings = validateSocialSettings(body);

    if (!socialSettings) {
      return NextResponse.json(
        { error: "Gen yon lyen ki pa valab. Verifye adrès yo." },
        { status: 400 }
      );
    }

    const { error: saveError } = await admin
      .from("site_settings")
      .upsert(
        {
          id: 1,
          ...socialSettings,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (saveError) {
      console.error("Site settings PUT:", saveError);
      return NextResponse.json(
        { error: "Nou pa kapab anrejistre lyen yo kounye a." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      settings: socialSettings,
    });
  } catch (error) {
    console.error("Site settings PUT:", error);
    return NextResponse.json(
      { error: "Erè sèvè pandan anrejistreman an." },
      { status: 500 }
    );
  }
}