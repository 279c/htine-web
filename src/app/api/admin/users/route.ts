import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type AccessResult =
  | {
      authorized: true;
      admin: ReturnType<typeof createAdminClient>;
      userId: string;
    }
  | {
      authorized: false;
      response: NextResponse;
    };

async function verifySuperAdmin(): Promise<AccessResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Ou pa konekte." },
        { status: 401 }
      ),
    };
  }

  const admin = createAdminClient();

  const { data: profile, error } = await admin
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (
    error ||
    !profile ||
    profile.role !== "super_admin" ||
    profile.status !== "Aktif"
  ) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Ou pa gen otorizasyon pou jere kont yo." },
        { status: 403 }
      ),
    };
  }

  return {
    authorized: true,
    admin,
    userId: user.id,
  };
}

// CHARGE LIS ITILIZATE YO
export async function GET() {
  try {
    const access = await verifySuperAdmin();

    if (!access.authorized) {
      return access.response;
    }

    const { data, error } = await access.admin
      .from("profiles")
      .select("id, full_name, email, role, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Nou pa kapab chaje itilizatè yo." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      users: data || [],
    });
  } catch {
    return NextResponse.json(
      { error: "Gen yon pwoblèm sou sèvè a." },
      { status: 500 }
    );
  }
}

// KREYE YON NOUVO ITILIZATE
export async function POST(request: Request) {
  try {
    const access = await verifySuperAdmin();

    if (!access.authorized) {
      return access.response;
    }

    const body = await request.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const role = String(body.role || "admin");
    const status = String(body.status || "Aktif");

    if (
      !name ||
      name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return NextResponse.json(
        { error: "Tanpri antre yon non ak yon imèl ki valab." },
        { status: 400 }
      );
    }

    const allowedRoles = [
      "super_admin",
      "admin",
      "editor",
      "journalist",
    ];

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: "Wòl itilizatè a pa valab." },
        { status: 400 }
      );
    }

    if (status !== "Aktif") {
      return NextResponse.json(
        { error: "Nouvo kont yo dwe gen estati Aktif." },
        { status: 400 }
      );
    }

    const { data, error } =
      await access.admin.auth.admin.inviteUserByEmail(email, {
        data: { full_name: name },
      });

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Nou pa kapab envite itilizatè sa a." },
        { status: 400 }
      );
    }

    const { error: profileError } = await access.admin
      .from("profiles")
      .upsert(
        {
          id: data.user.id,
          full_name: name,
          email,
          role,
          status: "Aktif",
        },
        { onConflict: "id" }
      );

    if (profileError) {
      return NextResponse.json(
        {
          error:
            "Kont la kreye, men pwofil la pa t kapab ajou. Tanpri verifye li nan Supabase.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Envitasyon an voye avèk siksè.",
        user: {
          id: data.user.id,
          full_name: name,
          email,
          role,
          status: "Aktif",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gen yon pwoblèm sou sèvè a." },
      { status: 500 }
    );
  }
}

// CHANJE ESTATI YON ITILIZATE
export async function PATCH(request: Request) {
  try {
    const access = await verifySuperAdmin();

    if (!access.authorized) {
      return access.response;
    }

    const body = await request.json();

    const id = String(body.id || "");
    const status = String(body.status || "");

    if (!id || !["Aktif", "Inaktif"].includes(status)) {
      return NextResponse.json(
        { error: "Enfòmasyon yo pa valab." },
        { status: 400 }
      );
    }

    if (id === access.userId) {
      return NextResponse.json(
        { error: "Ou pa kapab chanje estati pwòp kont ou." },
        { status: 400 }
      );
    }

    const { data: target, error: targetError } = await access.admin
      .from("profiles")
      .select("id, role, status")
      .eq("id", id)
      .maybeSingle();

    if (targetError || !target) {
      return NextResponse.json(
        { error: "Itilizatè sa a pa jwenn." },
        { status: 404 }
      );
    }

    if (target.role === "super_admin") {
      return NextResponse.json(
        { error: "Ou pa kapab chanje estati yon kont Super Admin." },
        { status: 403 }
      );
    }

    const { error } = await access.admin
      .from("profiles")
      .update({ status })
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: "Nou pa kapab chanje estati itilizatè a." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: `Estati itilizatè a chanje pou ${status}.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Gen yon pwoblèm sou sèvè a." },
      { status: 500 }
    );
  }
}

// SIPRIME YON ITILIZATE
export async function DELETE(request: Request) {
  try {
    const access = await verifySuperAdmin();

    if (!access.authorized) {
      return access.response;
    }

    const body = await request.json();
    const id = String(body.id || "");

    if (!id) {
      return NextResponse.json(
        { error: "ID itilizatè a manke." },
        { status: 400 }
      );
    }

    if (id === access.userId) {
      return NextResponse.json(
        { error: "Ou pa kapab siprime pwòp kont ou." },
        { status: 400 }
      );
    }

    const { data: target, error: targetError } = await access.admin
      .from("profiles")
      .select("id, role")
      .eq("id", id)
      .maybeSingle();

    if (targetError || !target) {
      return NextResponse.json(
        { error: "Itilizatè sa a pa jwenn." },
        { status: 404 }
      );
    }

    if (target.role === "super_admin") {
      return NextResponse.json(
        { error: "Ou pa kapab siprime yon kont Super Admin." },
        { status: 403 }
      );
    }

    const { error } = await access.admin.auth.admin.deleteUser(id);

    if (error) {
      return NextResponse.json(
        { error: "Nou pa kapab siprime kont itilizatè sa a." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Itilizatè a siprime avèk siksè.",
    });
  } catch {
    return NextResponse.json(
      { error: "Gen yon pwoblèm sou sèvè a." },
      { status: 500 }
    );
  }
}