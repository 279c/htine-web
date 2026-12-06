import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({
    message: "Dekoneksyon reyisi.",
  });

  response.cookies.set("htime_admin_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });

  return response;
}