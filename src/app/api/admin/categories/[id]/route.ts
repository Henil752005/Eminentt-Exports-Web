import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { execute, getCategoryRecordById, getCategories, getProducts, transaction } from "@/lib/server/catalogue";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const slug = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function PUT(request: NextRequest, context: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const { id } = await context.params;
  const previous = getCategoryRecordById(id);
  if (!previous) return NextResponse.json({ error: "Category was not found." }, { status: 404 });
  try {
    const body = await request.json();
    const name = clean(body.name, 160);
    const nextSlug = slug(clean(body.slug, 180) || name);
    if (!name || !nextSlug) return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    const currentProducts = getProducts({ includeDrafts: true, categorySlug: String(previous.slug) });
    transaction(() => {
      const applications = Array.isArray(body.applications) ? JSON.stringify(body.applications.slice(0, 40).map((value: unknown) => clean(value, 300)).filter(Boolean)) : "[]";
      execute("UPDATE categories SET name=?,slug=?,description=?,applications=?,image=?,display_order=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?", name, nextSlug, clean(body.description, 2000), applications, clean(body.image, 500), Number(body.displayOrder) || 0, body.status === "hidden" ? "hidden" : "published", id);
      if (previous.slug !== nextSlug) {
        execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", `/products/${String(previous.slug)}`, `/products/${nextSlug}`);
        for (const product of currentProducts) {
          const oldPath = `/products/${String(previous.slug)}/${product.subcategorySlug}/${product.slug}`;
          execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", oldPath, `/products/${nextSlug}/${product.subcategorySlug}/${product.slug}`);
        }
      }
    });
    return NextResponse.json({ categories: getCategories({ includeHidden: true, includeDraftProducts: true }) });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update category." }, { status: 400 }); }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const { id } = await context.params;
  const category = getCategoryRecordById(id);
  if (!category) return NextResponse.json({ error: "Category was not found." }, { status: 404 });
  const counts = getCategories({ includeHidden: true, includeDraftProducts: true }).find((item) => item.id === id)?.subcategories.length ?? 0;
  const productCount = getProducts({ includeDrafts: true, categorySlug: String(category.slug) }).length;
  if (counts || productCount) return NextResponse.json({ error: "Delete or move this category’s subcategories and products before removing it." }, { status: 409 });
  execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", `/products/${String(category.slug)}`, "/#products");
  execute("DELETE FROM categories WHERE id=?", id);
  return NextResponse.json({ deleted: true });
}
