import { NextResponse } from "next/server";
import { getCategories, getProducts } from "@/lib/server/catalogue";

export const runtime = "nodejs";
export async function GET() {
  return NextResponse.json({ categories: getCategories(), products: getProducts() }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
