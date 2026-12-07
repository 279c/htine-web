import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { translateArticle } from "@/lib/translate";

export async function POST(request: Request) {
  try {
    // Verifye si moun ki fè demann lan konekte
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Ou dwe konekte pou fè tradiksyon sa a." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const { title, description, content } = body;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
      !content.trim()
    ) {
      return NextResponse.json(
        { error: "Enfòmasyon atik la pa konplè." },
        { status: 400 }
      );
    }

    if (
      title.length > 1000 ||
      description.length > 3000 ||
      content.length > 20000
    ) {
      return NextResponse.json(
        { error: "Atik la depase limit tèks nou pèmèt." },
        { status: 400 }
      );
    }

    const translations = await translateArticle(
      title,
      description,
      content
    );

    return NextResponse.json({
      success: true,
      translations,
    });
  } catch (error) {
    console.error("Erè tradiksyon HTIME:", error);

    return NextResponse.json(
      { error: "Tradiksyon an pa reyisi. Eseye ankò." },
      { status: 500 }
    );
  }
}