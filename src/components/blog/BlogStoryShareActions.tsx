"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

import {
  storyShareButtonClass,
  storyShareOutlineClass,
  storyShareRowClass,
} from "@/components/blog/blog-story-page";
import { Button } from "@/components/ui/Button";

import type { StoryShareAction } from "@/features/cms-content/blog-story-types";

export const SHARE_COPIED_LABEL = "Link copied";
export const SHARE_COPY_FAILED_LABEL = "Couldn't copy link";

const FEEDBACK_MS = 2000;

type BlogStoryShareActionsProps = {
  actions: StoryShareAction[];
  title: string;
};

/**
 * "Copy link" copies the article URL; "Share" opens the native share sheet
 * where supported and falls back to copying the link everywhere else.
 */
export default function BlogStoryShareActions({
  actions,
  title,
}: Readonly<BlogStoryShareActionsProps>) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function flash(message: string) {
    setFeedback(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(null), FEEDBACK_MS);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash(SHARE_COPIED_LABEL);
    } catch {
      flash(SHARE_COPY_FAILED_LABEL);
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url: window.location.href });
      } catch {
        // Dismissing the share sheet rejects — nothing to report.
      }
      return;
    }
    await copyLink();
  }

  return (
    <div className={storyShareRowClass}>
      {actions.map((action) => {
        const isCopy = action.type === "copy_link";
        return (
          <Button
            key={action.type}
            size="sm"
            caps={false}
            variant={isCopy ? "ghost" : "primary"}
            onClick={isCopy ? copyLink : share}
            className={cn(
              storyShareButtonClass,
              isCopy && storyShareOutlineClass,
            )}
          >
            {isCopy && feedback ? feedback : action.label}
          </Button>
        );
      })}
      <span role="status" aria-live="polite" className="sr-only">
        {feedback ?? ""}
      </span>
    </div>
  );
}
