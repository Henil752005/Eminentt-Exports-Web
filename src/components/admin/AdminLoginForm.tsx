"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      router.replace("/admin"); router.refresh();
    } catch (issue) { setError(issue instanceof Error ? issue.message : "Could not sign in."); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="mt-7 space-y-4">
      <label className="block text-sm font-medium text-navy">Admin email<input autoComplete="username" type="email" required maxLength={200} value={email} onChange={(event) => setEmail(event.target.value)} className="form-input mt-2" /></label>
      <label className="block text-sm font-medium text-navy">Password<input autoComplete="current-password" type="password" required maxLength={200} value={password} onChange={(event) => setPassword(event.target.value)} className="form-input mt-2" /></label>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <button disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
