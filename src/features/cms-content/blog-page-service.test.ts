import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchBlogPageContentSafe,
  getBlogPageContent,
} from "./blog-page-service";
import { blogApiEntry } from "./blog-page.fixture";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function entryResponse(data: unknown = blogApiEntry): Response {
  return jsonResponse({ success: true, data, error: null });
}

function requestUrl(fetchSpy: ReturnType<typeof vi.fn>): URL {
  const [input] = fetchSpy.mock.calls.at(-1) as unknown as [unknown];
  const href =
    typeof input === "string"
      ? input
      : input instanceof Request
        ? input.url
        : String(input);
  return new URL(href, "https://api.stage.freshterra.in");
}

describe("blog page service", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("requests GET /api/v1/content/single/blog with the default locale", async () => {
    const fetchSpy = vi.fn(async () => entryResponse());
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    await getBlogPageContent();

    const url = requestUrl(fetchSpy);
    expect(url.pathname).toMatch(/\/api\/v1\/content\/single\/blog$/);
    expect(url.searchParams.get("locale")).toBe("en-IN");
  });

  it("returns mapped content on success", async () => {
    globalThis.fetch = vi.fn(async () =>
      entryResponse(),
    ) as unknown as typeof fetch;

    const content = await fetchBlogPageContentSafe();

    expect(content?.hero.title).toBe("The Freshterra Journal");
    expect(content?.stories.items).toHaveLength(2);
  });

  it("returns null when the entry is not found", async () => {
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

    await expect(fetchBlogPageContentSafe()).resolves.toBeNull();
  });

  it("returns null when the entry has nothing to render", async () => {
    globalThis.fetch = vi.fn(async () =>
      entryResponse({ heading: "Journal" }),
    ) as unknown as typeof fetch;

    await expect(fetchBlogPageContentSafe()).resolves.toBeNull();
  });
});
