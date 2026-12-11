"use client";

import { CheckCircle2, Copy, Send } from "lucide-react";
import { useActionState, useState } from "react";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { sendContact, type ContactState } from "./actions";

const field =
  "w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface-1 px-3.5 py-3 text-[0.95rem] text-text-strong outline-none transition-colors placeholder:text-muted focus:border-accent";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, {
    status: "idle",
  });

  if (state.status === "success") {
    return (
      <div role="status" className="card flex flex-col items-start gap-4 p-8">
        <CheckCircle2 className="size-8 text-success" />
        <h2 className="text-2xl font-semibold">Message sent — thank you!</h2>
        <p className="text-muted">
          I read everything myself and usually reply within 24–48 hours. Talk soon.
        </p>
      </div>
    );
  }

  const err = state.fieldErrors ?? {};
  return (
    <form action={action} noValidate className="card space-y-5 p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Name" error={err.name}>
          <input id="name" name="name" autoComplete="name" required className={field} aria-invalid={!!err.name} aria-describedby={err.name ? "name-error" : undefined} />
        </Field>
        <Field id="email" label="Email" error={err.email}>
          <input id="email" name="email" type="email" autoComplete="email" required className={field} aria-invalid={!!err.email} aria-describedby={err.email ? "email-error" : undefined} />
        </Field>
      </div>
      <fieldset>
        <legend className="eyebrow mb-2">I&apos;m reaching out about</legend>
        <div className="flex flex-wrap gap-2">
          {["Full-time role", "Freelance project", "Something else"].map((k, i) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="kind" value={k} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-block rounded-full border border-border px-4 py-1.5 text-sm text-muted transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-text-strong peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                {k}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="message" label="What are you building?" error={err.message}>
        <textarea id="message" name="message" rows={6} required className={cn(field, "resize-y")} aria-invalid={!!err.message} aria-describedby={err.message ? "message-error" : undefined} />
      </Field>
      <div aria-hidden className="absolute -left-[9999px]">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-[var(--radius-sm)] border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-text-strong">
          {state.message}{" "}
          <a className="text-accent underline" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
        <Send className="size-4" /> {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 block">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(profile.email);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="group inline-flex items-center gap-2 text-left"
    >
      <span className="text-lg text-text-strong underline-offset-4 group-hover:underline">{profile.email}</span>
      <Copy className="size-4 text-muted" />
      <span role="status" className="font-mono text-xs text-accent">
        {copied ? "copied" : ""}
      </span>
    </button>
  );
}
