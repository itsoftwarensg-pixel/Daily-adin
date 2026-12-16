import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as runtime from "react/jsx-runtime";

function load(file, imports = {}) {
  const source = readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  });
  const result = {};
  new Function("exports", "require", outputText)(result, (key) =>
    key === "react/jsx-runtime" ? runtime : imports[key] ?? {});
  return result;
}

function find(element, type) {
  if (Array.isArray(element)) {
    for (const child of element) {
      const match = find(child, type);
      if (match) return match;
    }
  }
  if (element?.type === type) return element.props;
  if (element?.props) return find(element.props.children, type);
}

test("writer link requires a URL and preserves custom bylines", () => {
  const { DetailsLeftSidebarDetails } = load("lib/features/details/left-sidebar.tsx", {
    react: { useState: () => [false] },
    "@/lib/components/common/site-link": { default: "writer-link" },
  });
  const render = (writer) => find(DetailsLeftSidebarDetails({
    contentDetails: { full_url: "/news/1", heading: "Title", writer },
  }), "writer-link");
  for (const writer of [null, {}, { name: "Staff" }, { name: "Staff", full_url: "undefined" },
    { name: "Staff", full_url: "/author/staff", custom_writer: "Guest" }]) {
    assert.equal(render(writer), undefined);
  }
  assert.equal(render({ name: "Staff", full_url: "/author/staff" }).href, "/author/staff");
});

test("all content filters use the canonical Laravel path and preserve query parameters", () => {
  const { APIEndpoint } = load("lib/api/api-endpoints.ts", {
    "../config/constant": { BASE_URL: "https://example.org/api/v1" },
  });
  for (const [key, filter] of Object.entries({
    Category: "category", SubCategory: "subcategory", Division: "division",
    District: "district", Upazila: "upazila", Topic: "tag", Writer: "writer",
  })) {
    assert.equal(APIEndpoint.content["getBy" + key + "Id"](7, 2, 15),
      "https://example.org/api/v1/contents?for=" + filter + "&id=7&page=2&limit=15");
  }
});

test("load more uses matching page sizes, blocks simultaneous clicks and skips duplicate IDs", async () => {
  const config = load("lib/config/constant.ts");
  for (const [name, size] of Object.entries({
    SUB_CATEGORY: 15, DIVISION: 15, DISTRICT: 15, UPAZILA: 15,
    CATEGORY: 10, AJKER_PATRIKA_CATEGORY: 10, TOPIC: 10, WRITER: 10,
  })) {
    let contents;
    const calls = [];
    const List = load("lib/components/load-more-content/index.tsx", {
      "@/lib/config/constant": config,
      "@/app/actions/content": new Proxy({}, { get: () => async (...args) => {
        calls.push(args);
        return { data: [{ id: "1" }, { id: 2 }, { id: 2 }, { id: 3 }] };
      }}),
      react: {
        useRef: (current) => ({ current }),
        useState: (value) => {
          if (typeof value !== "function") return [value, () => {}];
          contents = value();
          return [contents, (update) => { contents = update(contents); }];
        },
      },
    }).default;
    const button = find(List({
      type: config.LOAD_MORE_TYPES[name], id: 7, excludeIDs: [3],
      loadMoreContents: { contents: [{ id: 1 }], last_page: 2 },
    }), "button");
    await Promise.all([button.onClick(), button.onClick()]);
    assert.deepEqual(calls, [[7, 2, size]], name);
    assert.deepEqual(contents.map((item) => item.id), [1, 2], name);
  }
});
