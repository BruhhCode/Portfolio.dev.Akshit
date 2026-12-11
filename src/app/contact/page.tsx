import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/content/profile";
import { ContactForm, CopyEmail } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${profile.name} about full-time roles or freelance projects.`,
};

export default function ContactPage() {
  return (
    <div className="container-page pt-32 pb-10 md:pt-40">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-4 text-[clamp(2.4rem,4vw+1rem,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
            Let&apos;s build <span className="serif-accent text-accent">something</span>.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            {profile.availability}. Tell me what you&apos;re working on — I usually reply within
            24–48 hours.
          </p>

          <div className="mt-10 flex items-center gap-4">
            <Image
              src="/images/profile/brand-orange-blazer.webp"
              alt="Akshit Sharma in a dark blazer and turtleneck."
              width={72}
              height={72}
              className="size-16 rounded-full border border-border object-cover"
            />
            <div>
              <p className="font-medium text-text-strong">{profile.name}</p>
              <p className="text-sm text-muted">{profile.role}</p>
            </div>
          </div>

          <dl className="mt-10 space-y-6">
            <div>
              <dt className="eyebrow">Email</dt>
              <dd className="mt-1.5">
                <CopyEmail />
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Elsewhere</dt>
              <dd className="mt-1.5 flex flex-wrap gap-4">
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-text-strong hover:text-accent"
                >
                  LinkedIn <ArrowUpRight className="size-4" />
                </a>
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-text-strong hover:text-accent"
                >
                  GitHub <ArrowUpRight className="size-4" />
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Based in</dt>
              <dd className="mt-1.5 text-text-strong">{profile.location} · IST (UTC+5:30)</dd>
            </div>
          </dl>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
