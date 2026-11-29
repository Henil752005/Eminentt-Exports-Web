import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { execute, getImageReferenceCount, getProductRecordById } from "@/lib/server/catalogue";
import { saveProduct } from "@/lib/server/product-mutations";
import { unlinkSync } from "node:fs";
import path from "node:path";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, context: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const { id } = await context.params;
  if (!getProductRecordById(id)) return NextResponse.json({ error: "Product was not found." }, { status: 404 });
  try { saveProduct(id, await request.json()); return NextResponse.json({ product: getProductRecordById(id) }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update product." }, { status: 400 }); }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const { id } = await context.params;
  const product = getProductRecordById(id);
  if (!product) return NextResponse.json({ error: "Product was not found." }, { status: 404 });
  execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", `/products/${product.categorySlug}/${product.subcategorySlug}/${product.slug}`, `/products/${product.categorySlug}/${product.subcategorySlug}`);
  execute("DELETE FROM products WHERE id=?", id);
  for (const image of product.images) {
    const target = path.resolve(process.cwd(), "public", image.url.slice(1));
    if (getImageReferenceCount(image.url) === 0 && target.startsWith(`${path.resolve(process.cwd(), "public", "uploads", "catalogue")}${path.sep}`)) { try { unlinkSync(target); } catch {} }
  }
  return NextResponse.json({ deleted: true });
}
