import type { NavbarMenuItem } from "@/lib/types/common.types";

// Previously the primary menu went directly from entertainment to videos.
const mainOrder = ["latest", "national", "politics", "politic", "international", "country", "dhaka", "sports", "sport", "bussiness", "business", "entertainment", "literature", "lifestyle", "healthy", "health", "law-crime", "feature", "education", "job", "jobs", "videos"];
const menuLabels: Record<string, string> = {
  latest: "সর্বশেষ", national: "জাতীয়", politics: "রাজনীতি", international: "আন্তর্জাতিক",
  country: "সারাদেশ", sports: "খেলা", entertainment: "বিনোদন",
  literature: "শিল্প ও সাহিত্য", lifestyle: "লাইফস্টাইল", politic: "রাজলোক", dhaka: "প্রান্তলোক", bussiness: "বাণিজ্য", business: "বাণিজ্য", sport: "ক্রীড়ালোক", healthy: "স্বাস্থ্য পরামর্শ", "law-crime": "আইন-অপরাধ", feature: "ফিচারলোক", education: "শিক্ষাঙ্গনলোক", job: "কর্মলোক", videos: "ভিডিও ঘর",
};
export const MORE_MENU_HREF = "#more-categories";

export function childMenuHref(parent: NavbarMenuItem, child: NavbarMenuItem) {
  if (child.isCat || child.href.startsWith("/") || /^https?:\/\//i.test(child.href)) return child.href;
  return parent.isMegaMenu ? `/${child.href}` : `${parent.href.replace(/\/$/, "")}/${child.href}`;
}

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
  items=(items||[]).filter(Boolean); return order ? prioritize(items, order, (item) => slug(key(item))) : items;
}

export function orderHeaderMenus(menus: NavbarMenuItem[] | null) {
  if (!menus?.length) return [];
  const prepared = menus.map((item) => item.children
    ? { ...item, children: orderSubsections(item.href, item.children, (child) => child.href) }
    : item);
  if (!prepared.some((item) => slug(item.href) === "latest")) {
    prepared.push({ text: "সর্বশেষ", href: "/latest" });
  }
  for (const category of ["literature", "lifestyle"]) {
    if (prepared.some((item) => slug(item.href) === category)) continue;
    const group = prepared.find((item) => item.children?.some((child) => slug(child.href) === category));
    const child = group?.children?.find((item) => slug(item.href) === category);
    if (group && child) prepared.push({ ...child, href: childMenuHref(group, child) });
  }
  if (!prepared.some((item) => slug(item.href) === "videos")) {
    const videos = prepared.flatMap((item) => item.children ?? []).find((item) => slug(item.href) === "videos");
    prepared.push({ text: videos?.text ?? "ভিডিও ঘর", href: "/videos" });
  }
  // Previously all categories were rendered at the top level after sorting.
  const primary = prioritize(prepared.filter((item) => mainOrder.includes(slug(item.href))), mainOrder, (item) => slug(item.href))
    .map((item) => ({
      ...item,
      text: menuLabels[slug(item.href)] ?? item.text,
      // Category children previously appeared in header dropdowns.
      // children: item.children,
      children: ["lifestyle", "entertainment", "sports", "country", "national"].includes(slug(item.href)) ? undefined : item.children,
    }));
  const more = new Map<string, NavbarMenuItem>();
  const primaryLinks = new Set(primary.map((item) => slug(item.href)));
  for (const item of prepared) {
    if (primaryLinks.has(slug(item.href))) continue;
    if (!item.isMegaMenu || item.href !== "/") more.set(item.href, { text: item.text, href: item.href, isCat: true });
    for (const child of item.children ?? []) {
      const href = childMenuHref(item, child);
      if (primary.some((entry) => entry.href === href)) continue;
      more.set(href, { text: item.isMegaMenu ? child.text : `${item.text} · ${child.text}`, href, isCat: true });
    }
  }
  return more.size ? [...primary, { text: "আরও", href: MORE_MENU_HREF, isMegaMenu: true, children: [...more.values()] }] : primary;
}
