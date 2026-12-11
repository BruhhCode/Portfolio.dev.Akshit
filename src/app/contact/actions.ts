"use server";

import { z } from "zod";

const Schema = z.object({
  name: z.string().trim().min(2, "Please add your name.").max(80),
  email: z.email("Please use a valid email address."),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters).").max(3000),
  kind: z.enum(["Full-time role", "Freelance project", "Something else"]),
  company: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "message" | "kind", string>>;
};

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const parsed = Schema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    message: form.get("message"),
    kind: form.get("kind"),
    company: form.get("company") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<ContactState["fieldErrors"]>;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    // A filled honeypot gets a fake success so bots learn nothing.
    if (parsed.error.issues.some((i) => i.path[0] === "company")) return { status: "success" };
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors };
  }

  const { name, email, message, kind } = parsed.data;
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    return {
      status: "error",
      message: "The contact form isn't connected yet — please email me directly instead.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
        to,
        reply_to: email,
        subject: `[Portfolio] ${kind} — ${name}`,
        text: `${message}\n\n— ${name} <${email}>`,
      }),
    });
    if (!res.ok) throw new Error(`email provider returned ${res.status}`);
  } catch (err) {
    console.error("contact form send failed", err);
    return { status: "error", message: "Couldn't send right now — please email me directly." };
  }

  return { status: "success" };
}
