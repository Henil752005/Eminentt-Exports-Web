import "server-only";
import { canUseSubcategory, execute, getImageReferenceCount, getProductRecordById, normalizeSlug, transaction, type CatalogueImage } from "@/lib/server/catalogue";
import { unlinkSync } from "node:fs";
import path from "node:path";

const text = (value: unknown, max = 12000) => typeof value === "string" ? value.trim().slice(0, max) : "";
const list = (value: unknown, maxItems = 40): string[] => Array.isArray(value) ? value.slice(0, maxItems).map((item) => text(item, 500)).filter(Boolean) : [];
const specifications = (value: unknown) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).slice(0, 60).map(([key, item]) => [text(key, 100), text(item, 1000)]).filter(([key, item]) => key && item));
};
const images = (value: unknown): CatalogueImage[] => Array.isArray(value) ? value.slice(0, 12).map((item) => ({ url: text(item?.url, 500), alt: text(item?.alt, 300), caption: text(item?.caption, 300) })).filter((item) => /^\/uploads\/catalogue\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(item.url)) : [];

export function saveProduct(id: string, body: Record<string, unknown>, isNew = false) {
  const previous = getProductRecordById(id);
  const name = text(body.name, 160);
  const categoryId = text(body.categoryId, 80);
  const subcategoryId = text(body.subcategoryId, 80);
  if (!name || !canUseSubcategory(categoryId, subcategoryId)) throw new Error("Product name and matching category/subcategory are required.");
  const slug = normalizeSlug(text(body.slug, 180) || name);
  if (!slug) throw new Error("Enter a valid product URL slug.");
  const status = body.status === "published" ? "published" : "draft";
  const productImages = images(body.images);
  const fields = [
    categoryId, subcategoryId, name, slug, text(body.shortDescription, 500), text(body.fullDescription),
    JSON.stringify(specifications(body.specifications)), JSON.stringify(list(body.applications)), JSON.stringify(list(body.features)),
    text(body.chemicalName, 300), text(body.casNumber, 100), text(body.molecularFormula, 150), text(body.hsCode, 100),
    text(body.grade, 150), text(body.purity, 150), text(body.appearance, 300), JSON.stringify(list(body.packaging)),
    text(body.moq, 200), text(body.exportAvailability, 200), text(body.seoTitle, 180), text(body.seoDescription, 320), status,
  ];
  transaction(() => {
    if (isNew) execute(`INSERT INTO products (id,category_id,subcategory_id,name,slug,short_description,full_description,specifications,applications,features,chemical_name,cas_number,molecular_formula,hs_code,grade,purity,appearance,packaging,moq,export_availability,seo_title,seo_description,status,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)`, id, ...fields);
    else execute(`UPDATE products SET category_id=?,subcategory_id=?,name=?,slug=?,short_description=?,full_description=?,specifications=?,applications=?,features=?,chemical_name=?,cas_number=?,molecular_formula=?,hs_code=?,grade=?,purity=?,appearance=?,packaging=?,moq=?,export_availability=?,seo_title=?,seo_description=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`, ...fields, id);
    execute("DELETE FROM product_images WHERE product_id=?", id);
    productImages.forEach((image, order) => execute("INSERT INTO product_images (id,product_id,url,alt,caption,display_order) VALUES (?,?,?,?,?,?)", crypto.randomUUID(), id, image.url, image.alt, image.caption, order));
    const savedProduct = getProductRecordById(id);
    if (previous && previous.categorySlug && previous.subcategorySlug && savedProduct) {
      const oldPath = `/products/${previous.categorySlug}/${previous.subcategorySlug}/${previous.slug}`;
      const newPath = `/products/${savedProduct.categorySlug}/${savedProduct.subcategorySlug}/${savedProduct.slug}`;
      if (oldPath !== newPath) execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", oldPath, newPath);
      if (previous.status === "published" && status === "draft") execute("INSERT INTO slug_redirects (old_path,new_path) VALUES (?,?) ON CONFLICT(old_path) DO UPDATE SET new_path=excluded.new_path", oldPath, `/products/${savedProduct.categorySlug}/${savedProduct.subcategorySlug}`);
      if (previous.status === "draft" && status === "published") execute("DELETE FROM slug_redirects WHERE old_path=?", newPath);
      for (const image of previous.images) {
        if (productImages.some((nextImage) => nextImage.url === image.url) || getImageReferenceCount(image.url) > 0) continue;
        const target = path.resolve(process.cwd(), "public", image.url.slice(1));
        if (target.startsWith(`${path.resolve(process.cwd(), "public", "uploads", "catalogue")}${path.sep}`)) { try { unlinkSync(target); } catch {} }
      }
    } else if (savedProduct) {
      execute("DELETE FROM slug_redirects WHERE old_path=?", `/products/${savedProduct.categorySlug}/${savedProduct.subcategorySlug}/${savedProduct.slug}`);
    }
  });
}
