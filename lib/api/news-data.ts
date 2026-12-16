import type { DivisionType } from "@/lib/types/district.page";
import { ApiInvalidResponseError } from "./client";

type Row = Record<string, unknown>;
const record = (value: unknown): value is Row =>
  !!value && typeof value === "object" && !Array.isArray(value);
const text = (value: unknown) => typeof value === "string" && !!value.trim();
export const validId = (id: unknown) =>
  (typeof id === "number" || typeof id === "string") &&
  /^[1-9]\d*$/.test(String(id)) && Number.isSafeInteger(Number(id));

export function rows(value: unknown): Row[] {
  return Array.isArray(value) ? value.filter(record) : [];
}

export function locations(value: unknown) {
  return rows(value).filter((item): item is Row & DivisionType =>
    validId(item.id) && (text(item.name_bn) || text(item.name))
  );
}

const validAlias = (alias: unknown) => typeof alias === "string" &&
  /^[a-z-]+$/.test(alias) && !["undefined", "null"].includes(alias);

function relation(value: unknown) {
  if (!record(value) || !text(value.name) || !validAlias(value.alias)) throw new ApiInvalidResponseError();
  return value;
}

// The URL comes from Laravel, never the visitor's route. Only repair a missing
// relation when the canonical path or foreign key identifies its parent.
export async function restoreCategory<T>(
  value: T,
  expected: string | number,
  byId: (id: number) => Promise<unknown>,
  bySlug: (slug: string) => Promise<unknown>,
): Promise<T> {
  if (!record(value) || !validId(value.id)) return value;
  if (record(value.category) && validAlias(value.category.alias) && text(value.category.name)) return value;
  const path = typeof value.full_url === "string" &&
    /^(?:https?:\/\/(?:www\.)?dailyadin\.com)?\/([a-z-]+)\/(?:[a-z-]+\/)?([^/?#]+)\/?$/.exec(value.full_url);
  const slug = path && path[2] === String(expected) && validAlias(path[1]) ? path[1] : null;
  const id = validId(value.category_id) ? Number(value.category_id) : null;
  const parent = slug ? await bySlug(slug) : id ? await byId(id) : null;
  if (!record(parent) || (id && Number(parent.id) !== id) || (slug && parent.alias !== slug)) return value;
  return { ...value, category: parent };
}

// Keep extra Laravel fields intact for metadata, JSON-LD and the article body.
export function article<T>(value: T, id: number): T {
  if (!record(value) || !validId(value.id) || Number(value.id) !== Number(id) ||
      !text(value.full_url) || !text(value.heading)) throw new ApiInvalidResponseError();
  const category = relation(value.category);
  const seen = new Set([Number(id)]);
  const next_ids = rows(value.next_ids).filter((item) => {
    if (!validId(item.id) || seen.has(Number(item.id))) return false;
    seen.add(Number(item.id));
    return true;
  });
  return { ...value, category, next_ids, tags: rows(value.tags).filter((tag) => text(tag.full_url)) };
}

export function categoryData<T>(value: T, sub = false): T {
  if (!record(value) || !validId(value.id) || !text(value.name) || !text(value.full_url)) {
    throw new ApiInvalidResponseError();
  }
  return {
    ...value,
    ...(sub && { category: relation(value.category) }),
    subcategories: rows(value.subcategories).filter((item) => text(item.alias) && text(item.full_url)),
    position_contents: rows(value.position_contents).filter((item) => validId(item.id)),
  };
}

export function contentPage<T>(value: T): T {
  if (!record(value) || !Array.isArray(value.data)) throw new ApiInvalidResponseError();
  return {
    ...value,
    data: rows(value.data).filter((item) => validId(item.id)),
    last_page: validId(value.last_page) ? Number(value.last_page) : 1,
  };
}

export function sections<T>(value: T): T {
  if (!record(value)) throw new ApiInvalidResponseError();
  const result: Row = { ...value };
  for (const [key, section] of Object.entries(value)) {
    if (record(section) && key !== "star_program" && "contents" in section) {
      result[key] = { ...section, contents: rows(section.contents) };
    }
  }
  return result as T;
}

export function homepage<T>(value: T, include?: string): T {
  const result = sections(value);
  if (!record(result) || !Object.keys(result).length) throw new ApiInvalidResponseError();
  const hasNews = (key: string) => {
    const section = result[key];
    return record(section) && Array.isArray(section.contents) && section.contents.length > 0;
  };
  if (include?.split(",").includes("lead") &&
      !["lead", "recent", "national", "politics", "popular"].some(hasNews)) {
    throw new ApiInvalidResponseError();
  }
  return result;
}
