import { APIEndpoint } from "@/lib/api/api-endpoints";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) return new Response(null, { status: 400 });
  try {
    const response = await fetch(`${APIEndpoint.base_url}/contents/${id}/view`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    return new Response(null, { status: response.ok ? 204 : 502 });
  } catch {
    return new Response(null, { status: 502 });
  }
}
