import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchBlogStorySafe } from "./blog-story-service";
import { blogStoryApiEntry } from "./blog-story.fixture";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("fetchBlogStorySafe", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("requests /content/story-webs/:slug and maps the entry", async () => {
    const fetchSpy = vi.fn(async () =>
      jsonResponse({ success: true, data: blogStoryApiEntry, error: null }),
    );
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const content = await fetchBlogStorySafe("whats-fresh-this-winter");

    const [input] = fetchSpy.mock.calls.at(-1) as unknown as [unknown];
    const url = new URL(String(input), "https://api.stage.freshterra.in");
    expect(url.pathname).toMatch(
      /\/api\/v1\/content\/story-webs\/whats-fresh-this-winter$/,
    );
    expect(content?.title).toBe(
      "What’s Fresh This Winter: 8 Picks Worth Buying Now",
    );
  });

  it("returns null for an unknown slug", async () => {
    globalThis.fetch = vi.fn(async () =>
      jsonResponse(
        {
          success: false,
          data: null,
          error: { code: "NOT_FOUND", message: "content not found" },
        },
        404,
      ),
    ) as unknown as typeof fetch;

    await expect(fetchBlogStorySafe("nope")).resolves.toBeNull();
  });
});
