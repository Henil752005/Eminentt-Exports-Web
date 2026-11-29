import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, getAdminConfiguration, adminIsConfigured, originIsValid, sessionCookieOptions, verifyAdminPassword } from "@/lib/server/auth";
import { clearLoginFailures, loginIsBlocked, recordLoginFailure } from "@/lib/server/catalogue";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { isAdminRequest } = await import("@/lib/server/auth");
  return NextResponse.json({ authenticated: await isAdminRequest(request) });
}

export async function POST(request: NextRequest) {
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  if (!adminIsConfigured()) return NextResponse.json({ error: "Admin access is not configured. Follow the setup instructions in ADMIN_SETUP.md." }, { status: 503 });
  let body: { email?: string; password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter your email and password." }, { status: 400 }); }
  const config = getAdminConfiguration();
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const throttleKey = createHash("sha256").update("single-admin-login").digest("hex");
  if (loginIsBlocked(throttleKey)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const valid = email === config.email && password.length <= 200 && await verifyAdminPassword(password);
  if (!valid) {
    recordLoginFailure(throttleKey);
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  clearLoginFailures(throttleKey);
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set("eminentt_admin_session", createAdminSession(email), sessionCookieOptions);
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set("eminentt_admin_session", "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
