import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authenticateGatewayUser = vi.hoisted(() => vi.fn());
const checkJevRateLimit = vi.hoisted(() => vi.fn());

vi.mock("@/lib/jev/verify-token", () => ({ authenticateGatewayUser }));
vi.mock("@/lib/jev/rate-limit", () => ({ checkJevRateLimit }));

import { guardJevRequest, JEV_MAX_TASK_LENGTH } from "@/lib/jev/guard";

const post = (body: unknown) =>
  new Request("http://localhost/api/jev/classify", {
    method: "POST",
    headers: { authorization: "Bearer test-token" },
    body: JSON.stringify(body),
  });

describe("guardJevRequest", () => {
  beforeEach(() => {
    authenticateGatewayUser.mockReset();
    checkJevRateLimit.mockReset();
    checkJevRateLimit.mockReturnValue({ allowed: true });
    vi.stubEnv("TYPESAFE_API_KEY", "test-key");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("rejects a request without a valid gateway token", async () => {
    authenticateGatewayUser.mockResolvedValue(null);

    const result = await guardJevRequest(post({ task: "hello" }));

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });

  it("rejects roles that must not spend Jev quota", async () => {
    authenticateGatewayUser.mockResolvedValue({ id: "u1", role: "STUDENT" });

    const result = await guardJevRequest(post({ task: "hello" }));

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(403);
  });

  it("rejects a task longer than the limit", async () => {
    authenticateGatewayUser.mockResolvedValue({ id: "u1", role: "TUTOR" });

    const result = await guardJevRequest(
      post({ task: "a".repeat(JEV_MAX_TASK_LENGTH + 1) }),
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(413);
  });

  it("rejects when the per-user rate limit is exhausted", async () => {
    authenticateGatewayUser.mockResolvedValue({ id: "u1", role: "TUTOR" });
    checkJevRateLimit.mockReturnValue({ allowed: false, retryAfterSeconds: 42 });

    const result = await guardJevRequest(post({ task: "hello" }));

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(429);
      expect(result.response.headers.get("Retry-After")).toBe("42");
    }
  });

  it("passes the authenticated caller and task through when allowed", async () => {
    authenticateGatewayUser.mockResolvedValue({ id: "u1", role: "TUTOR" });

    const result = await guardJevRequest(post({ task: "  hello  " }));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.caller).toEqual({ id: "u1", role: "TUTOR" });
      expect(result.task).toBe("  hello  ");
      expect(checkJevRateLimit).toHaveBeenCalledWith("u1");
    }
  });
});
