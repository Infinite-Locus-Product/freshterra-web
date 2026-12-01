import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  NEWSLETTER_FAILED,
  NEWSLETTER_INVALID_EMAIL,
  NEWSLETTER_RATE_LIMITED,
  NEWSLETTER_SUBSCRIBED,
} from "@/features/newsletter/newsletter-service";

import BlogNewsletterForm, {
  NEWSLETTER_REQUIRED_EMAIL,
  validateNewsletterEmail,
} from "./BlogNewsletterForm";

const fetchMock = vi.fn<typeof fetch>();

function respond(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const SUBSCRIBED = { success: true, data: { subscribed: true }, error: null };

function renderForm() {
  render(
    <BlogNewsletterForm
      placeholder="Enter your email address"
      ctaLabel="Subscribe"
    />,
  );
  return {
    input: screen.getByLabelText("Email address"),
    submit: screen.getByRole("button", { name: "Subscribe" }),
  };
}

describe("validateNewsletterEmail", () => {
  it("flags empty, malformed and accepts valid emails", () => {
    expect(validateNewsletterEmail("   ")).toBe(NEWSLETTER_REQUIRED_EMAIL);
    expect(validateNewsletterEmail("jane@")).toBe(NEWSLETTER_INVALID_EMAIL);
    expect(validateNewsletterEmail(" jane@example.com ")).toBeNull();
  });
});

describe("BlogNewsletterForm", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("asks for an email when submitted empty", async () => {
    const user = userEvent.setup();
    const { submit, input } = renderForm();

    await user.click(submit);

    expect(screen.getByRole("alert")).toHaveTextContent(
      NEWSLETTER_REQUIRED_EMAIL,
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("shows the error under the input, before the button, linked to the field", async () => {
    const user = userEvent.setup();
    const { input, submit } = renderForm();

    await user.type(input, "not-an-email");
    await user.click(submit);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(NEWSLETTER_INVALID_EMAIL);
    expect(input).toHaveAttribute("aria-describedby", alert.id);
    // DOM order: input → message → button.
    expect(
      input.compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      alert.compareDocumentPosition(submit) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("validates on blur, but not for an untouched empty field", async () => {
    const user = userEvent.setup();
    const { input } = renderForm();

    await user.click(input);
    await user.tab();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.type(input, "jane@");
    await user.tab();
    expect(screen.getByRole("alert")).toHaveTextContent(
      NEWSLETTER_INVALID_EMAIL,
    );
  });

  it("clears the error as soon as the email becomes valid", async () => {
    const user = userEvent.setup();
    const { input, submit } = renderForm();

    await user.type(input, "jane@example");
    await user.click(submit);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.type(input, ".com");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("does not call the API when the email is invalid", async () => {
    const user = userEvent.setup();
    const { input, submit } = renderForm();

    await user.type(input, "jane@");
    await user.click(submit);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("subscribes, confirms and clears the input", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue(respond(200, SUBSCRIBED));
    const { input, submit } = renderForm();

    await user.type(input, "Jane@Example.com");
    await user.click(submit);

    expect(await screen.findByRole("status")).toHaveTextContent(
      NEWSLETTER_SUBSCRIBED,
    );
    expect(input).toHaveValue("");
    expect(fetchMock).toHaveBeenCalledWith(
      "/bff/api/v1/newsletter/subscribe",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "Jane@Example.com" }),
      }),
    );
  });

  it("disables the button while the request is in flight", async () => {
    const user = userEvent.setup();
    let resolve: (value: Response) => void = () => undefined;
    fetchMock.mockReturnValue(
      new Promise<Response>((r) => {
        resolve = r;
      }),
    );
    const { input, submit } = renderForm();

    await user.type(input, "jane@example.com");
    await user.click(submit);
    expect(submit).toBeDisabled();
    await user.click(submit);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolve(respond(200, SUBSCRIBED));
    await waitFor(() => expect(submit).toBeEnabled());
  });

  it.each([
    [400, "VALIDATION_FAILED", NEWSLETTER_INVALID_EMAIL, true],
    [429, "RATE_LIMITED", NEWSLETTER_RATE_LIMITED, false],
    [503, "SERVICE_UNAVAILABLE", NEWSLETTER_FAILED, false],
  ])(
    "shows the backend message for HTTP %i and keeps the email",
    async (status, code, text, invalid) => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValue(
        respond(status, { success: false, data: null, error: { code } }),
      );
      const { input, submit } = renderForm();

      await user.type(input, "jane@example.com");
      await user.click(submit);

      expect(await screen.findByRole("alert")).toHaveTextContent(text);
      expect(input).toHaveValue("jane@example.com");
      if (invalid) expect(input).toHaveAttribute("aria-invalid", "true");
      else expect(input).not.toHaveAttribute("aria-invalid");
    },
  );
});
