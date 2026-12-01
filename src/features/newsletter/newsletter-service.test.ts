import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FreshTerraApiError } from "@/lib/clients/freshterra-api";

import {
  NEWSLETTER_FAILED,
  NEWSLETTER_INVALID_EMAIL,
  NEWSLETTER_RATE_LIMITED,
  newsletterErrorMessage,
  subscribeToNewsletter,
} from "./newsletter-service";

function envelope(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("subscribeToNewsletter", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("POSTs only the trimmed email through the /bff proxy, with no auth header", async () => {
    fetchMock.mockResolvedValue(
      envelope(200, { success: true, data: { subscribed: true }, error: null }),
    );

    await subscribeToNewsletter("  jane@example.com ");

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/bff/api/v1/newsletter/subscribe");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      email: "jane@example.com",
    });
    expect(init?.headers).not.toHaveProperty("authorization");
  });

  it("sends `source` only when given", async () => {
    fetchMock.mockResolvedValue(
      envelope(200, { success: true, data: { subscribed: true }, error: null }),
    );

    await subscribeToNewsletter("jane@example.com", { source: "blog-detail" });

    expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body))).toEqual({
      email: "jane@example.com",
      source: "blog-detail",
    });
  });

  it("rejects an invalid or over-long email before calling the API", async () => {
    await expect(subscribeToNewsletter("jane@")).rejects.toThrow();
    await expect(
      subscribeToNewsletter(`${"a".repeat(250)}@x.co`),
    ).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [400, "VALIDATION_FAILED", NEWSLETTER_INVALID_EMAIL],
    [429, "RATE_LIMITED", NEWSLETTER_RATE_LIMITED],
    [503, "SERVICE_UNAVAILABLE", NEWSLETTER_FAILED],
  ])("maps HTTP %i to the agreed message", async (status, code, message) => {
    fetchMock.mockResolvedValue(
      envelope(status, { success: false, data: null, error: { code } }),
    );

    const error = await subscribeToNewsletter("jane@example.com").catch(
      (err: unknown) => err,
    );

    expect(error).toBeInstanceOf(FreshTerraApiError);
    expect(newsletterErrorMessage(error)).toBe(message);
  });

  it("treats a network failure as temporarily unavailable", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    const error = await subscribeToNewsletter("jane@example.com").catch(
      (err: unknown) => err,
    );

    expect(newsletterErrorMessage(error)).toBe(NEWSLETTER_FAILED);
  });
});
