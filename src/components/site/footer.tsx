import Link from "next/link";
import { profile } from "@/content/profile";
import { LocalTime } from "./local-time";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="max-w-sm text-sm text-muted">
            {profile.name} — {profile.role}. {profile.availability}.
          </p>
          <p className="mt-4 text-xs text-muted">
            Delhi · <LocalTime timeZone={profile.timezone} />
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 text-sm">
          {[
            ["/work", "Work"],
            ["/about", "About"],
            ["/lab", "Lab"],
            ["/contact", "Contact"],
            ["/how-this-site-is-built", "How it's built"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="text-muted transition-colors hover:text-text-strong">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-2 text-sm">
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-text-strong"
          >
            LinkedIn ↗
          </a>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-text-strong"
          >
            GitHub ↗
          </a>
          <a href={`mailto:${profile.email}`} className="text-muted transition-colors hover:text-text-strong">
            Email
          </a>
        </div>
      </div>
      <div className="container-page flex flex-col gap-2 border-t border-border py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <span>© 2026 {profile.name}</span>
        <span>Built with Next.js, React, Tailwind CSS & AI — deployed on Vercel.</span>
      </div>
      {/* Decorative wordmark, drawn by CSS (::before) so it isn't read or contrast-checked as text. */}
      <div
        aria-hidden
        data-word="akshit"
        className="pointer-events-none mt-[4vw] select-none text-center font-display text-[19vw] leading-[0.8] font-extrabold tracking-[-0.04em] text-surface-2 [font-stretch:125%] before:content-[attr(data-word)]"
      />
    </footer>
  );
}
