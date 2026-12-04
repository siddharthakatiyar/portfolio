"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type State = "idle" | "loading" | "subscribed" | "already" | "error" | "invalid" | "unavailable";

const MESSAGES: Record<Exclude<State, "idle" | "loading">, string> = {
  subscribed: "Almost there: check your inbox to confirm your subscription.",
  already: "You're already subscribed. Thanks for reading.",
  invalid: "That email address doesn't look right.",
  unavailable: "Sign-ups are paused right now. Try again later, or use the RSS feed.",
  error: "Something went wrong. Please try again in a moment.",
};

interface NewsletterProps {
  /** Where the sign-up happened (footer, home, post:<slug>). Stored as a Buttondown tag. */
  source: string;
  className?: string;
}

export function Newsletter({ source, className }: NewsletterProps) {
  const [state, setState] = useState<State>("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          website: form.get("website"),
          source,
        }),
      });
      const body = (await res.json().catch(() => null)) as { result?: string } | null;
      const result = body?.result;
      if (result === "subscribed" || result === "already" || result === "invalid" || result === "unavailable") {
        setState(result);
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  const done = state === "subscribed" || state === "already";
  const message = state === "idle" || state === "loading" ? null : MESSAGES[state];

  return (
    <div className={cn("w-full max-w-sm", className)}>
      {done ? (
        <p role="status" className="text-sm text-foreground">
          {message}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex gap-2" noValidate>
          <label className="sr-only" htmlFor={`email-${source}`}>
            Email address
          </label>
          <Input
            id={`email-${source}`}
            type="email"
            name="email"
            placeholder="you@example.com"
            required
            autoComplete="email"
            aria-invalid={state === "invalid"}
            className="max-w-[220px]"
          />
          {/* Honeypot: hidden from people and assistive tech, filled by bots. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <Button type="submit" disabled={state === "loading"}>
            {state === "loading" ? "Subscribing…" : "Subscribe"}
          </Button>
        </form>
      )}
      {!done && message && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
