import { redirect } from "next/navigation";
import { isAdminRequest } from "@/lib/server/auth";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  if (!await isAdminRequest()) redirect("/admin/login");
  return <AdminDashboard />;
}
