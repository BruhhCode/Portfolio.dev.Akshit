"use client";

import { useChat } from "@ai-sdk/react";
import { ArrowUp, Sparkles, Square, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";

const suggestions = [
  "What has Akshit shipped?",
  "Tell me about BLOCKLY",
  "How does he use AI when he codes?",
  "Is he available for work?",
];

function friendlyError(err: Error) {
  try {
    const parsed = JSON.parse(err.message) as { error?: string };
    if (parsed.error) return parsed.error;
  } catch {}
  return "Something went wrong reaching the AI.";
}

export default function AskAkshit() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const reduce = useReducedMotion();
  const { messages, sendMessage, status, stop, error } = useChat();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    const onOpen = (e: Event) => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      const prompt = (e as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (prompt) setInput(prompt);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        returnFocus.current = document.activeElement as HTMLElement | null;
        setOpen(true);
      }
    };
    window.addEventListener("ui:open-chat", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("ui:open-chat", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    else returnFocus.current?.focus?.();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  function send(text: string) {
    const t = text.trim().slice(0, 500);
    if (!t || busy) return;
    sendMessage({ text: t });
    setInput("");
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-title"
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="fixed inset-x-0 bottom-0 z-[71] flex h-[85dvh] flex-col rounded-t-[var(--radius-xl)] border border-border bg-surface-1 shadow-2xl sm:inset-y-0 sm:right-0 sm:left-auto sm:h-auto sm:w-[420px] sm:rounded-none sm:border-y-0 sm:border-r-0"
          >
            <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 id="ask-title" className="flex items-center gap-2 text-base font-semibold">
                  <Sparkles className="size-4 text-accent" /> Ask Akshit
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  AI assistant · answers only from this portfolio · can be wrong
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-text-strong"
              >
                <X className="size-4" />
              </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-5" aria-live="polite">
              {messages.length === 0 && (
                <div>
                  <p className="text-sm text-muted">
                    Hi! Ask me anything about Akshit&apos;s projects, skills or availability.
                  </p>
                  <div className="mt-4 flex flex-col items-start gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="rounded-full border border-border bg-surface-2 px-3.5 py-1.5 text-left text-sm text-text transition-colors hover:border-accent/60 hover:text-text-strong"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] rounded-[var(--radius-lg)] rounded-br-sm bg-surface-2 px-3.5 py-2 text-sm text-text-strong">
                      {m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}
                    </p>
                  </div>
                ) : (
                  <div key={m.id} className="flex gap-2.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Sparkles className="size-3" />
                    </span>
                    <div className="text-sm leading-relaxed whitespace-pre-wrap text-text">
                      {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
                    </div>
                  </div>
                ),
              )}

              {status === "submitted" && (
                <div className="flex items-center gap-2 text-sm text-muted">
                  <span className="inline-block h-4 w-px animate-pulse bg-accent" /> Thinking…
                </div>
              )}

              {error && (
                <div className="rounded-[var(--radius-md)] border border-danger/40 bg-danger/10 p-3 text-sm">
                  <p className="text-text-strong">{friendlyError(error)}</p>
                  <p className="mt-1 text-muted">
                    You can always reach Akshit directly:{" "}
                    <a className="text-accent underline-offset-2 hover:underline" href={`mailto:${profile.email}`}>
                      {profile.email}
                    </a>{" "}
                    or the{" "}
                    <Link className="text-accent underline-offset-2 hover:underline" href="/contact" onClick={() => setOpen(false)}>
                      contact page
                    </Link>
                    .
                  </p>
                </div>
              )}
            </div>

            <form
              className="border-t border-border p-3"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <div className="flex items-end gap-2 rounded-[var(--radius-lg)] border border-border-strong bg-bg px-3 py-2 focus-within:border-accent">
                <label htmlFor="ask-input" className="sr-only">
                  Your question
                </label>
                <textarea
                  id="ask-input"
                  ref={inputRef}
                  rows={1}
                  maxLength={500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  placeholder="Ask about projects, stack, availability…"
                  className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-sm text-text-strong outline-none placeholder:text-muted"
                />
                {busy ? (
                  <button
                    type="button"
                    onClick={() => stop()}
                    aria-label="Stop generating"
                    className="inline-flex size-8 items-center justify-center rounded-md bg-surface-2 text-text-strong"
                  >
                    <Square className="size-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send"
                    className="inline-flex size-8 items-center justify-center rounded-md bg-accent text-accent-fg disabled:opacity-40"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                )}
              </div>
              <p className="mt-2 px-1 text-[0.68rem] text-muted">
                Press <span className="kbd">/</span> anywhere to open · conversations aren&apos;t stored
              </p>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
