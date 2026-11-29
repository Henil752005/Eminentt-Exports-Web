import "server-only";

import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { PRODUCT_CATEGORIES } from "@/lib/config";

export type CatalogueCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  applications: string[];
  image: string;
  displayOrder: number;
  status: "published" | "hidden";
  subcategories: CatalogueSubcategory[];
};

export type CatalogueSubcategory = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  displayOrder: number;
  status: "published" | "hidden";
  productCount?: number;
  products?: CatalogueProduct[];
};

export type CatalogueImage = { url: string; alt: string; caption: string };
export type CatalogueProduct = {
  id: string;
  categoryId: string;
  subcategoryId: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  specifications: Record<string, string>;
  applications: string[];
  features: string[];
  chemicalName: string;
  casNumber: string;
  molecularFormula: string;
  hsCode: string;
  grade: string;
  purity: string;
  appearance: string;
  packaging: string[];
  moq: string;
  exportAvailability: string;
  images: CatalogueImage[];
  seoTitle: string;
  seoDescription: string;
  status: "published" | "draft";
  updatedAt: string;
  categoryName?: string;
  categorySlug?: string;
  subcategoryName?: string;
  subcategorySlug?: string;
};

let database: DatabaseSync | undefined;

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getDatabase() {
  if (database) return database;
  const filePath = path.join(process.cwd(), "data", "catalogue.sqlite");
  mkdirSync(path.dirname(filePath), { recursive: true });
  database = new DatabaseSync(filePath);
  database.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '', applications TEXT NOT NULL DEFAULT '[]', image TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','hidden')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS subcategories (
      id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      name TEXT NOT NULL, slug TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','hidden')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(category_id, slug)
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      subcategory_id TEXT NOT NULL REFERENCES subcategories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
      name TEXT NOT NULL, slug TEXT NOT NULL, short_description TEXT NOT NULL DEFAULT '', full_description TEXT NOT NULL DEFAULT '',
      specifications TEXT NOT NULL DEFAULT '{}', applications TEXT NOT NULL DEFAULT '[]', features TEXT NOT NULL DEFAULT '[]',
      chemical_name TEXT NOT NULL DEFAULT '', cas_number TEXT NOT NULL DEFAULT '', molecular_formula TEXT NOT NULL DEFAULT '',
      hs_code TEXT NOT NULL DEFAULT '', grade TEXT NOT NULL DEFAULT '', purity TEXT NOT NULL DEFAULT '', appearance TEXT NOT NULL DEFAULT '',
      packaging TEXT NOT NULL DEFAULT '[]', moq TEXT NOT NULL DEFAULT '', export_availability TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '', seo_description TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('published','draft')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(subcategory_id, slug)
    );
    CREATE TABLE IF NOT EXISTS product_images (
      id TEXT PRIMARY KEY, product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      url TEXT NOT NULL, alt TEXT NOT NULL DEFAULT '', caption TEXT NOT NULL DEFAULT '', display_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS slug_redirects (old_path TEXT PRIMARY KEY, new_path TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS admin_rate_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, window_started INTEGER NOT NULL, blocked_until INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS catalogue_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS products_status_category ON products(status, category_id, subcategory_id);
    CREATE INDEX IF NOT EXISTS products_updated_at ON products(updated_at DESC);
    CREATE INDEX IF NOT EXISTS subcategories_category ON subcategories(category_id, display_order);
  `);
  const categoryColumns = database.prepare("PRAGMA table_info(categories)").all().map((column) => String(column.name));
  if (!categoryColumns.includes("applications")) database.exec("ALTER TABLE categories ADD COLUMN applications TEXT NOT NULL DEFAULT '[]'");
  const seedMarker = database.prepare("SELECT value FROM catalogue_meta WHERE key='initial_categories_seeded'").get();
  const count = database.prepare("SELECT COUNT(*) AS count FROM categories").get()?.count as number | bigint | undefined;
  if (!seedMarker && !count) {
    const insertCategory = database.prepare("INSERT INTO categories (id,name,slug,description,applications,image,display_order) VALUES (?,?,?,?,?,?,?)");
    const insertSubcategory = database.prepare("INSERT INTO subcategories (id,category_id,name,slug,display_order) VALUES (?,?,?,?,?)");
    for (const [index, item] of PRODUCT_CATEGORIES.entries()) {
      const categoryId = item.id;
      insertCategory.run(categoryId, item.name, slugify(item.name), item.description, JSON.stringify(item.applications), item.image, index);
      item.subcategories.forEach((name, order) => {
        insertSubcategory.run(randomUUID(), categoryId, name, slugify(name), order);
      });
    }
  }
  if (!seedMarker) database.prepare("INSERT INTO catalogue_meta (key,value) VALUES ('initial_categories_seeded','1')").run();
  return database;
}

function rows<T>(sql: string, ...params: SQLInputValue[]) { return getDatabase().prepare(sql).all(...params) as T[]; }
function row<T>(sql: string, ...params: SQLInputValue[]) { return getDatabase().prepare(sql).get(...params) as T | undefined; }
function jsonValue<T>(value: unknown, fallback: T): T { try { return value ? JSON.parse(String(value)) as T : fallback; } catch { return fallback; } }

export function getCategories(options: { includeHidden?: boolean; includeDraftProducts?: boolean } = {}) {
  const hiddenClause = options.includeHidden ? "" : "WHERE status = 'published'";
  const categoryRows = rows<Record<string, unknown>>(`SELECT * FROM categories ${hiddenClause} ORDER BY display_order, name`);
  const categories: CatalogueCategory[] = categoryRows.map((category) => {
    const subStatus = options.includeHidden ? "" : "AND s.status='published'";
    const subcategoryRows = rows<Record<string, unknown>>(
      `SELECT s.*, COUNT(p.id) AS product_count FROM subcategories s LEFT JOIN products p ON p.subcategory_id=s.id ${options.includeDraftProducts ? "" : "AND p.status='published'"} WHERE s.category_id=? ${subStatus} GROUP BY s.id ORDER BY s.display_order, s.name`,
      String(category.id),
    );
    return {
      id: String(category.id), name: String(category.name), slug: String(category.slug), description: String(category.description), applications: jsonValue(category.applications, []),
      image: String(category.image), displayOrder: Number(category.display_order), status: category.status as CatalogueCategory["status"],
      subcategories: subcategoryRows.map((sub) => ({ id: String(sub.id), categoryId: String(sub.category_id), name: String(sub.name), slug: String(sub.slug), description: String(sub.description), image: String(sub.image), displayOrder: Number(sub.display_order), status: sub.status as CatalogueSubcategory["status"], productCount: Number(sub.product_count) })),
    };
  });
  return categories;
}

const productSelect = `SELECT p.*, c.name AS category_name, c.slug AS category_slug, s.name AS subcategory_name, s.slug AS subcategory_slug FROM products p JOIN categories c ON c.id=p.category_id JOIN subcategories s ON s.id=p.subcategory_id`;
function mapProduct(product: Record<string, unknown>, imageRows?: Record<string, unknown>[]): CatalogueProduct {
  const images = imageRows ?? rows<Record<string, unknown>>("SELECT * FROM product_images WHERE product_id=? ORDER BY display_order", String(product.id));
  return {
    id: String(product.id), categoryId: String(product.category_id), subcategoryId: String(product.subcategory_id), name: String(product.name), slug: String(product.slug),
    shortDescription: String(product.short_description), fullDescription: String(product.full_description), specifications: jsonValue(product.specifications, {}),
    applications: jsonValue(product.applications, []), features: jsonValue(product.features, []), chemicalName: String(product.chemical_name), casNumber: String(product.cas_number),
    molecularFormula: String(product.molecular_formula), hsCode: String(product.hs_code), grade: String(product.grade), purity: String(product.purity), appearance: String(product.appearance),
    packaging: jsonValue(product.packaging, []), moq: String(product.moq), exportAvailability: String(product.export_availability),
    images: images.map((image) => ({ url: String(image.url), alt: String(image.alt), caption: String(image.caption) })),
    seoTitle: String(product.seo_title), seoDescription: String(product.seo_description), status: product.status as CatalogueProduct["status"], updatedAt: String(product.updated_at),
    categoryName: String(product.category_name), categorySlug: String(product.category_slug), subcategoryName: String(product.subcategory_name), subcategorySlug: String(product.subcategory_slug),
  };
}

export function getProducts(options: { includeDrafts?: boolean; categorySlug?: string; subcategorySlug?: string } = {}) {
  const conditions: string[] = [];
  const params: SQLInputValue[] = [];
  if (!options.includeDrafts) conditions.push("p.status='published'", "c.status='published'", "s.status='published'");
  if (options.categorySlug) { conditions.push("c.slug=?"); params.push(options.categorySlug); }
  if (options.subcategorySlug) { conditions.push("s.slug=?"); params.push(options.subcategorySlug); }
  const products = rows<Record<string, unknown>>(`${productSelect} ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""} ORDER BY p.name`, ...params);
  return products.map((product) => mapProduct(product));
}

export function getProductByPath(categorySlug: string, subcategorySlug: string, productSlug: string, includeDraft = false) {
  const product = row<Record<string, unknown>>(`${productSelect} WHERE c.slug=? AND s.slug=? AND p.slug=? ${includeDraft ? "" : "AND p.status='published' AND c.status='published' AND s.status='published'"}`, categorySlug, subcategorySlug, productSlug);
  return product ? mapProduct(product) : undefined;
}

export function getCategoryBySlug(slug: string) { return getCategories().find((category) => category.slug === slug); }
export function getSubcategoryByPath(categorySlug: string, subcategorySlug: string) {
  return getCategories().find((category) => category.slug === categorySlug)?.subcategories.find((item) => item.slug === subcategorySlug);
}
export function getProductCounts() {
  return {
    categories: Number(row<{ count: number }>("SELECT COUNT(*) AS count FROM categories")?.count ?? 0),
    subcategories: Number(row<{ count: number }>("SELECT COUNT(*) AS count FROM subcategories")?.count ?? 0),
    products: Number(row<{ count: number }>("SELECT COUNT(*) AS count FROM products")?.count ?? 0),
    published: Number(row<{ count: number }>("SELECT COUNT(*) AS count FROM products WHERE status='published'")?.count ?? 0),
    drafts: Number(row<{ count: number }>("SELECT COUNT(*) AS count FROM products WHERE status='draft'")?.count ?? 0),
    recentlyUpdated: getProducts({ includeDrafts: true }).slice(0, 5),
  };
}
export function getSlugRedirect(oldPath: string) { return row<{ new_path: string }>("SELECT new_path FROM slug_redirects WHERE old_path=?", oldPath)?.new_path; }
export function execute(sql: string, ...params: SQLInputValue[]) { return getDatabase().prepare(sql).run(...params); }
export function transaction<T>(callback: () => T): T { const db = getDatabase(); db.exec("BEGIN IMMEDIATE"); try { const result = callback(); db.exec("COMMIT"); return result; } catch (error) { db.exec("ROLLBACK"); throw error; } }
export function insertId() { return randomUUID(); }
export function normalizeSlug(value: string) { return slugify(value); }
export function getProductRecordById(id: string) {
  const product = row<Record<string, unknown>>(`${productSelect} WHERE p.id=?`, id);
  return product ? mapProduct(product) : undefined;
}
export function getCategoryRecordById(id: string) { return row<Record<string, unknown>>("SELECT * FROM categories WHERE id=?", id); }
export function getSubcategoryRecordById(id: string) { return row<Record<string, unknown>>("SELECT * FROM subcategories WHERE id=?", id); }
export function getImageReferenceCount(url: string) { return Number(row<{ count: number }>("SELECT COUNT(*) AS count FROM product_images WHERE url=?", url)?.count ?? 0); }
export function canUseSubcategory(categoryId: string, subcategoryId: string) {
  return Boolean(row("SELECT id FROM subcategories WHERE id=? AND category_id=?", subcategoryId, categoryId));
}
export function loginIsBlocked(key: string) {
  const attempt = row<{ attempts: number; window_started: number; blocked_until: number }>("SELECT * FROM admin_rate_limits WHERE key=?", key);
  const now = Date.now();
  if (!attempt) return false;
  if (attempt.blocked_until > now) return true;
  if (now - attempt.window_started > 15 * 60 * 1000) execute("DELETE FROM admin_rate_limits WHERE key=?", key);
  return false;
}
export function recordLoginFailure(key: string) {
  const now = Date.now();
  const previous = row<{ attempts: number; window_started: number }>("SELECT attempts, window_started FROM admin_rate_limits WHERE key=?", key);
  const withinWindow = previous && now - previous.window_started < 15 * 60 * 1000;
  const attempts = withinWindow ? Number(previous.attempts) + 1 : 1;
  const windowStarted = withinWindow ? Number(previous.window_started) : now;
  execute("INSERT INTO admin_rate_limits (key, attempts, window_started, blocked_until) VALUES (?,?,?,?) ON CONFLICT(key) DO UPDATE SET attempts=excluded.attempts, window_started=excluded.window_started, blocked_until=excluded.blocked_until", key, attempts, windowStarted, attempts >= 5 ? now + 15 * 60 * 1000 : 0);
}
export function clearLoginFailures(key: string) { execute("DELETE FROM admin_rate_limits WHERE key=?", key); }

