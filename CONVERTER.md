# Bangla converter

Public page: `/converter`. Header and footer links point to it. The page follows the stacked Unicode/Bijoy editor pattern at https://samakal.com/converter using Daily Adin's existing white canvas, Bengali typography, red primary action and neutral borders. No external scripts or fonts are loaded for conversion.

The browser and Next.js server share `lib/utils/bangla-converter.ts`, powered by the pinned MIT-licensed `@kovapdf/bijoy-unicode` package (https://github.com/KovaPDF/bijoy-unicode). The browser converts locally; it does not send or persist editor text. Classic Bijoy 2000/SutonnyMJ output is used. SutonnyMJ must be installed locally or selected in the destination publishing application to display that output as Bengali. Mixed English text in the Bijoy editor is interpreted as Bijoy codes.

## Backend API

The backend handler runs in the existing **Next.js application**, not Laravel. Deploy the updated Next.js app and its dependency lockfiles; no Laravel migration, PHP dependency or admin publishing change is needed.

`POST /api/converter`, with `Content-Type: application/json`:

```json
{"text":"বাংলাদেশ","direction":"unicode-to-bijoy"}
```

Response:

```json
{"text":"evsjv‡`k","direction":"unicode-to-bijoy"}
```

The reverse direction is `bijoy-to-unicode`. Responses use `Cache-Control: no-store`. The handler does not log or save submitted text. Maximum input is 20,000 UTF-16 code units and 160,000 request bytes, including chunked bodies. Invalid JSON returns 400, oversized bodies 413, unsupported content types 415 and invalid fields 422. Empty strings are accepted. Other HTTP methods use Next.js's default 405 handling.

## Validation

Run `node --test tests/converter.test.cjs` and `npm run build` from this directory. Tests cover known Bijoy fixtures, conjuncts, reph, vowel signs, numerals, whitespace, both API directions, invalid input and limits. A compatibility fix normalizes standalone classic `¶` to the equivalent `ÿ` glyph before decoding, because the upstream engine otherwise preserves a standalone `¶` as punctuation.
