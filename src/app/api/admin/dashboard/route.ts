import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/server/auth";
import { getProductCounts, getCategories } from "@/lib/server/catalogue";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ ...getProductCounts(), categoriesList: getCategories({ includeHidden: true, includeDraftProducts: true }) });
}
