import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    // Verifye si itilizatè a konekte
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Ou pa konekte." },
        { status: 401 }
      );
    }

    // Verifye dwa Super Admin lan
    const admin = createAdminClient();

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      profile.role !== "super_admin" ||
      profile.status !== "Aktif"
    ) {
      return NextResponse.json(
        {
          error:
            "Se Super Admin aktif sèlman ki kapab fè aksyon sa a.",
        },
        { status: 403 }
      );
    }

    // Resevwa ID kont lan
    const body = await request.json();
    const id = String(body.id || "");

    if (!id) {
      return NextResponse.json(
        { error: "ID itilizatè a manke." },
        { status: 400 }
      );
    }

    // Chèche kont itilizatè a
    const { data: target, error: targetError } = await admin
      .from("profiles")
      .select("id, email, role")
      .eq("id", id)
      .maybeSingle();

    if (targetError || !target) {
      return NextResponse.json(
        { error: "Itilizatè sa a pa jwenn." },
        { status: 404 }
      );
    }

    // Pwoteje kont Super Admin
    if (target.role === "super_admin") {
      return NextResponse.json(
        {
          error:
            "Ou pa kapab voye lyen sa a pou yon kont Super Admin.",
        },
        { status: 403 }
      );
    }

    if (!target.email) {
      return NextResponse.json(
        { error: "Kont sa a pa gen yon adrès imèl." },
        { status: 400 }
      );
    }

    // Prepare adrès kote itilizatè a ap retounen
    const redirectTo = new URL(
      "/auth/callback?next=/auth/update-password",
      request.url
    ).toString();

    // Voye imèl reyinisyalizasyon an
    const { error: resetError } =
      await admin.auth.resetPasswordForEmail(target.email, {
        redirectTo,
      });

    if (resetError) {
      console.error("ERÈ SUPABASE EMAIL:", resetError);

      return NextResponse.json(
        {
          error: "Nou pa kapab voye imèl reyinisyalizasyon an.",
          detail: resetError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: `Lyen pou chanje modpas la voye nan ${target.email}.`,
    });
  } catch (error) {
    console.error("ERÈ RESET PASSWORD:", error);

    return NextResponse.json(
      { error: "Gen yon pwoblèm sou sèvè a." },
      { status: 500 }
    );
  }
}