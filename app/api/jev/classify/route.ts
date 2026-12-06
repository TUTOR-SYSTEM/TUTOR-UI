import { classifyComplexity } from "@/lib/jev/classify";
import { guardJevRequest } from "@/lib/jev/guard";

export async function POST(request: Request): Promise<Response> {
  const guard = await guardJevRequest(request);
  if (!guard.ok) return guard.response;

  try {
    return Response.json(await classifyComplexity(guard.task));
  } catch (err) {
    return Response.json(
      { message: err instanceof Error ? err.message : "Jev lỗi" },
      { status: 502 },
    );
  }
}
