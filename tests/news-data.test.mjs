import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

function load(name, dependencies = {}) {
  const source = readFileSync(new URL("../lib/api/" + name + ".ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const result = {};
  new Function("exports", "require", outputText)(result, (key) => dependencies[key]);
  return result;
}

const client = load("client");
const { article, categoryData, contentPage, homepage, restoreCategory } = load("news-data", { "./client": client });
const category = { id: 1, name: "News", alias: "news", full_url: "/news" };
const item = { id: 9, heading: "Title", full_url: "/news/9", category, meta_title: "SEO" };

test("only broken relations need a lookup and the parent must match", async (t) => {
  const byId = t.mock.fn(async () => category);
  const bySlug = t.mock.fn(async () => category);
  const repair = (data, key = 9) => restoreCategory(data, key, byId, bySlug);
  assert.equal(await repair(item), item);
  assert.equal(bySlug.mock.callCount() + byId.mock.callCount(), 0);
  const broken = { ...item, category: null };
  assert.equal((await repair(broken)).category, category);
  assert.equal((await repair({ ...broken, full_url: "/news/local" }, "local")).category, category);
  assert.equal((await repair({ ...broken, category_id: 7 })).category, null);
  assert.equal((await repair({ ...broken, full_url: "/news/8" })).category, null);
  assert.equal((await repair({ ...broken, full_url: "https://other.example/news/9" })).category, null);
  assert.equal(bySlug.mock.callCount(), 3);
  assert.equal((await repair({ ...broken, full_url: "/9", category_id: 1 })).category, category);
  assert.equal(byId.mock.callCount(), 1);
});

test("missing parents cannot reach article or subcategory redirects", () => {
  for (const parent of [null, undefined, {}, { name: "News" }, { ...category, alias: "undefined" },
    { ...category, alias: "/bad" }, { ...category, name: null }]) {
    assert.throws(() => article({ ...item, category: parent }, 9), client.ApiInvalidResponseError);
    assert.throws(() => categoryData({ ...category, category: parent }, true), client.ApiInvalidResponseError);
  }
  for (const bad of [null, undefined, [], {}, { ...category, id: null }]) {
    assert.throws(() => categoryData(bad), client.ApiInvalidResponseError);
  }
});

test("article metadata survives and the scroll queue contains unique valid IDs", () => {
  const result = article({ ...item, next_ids: [null, { id: 9 }, { id: 10 }, { id: "10" }] }, "9");
  assert.equal(result.meta_title, item.meta_title);
  assert.equal(result.full_url, item.full_url);
  assert.deepEqual(result.next_ids, [{ id: 10 }]);
  assert.throws(() => article(item, 10), client.ApiInvalidResponseError);
});

test("empty lists are valid, missing page data and empty homepage are errors", () => {
  assert.deepEqual(contentPage({ data: [] }), { data: [], last_page: 1 });
  assert.deepEqual(contentPage({ data: [null, item], last_page: "2" }).data, [item]);
  assert.throws(() => contentPage(null), client.ApiInvalidResponseError);
  for (const bad of [null, {}, { lead: { contents: [null] } }]) {
    assert.throws(() => homepage(bad, "lead,recent"), client.ApiInvalidResponseError);
  }
  assert.deepEqual(homepage({ lead: { contents: [null, item] } }, "lead").lead.contents, [item]);
});

test("confirmed 404, upstream failure and body timeout stay distinct", async (t) => {
  const url = "http://localhost/api/v1/contents/9";
  const request = () => client.apiRequest({ url, method: "GET", timeoutMs: 30 });
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(request, client.isApiNotFoundError);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(request, (err) => err.status === 503 && !client.isApiNotFoundError(err));
  fetch.mock.mockImplementation(async (_, { signal }) => ({
    ok: true,
    json: () => new Promise((_, reject) => signal.addEventListener("abort", reject, { once: true })),
  }));
  await assert.rejects(request, client.ApiTimeoutError);
});
