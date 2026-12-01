import { z } from "zod";

import { apiFetch, FreshTerraApiError } from "@/lib/clients/freshterra-api";

const NEWSLETTER_SUBSCRIBE_PATH = "/api/v1/newsletter/subscribe";

/** Backend limit (RFC 5321 path length). */
export const NEWSLETTER_EMAIL_MAX_LENGTH = 254;

export const NEWSLETTER_SUBSCRIBED = "You're subscribed!";
export const NEWSLETTER_INVALID_EMAIL = "Please enter a valid email address.";
export const NEWSLETTER_RATE_LIMITED =
  "Too many attempts. Please try again in a few minutes.";
export const NEWSLETTER_FAILED =
  "Couldn't subscribe right now. Please try again.";

/**
 * Exact request body. `.strict()` because the backend answers 400 to any
 * unknown field. `source` is optional and defaults to "blog" server-side.
 */
export const newsletterSubscribePayloadSchema = z
  .object({
    email: z.email().max(NEWSLETTER_EMAIL_MAX_LENGTH),
    source: z
      .string()
      .regex(/^[a-z0-9_-]{1,32}$/)
      .optional(),
  })
  .strict();

export type NewsletterSubscribePayload = z.infer<
  typeof newsletterSubscribePayloadSchema
>;

const newsletterSubscribeResponseSchema = z.object({
  subscribed: z.literal(true),
});

export interface SubscribeToNewsletterOptions {
  /** Tells forms apart, e.g. "blog-detail". Omit for the blog listing. */
  source?: string;
  signal?: AbortSignal;
}

/**
 * `POST /api/v1/newsletter/subscribe` (FRES-2646). Public: no auth header.
 * Browser-only: `apiFetch` sends it through the same-origin `/bff` proxy.
 * The response is identical for new, existing and re-subscribed emails.
 */
export async function subscribeToNewsletter(
  email: string,
  options: SubscribeToNewsletterOptions = {},
): Promise<void> {
  const body = newsletterSubscribePayloadSchema.parse({
    email: email.trim(),
    ...(options.source ? { source: options.source } : {}),
  });

  await apiFetch(NEWSLETTER_SUBSCRIBE_PATH, {
    method: "POST",
    body,
    signal: options.signal,
    token: null,
    schema: newsletterSubscribeResponseSchema,
  });
}

/** Maps a failed subscribe call to the copy agreed with the backend. */
export function newsletterErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) return NEWSLETTER_INVALID_EMAIL;
  if (error instanceof FreshTerraApiError) {
    if (error.code === "VALIDATION_FAILED") return NEWSLETTER_INVALID_EMAIL;
    if (error.code === "RATE_LIMITED") return NEWSLETTER_RATE_LIMITED;
  }
  return NEWSLETTER_FAILED;
}
