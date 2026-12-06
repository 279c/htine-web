import { jwtVerify } from "jose";
import { cookies } from "next/headers";

export async function verifyAdminSession() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    return false;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("htime_admin_session")?.value;

  if (!token) {
    return false;
  }

  try {
    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    return payload.role === "super-admin";
  } catch {
    return false;
  }
}