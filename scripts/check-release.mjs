// Probe rendered HTML directly on the origin. No browser scripts or view POSTs.
const port = Number(process.argv[2] || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
const origin = "http://127.0.0.1:" + port;
const signal = AbortSignal.timeout(15000);

async function get(path) {
  const response = await fetch(origin + path, {
    signal,
    redirect: "error",
    headers: { Accept: "text/html", "User-Agent": "DailyAdin-Readiness" },
  });
  if (response.status !== 200) throw new Error(path + " HTTP " + response.status);
  return response;
}

function sitePath(href) {
  const url = new URL(href, "https://www.dailyadin.com");
  if (!["dailyadin.com", "www.dailyadin.com"].includes(url.hostname)) return "";
  return url.pathname.replace(/\/$/, "") || "/";
}

async function page(path) {
  const html = await (await get(path)).text();
  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
  if (!canonical || sitePath(canonical) !== path ||
      /NEXT_HTTP_ERROR_FALLBACK|<template\b[^>]*data-dgst="[^"]+"/.test(html)) {
    throw new Error("Invalid rendered page " + path);
  }
  return html;
}

const home = await page("/");
const paths = Array.from(home.matchAll(/<a\b[^>]*\shref="([^"]+)"/gi), (m) => sitePath(m[1]));
const article = paths.find((path) => /^\/(?!videos\/|photos\/)[a-z-]+\/[1-9]\d*$/.test(path));
const asset = home.match(/<script\b[^>]*src="(\/_next\/static\/[^"]+\.js)"/)?.[1];
if (!article || !asset) throw new Error("Missing news links or Next.js assets");
const category = article.slice(0, article.lastIndexOf("/"));
const [, news, script] = await Promise.all([page(category), page(article), get(asset)]);
if (!/<h1\b[^>]*>[\s\S]*?<\/h1>/.test(news) || !/"@type"\s*:\s*"NewsArticle"/.test(news)) {
  throw new Error("Missing article heading or structured data");
}
if (!/javascript/.test(script.headers.get("content-type") || "") || !(await script.arrayBuffer()).byteLength) {
  throw new Error("Invalid Next.js asset");
}
console.log("Verified homepage, category, article and asset", category, article);
