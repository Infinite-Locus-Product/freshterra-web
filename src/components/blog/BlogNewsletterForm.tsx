"use client";

import { useId, useState, type FormEvent } from "react";

import { z } from "zod";

import { cn } from "@/lib/utils/cn";

import {
  blogNewsletterButtonClass,
  blogNewsletterFieldClass,
  blogNewsletterFormClass,
  blogNewsletterInputClass,
  blogNewsletterMessageClass,
} from "@/components/blog/blog-page";
import { Button } from "@/components/ui/Button";

import {
  NEWSLETTER_EMAIL_MAX_LENGTH,
  NEWSLETTER_INVALID_EMAIL,
  NEWSLETTER_SUBSCRIBED,
  newsletterErrorMessage,
  subscribeToNewsletter,
} from "@/features/newsletter/newsletter-service";

const emailSchema = z.email().max(NEWSLETTER_EMAIL_MAX_LENGTH);

export const NEWSLETTER_REQUIRED_EMAIL = "Please enter your email address.";

type BlogNewsletterFormProps = {
  placeholder: string;
  ctaLabel: string;
  /** Backend `source`; omit on the blog listing (server default "blog"). */
  source?: string;
};

type FormMessage = {
  tone: "error" | "success";
  text: string;
  /** True when the email itself is the problem (drives `aria-invalid`). */
  invalid?: boolean;
};

/** Returns the error for `value`, or null when it is a valid email. */
export function validateNewsletterEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return NEWSLETTER_REQUIRED_EMAIL;
  return emailSchema.safeParse(trimmed).success
    ? null
    : NEWSLETTER_INVALID_EMAIL;
}

/**
 * Weekly-newsletter sign-up (FRES-2646). Posts to the newsletter API from the
 * browser; the server is the source of truth for email validity.
 *
 * Client validation runs on blur and submit; once an email error is showing,
 * it re-checks on every keystroke so the message clears as soon as the email
 * is valid. The button is disabled while a request is in flight.
 */
export default function BlogNewsletterForm({
  placeholder,
  ctaLabel,
  source,
}: Readonly<BlogNewsletterFormProps>) {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<FormMessage | null>(null);
  const [pending, setPending] = useState(false);

  const isError = message?.tone === "error";
  const isInvalid = Boolean(message?.invalid);

  function showInvalid(text: string) {
    setMessage({ tone: "error", text, invalid: true });
  }

  function handleChange(value: string) {
    setEmail(value);
    if (!message) return;
    if (isInvalid) {
      const error = validateNewsletterEmail(value);
      setMessage(error ? { tone: "error", text: error, invalid: true } : null);
    } else {
      setMessage(null);
    }
  }

  function handleBlur() {
    // Leaving an untouched empty field is not an error; submitting is.
    if (!email.trim()) return;
    const error = validateNewsletterEmail(email);
    if (error) showInvalid(error);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const error = validateNewsletterEmail(email);
    if (error) {
      showInvalid(error);
      return;
    }

    setPending(true);
    setMessage(null);
    try {
      await subscribeToNewsletter(email, { source });
      setEmail("");
      setMessage({ tone: "success", text: NEWSLETTER_SUBSCRIBED });
    } catch (err) {
      const text = newsletterErrorMessage(err);
      setMessage({
        tone: "error",
        text,
        invalid: text === NEWSLETTER_INVALID_EMAIL,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
      className={cn(blogNewsletterFormClass, "lg:shrink-0")}
    >
      <div className={blogNewsletterFieldClass}>
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          placeholder={placeholder}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
          aria-invalid={isInvalid || undefined}
          aria-describedby={message ? messageId : undefined}
          className={blogNewsletterInputClass}
        />
        {message ? (
          <p
            id={messageId}
            role={isError ? "alert" : "status"}
            className={cn(
              blogNewsletterMessageClass,
              isError ? "text-red-600" : "text-brand-500",
            )}
          >
            {message.text}
          </p>
        ) : null}
      </div>
      <Button
        type="submit"
        size="md"
        caps={false}
        loading={pending}
        className={blogNewsletterButtonClass}
      >
        {ctaLabel}
      </Button>
    </form>
  );
}
