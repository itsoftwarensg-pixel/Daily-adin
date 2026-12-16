/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test runs directly under node --test. */
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Compile the actual shared implementation and route without a second test-only engine.
function loadTs(relativePath) {
  const filename = path.resolve(__dirname, "..", relativePath);
  const output = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const compiled = { exports: {} };
  const localRequire = (name) => name.startsWith("@/") ? loadTs(`${name.slice(2)}.ts`) : require(name);
  new Function("require", "module", "exports", output)(localRequire, compiled, compiled.exports);
  return compiled.exports;
}
const { convertBangla, MAX_CONVERTER_LENGTH } = loadTs("lib/utils/bangla-converter.ts");
const { POST } = loadTs("app/api/converter/route.ts");

test("known Bijoy press text converts in both directions", () => {
  assert.equal(convertBangla("Avwg evsjvq Mvb MvB", "bijoy-to-unicode").normalize("NFC"), "আমি বাংলায় গান গাই".normalize("NFC"));
  assert.equal(convertBangla("বাংলাদেশ", "unicode-to-bijoy"), "evsjv‡`k");
  assert.equal(convertBangla("শিক্ষা", "unicode-to-bijoy"), "wk¶v");
});

test("conjuncts, reph, vowel signs, digits and paragraph spacing survive round trips", () => {
  for (const text of ["দৈনিক এদিন", "কর্ম অর্থ সূর্য", "ক্ষ জ্ঞ ত্র শ্র র্ক ক্র ন্দ্র", "কি কী কু কূ কৃ কে কৈ কো কৌ", "চাঁদ রং দুঃখ", "ড় ঢ় য়", "০১২৩৪৫৬৭৮৯", "বাংলা  ভাষা\n\nআমার দেশ\tবাংলাদেশ।"]) {
    assert.equal(convertBangla(convertBangla(text, "unicode-to-bijoy"), "bijoy-to-unicode").normalize("NFC"), text.normalize("NFC"), text);
  }
});

test("empty input and non-Bangla Unicode input remain intact", () => {
  assert.equal(convertBangla("", "bijoy-to-unicode"), "");
  assert.equal(convertBangla("Hello 2026 https://dailyadin.com 😀", "unicode-to-bijoy"), "Hello 2026 https://dailyadin.com 😀");
});

test("rejects unknown directions and excessive input", () => {
  assert.throws(() => convertBangla("বাংলা", "unknown"), TypeError);
  assert.throws(() => convertBangla("ক".repeat(MAX_CONVERTER_LENGTH + 1), "unicode-to-bijoy"), RangeError);
});

function request(body, contentType = "application/json") {
  return new Request("http://localhost/api/converter", { method: "POST", headers: { "Content-Type": contentType }, body });
}

test("API converts both directions with no-store response", async () => {
  for (const direction of ["unicode-to-bijoy", "bijoy-to-unicode"]) {
    const text = direction === "unicode-to-bijoy" ? "বাংলাদেশ" : "evsjv‡`k";
    const response = await POST(request(JSON.stringify({ text, direction })));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { direction, text: convertBangla(text, direction) });
  }
});

test("API rejects malformed bodies, wrong types and oversized text", async () => {
  for (const [body, expected] of [["{", 400], ["null", 422], ["[]", 422], ['{"text":123}', 422], [JSON.stringify({ text: "hi", direction: "unknown" }), 422], [JSON.stringify({ text: "ক".repeat(MAX_CONVERTER_LENGTH + 1), direction: "unicode-to-bijoy" }), 422], [" ".repeat(160001), 413]]) {
    assert.equal((await POST(request(body))).status, expected);
  }
  assert.equal((await POST(request("text", "text/plain"))).status, 415);
});

test("API accepts empty text without losing whitespace in normal input", async () => {
  for (const text of ["", " বাংলা\n\nদেশ \t"]) {
    const response = await POST(request(JSON.stringify({ text, direction: "unicode-to-bijoy" })));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).text, convertBangla(text, "unicode-to-bijoy"));
  }
});
