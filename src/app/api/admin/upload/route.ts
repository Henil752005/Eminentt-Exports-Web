import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, originIsValid } from "@/lib/server/auth";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";
const imageTypes = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

function hasValidSignature(type: string, data: Buffer) {
  if (type === "image/jpeg") return data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[data.length - 2] === 0xff && data[data.length - 1] === 0xd9;
  if (type === "image/png") return data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP";
  return false;
}

export async function POST(request: NextRequest) {
  if (!await isAdminRequest(request)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!originIsValid(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const formData = await request.formData();
  const files = formData.getAll("images").filter((value): value is File => value instanceof File);
  if (!files.length || files.length > 10) return NextResponse.json({ error: "Choose between 1 and 10 images." }, { status: 400 });
  if (files.reduce((total, file) => total + file.size, 0) > 25 * 1024 * 1024) return NextResponse.json({ error: "Keep the combined upload under 25 MB." }, { status: 413 });
  const directory = path.join(process.cwd(), "public", "uploads", "catalogue");
  await mkdir(directory, { recursive: true });
  const validated: { file: File; extension: string; bytes: Buffer }[] = [];
  for (const file of files) {
    const extension = imageTypes.get(file.type);
    if (!extension || file.size <= 0 || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Use JPG, PNG, or WebP images up to 5 MB each." }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!hasValidSignature(file.type, bytes)) return NextResponse.json({ error: "An image file did not match its declared format." }, { status: 400 });
    validated.push({ file, extension, bytes });
  }
  const saved = [];
  for (const { file, extension, bytes } of validated) {
    const filename = `${randomUUID()}.${extension}`;
    await writeFile(path.join(directory, filename), bytes, { flag: "wx" });
    saved.push({ url: `/uploads/catalogue/${filename}`, alt: file.name.replace(/\.[^.]+$/, "").slice(0, 200), caption: "" });
  }
  return NextResponse.json({ images: saved }, { status: 201 });
}
