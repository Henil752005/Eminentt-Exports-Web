import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { canUseSubcategory, getProducts, insertId } from "@/lib/server/catalogue";
import { saveProduct } from "@/lib/server/product-mutations";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ products: getProducts({ includeDrafts: true }) });
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  try {
    const body = await request.json();
    const name = cleanText(body.name, 160);
    const categoryId = cleanText(body.categoryId, 80);
    const subcategoryId = cleanText(body.subcategoryId, 80);
    if (!name || !categoryId || !subcategoryId || !canUseSubcategory(categoryId, subcategoryId)) return NextResponse.json({ error: "Provide a product name, category, and matching subcategory." }, { status: 400 });
    const id = insertId();
    saveProduct(id, body, true);
    return NextResponse.json({ product: getProducts({ includeDrafts: true }).find((item) => item.id === id) }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save product." }, { status: 400 }); }
}

export function cleanText(value: unknown, maxLength: number) { return typeof value === "string" ? value.trim().slice(0, maxLength) : ""; }
