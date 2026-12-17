import type { NavbarMenuItem } from "@/lib/types/common.types";

// Previously the primary menu went directly from entertainment to videos.
const mainOrder = ["latest", "national", "politics", "international", "country", "sports", "entertainment", "literature", "lifestyle", "videos"];
const menuLabels: Record<string, string> = {
  latest: "সর্বশেষ", national: "জাতীয়", politics: "রাজনীতি", international: "আন্তর্জাতিক",
  country: "সারাদেশ", sports: "খেলা", entertainment: "বিনোদন",
  literature: "শিল্প ও সাহিত্য", lifestyle: "লাইফস্টাইল", videos: "ভিডিও ঘর",
};
export const MORE_MENU_HREF = "#more-categories";

// The live menu still returns these legacy paths.
const menuPathAliases = new Map([
  ["/natioanl", "/national"],
  ["/capitalcity", "/capital-city"],
  ["/sciense", "/science"],
  ["/campucs", "/campus"],
  ["/medias", "/media"],
  ["/festibal", "/festival"],
  ["/provash", "/probash"],
  ["/opinyon", "/opinion"],
  ["/intervieuw", "/interview"],
  ["/agriculcure", "/agriculture"],
  ["/entreprenur", "/entrepreneur"],
  ["/literatures", "/literature"],
  ["/news-buletin", "/news-bulletin"],
  ["/photo", "/photos"],
  ["/video", "/videos"],
  ["/archives", "/archive"],
  ["/feature/woman", "/feature/women"],
]);

export function childMenuHref(parent: NavbarMenuItem, child: NavbarMenuItem) {
  // Previously absolute category paths were returned without resolving aliases.
  if (child.href.startsWith("/") || /^https?:\/\//i.test(child.href)) {
    return menuPathAliases.get(child.href) ?? child.href;
  }
  const href = child.isCat || parent.isMegaMenu
    ? `/${child.href}`
    : `${parent.href.replace(/\/$/, "")}/${child.href}`;
  return menuPathAliases.get(href) ?? href;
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
  return order ? prioritize(items, order, (item) => slug(key(item))) : items;
}

export function orderHeaderMenus(menus: NavbarMenuItem[] | null) {
  if (!menus?.length) return [];
  const prepared: NavbarMenuItem[] = menus.map((item) => {
    const href = menuPathAliases.get(item.href) ?? item.href;
    return {
      ...item,
      href,
      children: item.children && orderSubsections(href, item.children, (child) => child.href),
    };
  });
  if (!prepared.some((item) => slug(item.href) === "latest")) {
    prepared.push({ text: "সর্বশেষ", href: "/latest" });
  }
  for (const category of ["literature", "lifestyle"]) {
    if (prepared.some((item) => slug(item.href) === category)) continue;
    const group = prepared.find((item) =>
      item.children?.some((child) => slug(childMenuHref(item, child)) === category)
    );
    const child = group && group.children?.find((item) => slug(childMenuHref(group, item)) === category);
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
      text: menuLabels[slug(item.href)],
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
