export function GET() {
  return Response.json({
    success: true,
    data: { status: "ok" },
    message: "OK",
  });
}
