import { APIEndpoint } from "@/lib/api/api-endpoints";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) return new Response(null, { status: 400 });
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, { status: 403 });
  }

  try {
    const response = await fetch(`${APIEndpoint.base_url}/contents/${id}/share`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return new Response(null, { status: response.status === 404 ? 404 : 502 });

    const result = await response.json();
    const count = result?.data?.share_count;
    if (!Number.isSafeInteger(count) || count < 0) return new Response(null, { status: 502 });

    return Response.json({ count }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response(null, { status: 502 });
  }
}
