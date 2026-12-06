import type { NavbarMenuItem } from "@/lib/types/common.types";

const mainOrder = ["latest", "national", "politics", "international", "country", "sports", "entertainment", "videos"];

const subsectionOrders: Record<string, string[]> = {
  international: ["asia", "europe", "africa", "usa", "others", "south-america", "india", "pakistan", "china", "middle-east"],
  entertainment: ["bollywood", "hollywood", "dhallywood", "tollywood", "television", "music", "others", "entertainment-photos", "ott", "stage"],
};

function slug(href: string) {
  return href.split(/[?#]/)[0].replace(/\/+$/, "").split("/").pop() ?? "";
}

function prioritize<T>(items: T[], order: string[], key: (item: T) => string) {
  const ranks = new Map(order.map((value, index) => [value, index]));
  return [...items].sort((a, b) => (ranks.get(key(a)) ?? order.length) - (ranks.get(key(b)) ?? order.length));
}

export function orderSubsections<T>(category: string, items: T[], key: (item: T) => string) {
  const order = subsectionOrders[slug(category)];
  return order ? prioritize(items, order, (item) => slug(key(item))) : items;
}

export function orderHeaderMenus(menus: NavbarMenuItem[] | null) {
  if (!menus?.length) return [];
  const prepared = menus.map((item) => item.children
    ? { ...item, children: orderSubsections(item.href, item.children, (child) => child.href) }
    : item);
  if (!prepared.some((item) => slug(item.href) === "latest")) {
    prepared.push({ text: "সর্বশেষ", href: "/latest" });
  }
  if (!prepared.some((item) => slug(item.href) === "videos")) {
    const videos = prepared.flatMap((item) => item.children ?? []).find((item) => slug(item.href) === "videos");
    prepared.push({ text: videos?.text ?? "ভিডিও ঘর", href: "/videos" });
  }
  return prioritize(prepared, mainOrder, (item) => slug(item.href));
}
