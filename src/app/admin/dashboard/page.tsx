import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DashboardContent from "./dashboard-content";

async function ProtectedDashboard() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin");
  }

  return <DashboardContent />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-gray-100">
          <p className="text-gray-600 font-semibold">
            Tann pandan n ap verifye aksè ou...
          </p>
        </main>
      }
    >
      <ProtectedDashboard />
    </Suspense>
  );
}