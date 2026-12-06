import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";
import { timingSafeEqual } from "crypto";


function safeCompare(a: string, b: string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  if (first.length !== second.length) {
    return false;
  }

  return timingSafeEqual(first, second);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.SESSION_SECRET;

    if (!adminEmail || !adminPassword || !secret) {
      return NextResponse.json(
        { message: "Konfigirasyon administratè a pa konplè." },
        { status: 500 }
      );
    }

    if (secret.length < 32) {
      return NextResponse.json(
        { message: "Kle sekirite a twò kout." },
        { status: 500 }
      );
    }

    const validEmail = safeCompare(email, adminEmail);
    const validPassword = safeCompare(password, adminPassword);

    if (!validEmail || !validPassword) {
      return NextResponse.json(
        { message: "Imèl oswa modpas la pa kòrèk." },
        { status: 401 }
      );
    }

    const secretKey = new TextEncoder().encode(secret);

    const token = await new SignJWT({
      role: "super-admin",
      email: adminEmail,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("8h")
      .sign(secretKey);

    const response = NextResponse.json({
      message: "Koneksyon reyisi.",
    });

    response.cookies.set("htime_admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Yon erè te rive pandan koneksyon an." },
      { status: 400 }
    );
  }
}