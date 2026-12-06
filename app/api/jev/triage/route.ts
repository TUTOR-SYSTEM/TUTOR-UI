import { guardJevRequest } from "@/lib/jev/guard";
import { triageTask } from "@/lib/jev/triage";

export async function POST(request: Request): Promise<Response> {
  const guard = await guardJevRequest(request);
  if (!guard.ok) return guard.response;

  try {
    return Response.json(await triageTask(guard.task));
  } catch (err) {
    return Response.json(
      { message: err instanceof Error ? err.message : "Jev lỗi" },
      { status: 502 },
    );
  }
}
