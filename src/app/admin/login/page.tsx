import Link from "next/link";
import { redirect } from "next/navigation";
import { adminIsConfigured, isAdminRequest } from "@/lib/server/auth";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const runtime = "nodejs";
export default async function AdminLoginPage() {
  if (await isAdminRequest()) redirect("/admin");
  const configured = adminIsConfigured();
  return (
    <main className="min-h-screen bg-background px-4 py-14 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link className="text-sm font-semibold text-navy" href="/">← Back to website</Link>
        <div className="mt-8 rounded-3xl border border-navy/[0.07] bg-white p-7 shadow-[0_24px_80px_rgba(10,22,40,0.08)] sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">Private workspace</p>
          <h1 className="mt-3 text-3xl font-bold text-navy">Admin sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">Sign in to manage your product catalogue and categories.</p>
          {configured ? <AdminLoginForm /> : (
            <div className="mt-6 rounded-xl border border-champagne/30 bg-champagne/10 p-4 text-sm leading-relaxed text-navy">
              Admin access has not been configured on this server. Follow the private setup instructions in <code>ADMIN_SETUP.md</code>, then restart the app.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
