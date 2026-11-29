import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { execute, getCategories, getProducts, getSubcategoryRecordById, normalizeSlug, transaction } from "@/lib/server/catalogue";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function PUT(request: NextRequest, context: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const { id } = await context.params;
  const previous = getSubcategoryRecordById(id);
  if (!previous) return NextResponse.json({ error: "Subcategory was not found." }, { status: 404 });
  try {
    const body = await request.json();
    const categoryId = clean(body.categoryId, 80) || String(previous.category_id);
    const name = clean(body.name, 160);
    const slug = normalizeSlug(clean(body.slug, 180) || name);
    const parent = getCategories({ includeHidden: true }).find((category) => category.id === categoryId);
    if (!name || !slug || !parent) return NextResponse.json({ error: "Choose a category and enter a subcategory name." }, { status: 400 });
    const oldCategory = getCategories({ includeHidden: true }).find((category) => category.id === String(previous.category_id));
    const oldSubSlug = String(previous.slug);
    const linkedProducts = getProducts({ includeDrafts: true, categorySlug: oldCategory?.slug, subcategorySlug: oldSubSlug });
    transaction(() => {
      execute("UPDATE subcategories SET category_id=?,name=?,slug=?,description=?,image=?,display_order=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?", categoryId, name, slug, clean(body.description, 2000), clean(body.image, 500), Number(body.displayOrder) || 0, body.status === "hidden" ? "hidden" : "published", id);
      execute("UPDATE products SET category_id=?,updated_at=CURRENT_TIMESTAMP WHERE subcategory_id=?", categoryId, id);
      if (oldCategory && (oldCategory.slug !== parent.slug || oldSubSlug !== slug)) {
        execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", `/products/${oldCategory.slug}/${oldSubSlug}`, `/products/${parent.slug}/${slug}`);
        for (const product of linkedProducts) {
          execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", `/products/${oldCategory.slug}/${oldSubSlug}/${product.slug}`, `/products/${parent.slug}/${slug}/${product.slug}`);
        }
      }
    });
    return NextResponse.json({ categories: getCategories({ includeHidden: true, includeDraftProducts: true }) });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update subcategory." }, { status: 400 }); }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const { id } = await context.params;
  const subcategory = getSubcategoryRecordById(id);
  if (!subcategory) return NextResponse.json({ error: "Subcategory was not found." }, { status: 404 });
  const parent = getCategories({ includeHidden: true }).find((category) => category.id === String(subcategory.category_id));
  if (getProducts({ includeDrafts: true, categorySlug: parent?.slug, subcategorySlug: String(subcategory.slug) }).length) return NextResponse.json({ error: "Move or delete this subcategory’s products before removing it." }, { status: 409 });
  if (parent) execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", `/products/${parent.slug}/${String(subcategory.slug)}`, `/products/${parent.slug}`);
  execute("DELETE FROM subcategories WHERE id=?", id);
  return NextResponse.json({ deleted: true });
}
