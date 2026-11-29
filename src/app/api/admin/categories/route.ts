import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { execute, getCategories, insertId, normalizeSlug } from "@/lib/server/catalogue";

export const runtime = "nodejs";
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ categories: getCategories({ includeHidden: true, includeDraftProducts: true }) });
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  try {
    const body = await request.json();
    const name = clean(body.name, 160);
    const slug = normalizeSlug(clean(body.slug, 180) || name);
    if (!name || !slug) return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    const id = insertId();
    const applications = Array.isArray(body.applications) ? JSON.stringify(body.applications.slice(0, 40).map((value: unknown) => clean(value, 300)).filter(Boolean)) : "[]";
    execute("INSERT INTO categories (id,name,slug,description,applications,image,display_order,status,updated_at) VALUES (?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)", id, name, slug, clean(body.description, 2000), applications, clean(body.image, 500), Number(body.displayOrder) || 0, body.status === "hidden" ? "hidden" : "published");
    return NextResponse.json({ categories: getCategories({ includeHidden: true, includeDraftProducts: true }) }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create category." }, { status: 400 }); }
}
