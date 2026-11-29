import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { execute, getCategories, insertId, normalizeSlug } from "@/lib/server/catalogue";

export const runtime = "nodejs";
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  try {
    const body = await request.json();
    const categoryId = clean(body.categoryId, 80);
    const name = clean(body.name, 160);
    const slug = normalizeSlug(clean(body.slug, 180) || name);
    if (!name || !slug || !getCategories({ includeHidden: true }).some((category) => category.id === categoryId)) return NextResponse.json({ error: "Choose a category and enter a subcategory name." }, { status: 400 });
    execute("INSERT INTO subcategories (id,category_id,name,slug,description,image,display_order,status,updated_at) VALUES (?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)", insertId(), categoryId, name, slug, clean(body.description, 2000), clean(body.image, 500), Number(body.displayOrder) || 0, body.status === "hidden" ? "hidden" : "published");
    return NextResponse.json({ categories: getCategories({ includeHidden: true, includeDraftProducts: true }) }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create subcategory." }, { status: 400 }); }
}
