import { NextResponse } from "next/server";
import { convertBangla, MAX_CONVERTER_LENGTH } from "@/lib/utils/bangla-converter";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 160_000;
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Content-Type must be application/json." }, { status: 415, headers });
  }

  // Bound streamed bodies too: Content-Length is optional and cannot be trusted.
  const reader = request.body?.getReader();
  if (!reader) return NextResponse.json({ error: "A JSON body is required." }, { status: 400, headers });
  let body = "";
  let size = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let payload: unknown;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: "Request body is too large." }, { status: 413, headers });
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400, headers });
  } finally {
    reader.releaseLock();
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Expected a JSON object." }, { status: 422, headers });
  }
  const { text, direction } = payload as Record<string, unknown>;
  if (typeof text !== "string" || text.length > MAX_CONVERTER_LENGTH ||
      (direction !== "unicode-to-bijoy" && direction !== "bijoy-to-unicode")) {
    return NextResponse.json({ error: `Supply text (maximum ${MAX_CONVERTER_LENGTH} characters) and a valid direction.` }, { status: 422, headers });
  }
  return NextResponse.json({ text: convertBangla(text, direction), direction }, { headers });
}
