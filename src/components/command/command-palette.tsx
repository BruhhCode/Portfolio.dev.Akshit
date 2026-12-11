"use client";

import { Command } from "cmdk";
import {
  ArrowRight,
  Briefcase,
  Copy,
  FlaskConical,
  Home,
  Mail,
  Moon,
  Shuffle,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { projectsData } from "@/content/projects";
import { uiEvents } from "@/lib/utils";
import { toggleTheme } from "@/components/site/theme";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("ui:open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ui:open-palette", onOpen);
    };
  }, []);

  const run = useCallback((fn: () => void) => {
    setOpen(false);
    fn();
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const caseStudies = projectsData.filter((p) => !p.comingSoon);

  return (
    <>
      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Command palette"
        overlayClassName="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm"
        contentClassName="fixed top-[12vh] left-1/2 z-[81] w-[min(640px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-1 shadow-[0_24px_80px_-20px_rgb(0_0_0/0.7)]"
      >
        <Command.Input
          autoFocus
          placeholder="Search pages, projects, actions…"
          className="h-14 w-full border-b border-border bg-transparent px-5 text-[0.95rem] text-text-strong outline-none placeholder:text-muted"
        />
        <Command.List className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
          <Command.Empty className="px-4 py-8 text-center text-sm text-muted">
            Nothing found. Try “Ask AI”.
          </Command.Empty>

          <Group heading="Navigate">
            <Item icon={<Home />} onSelect={() => run(() => router.push("/"))}>Home</Item>
            <Item icon={<Briefcase />} onSelect={() => run(() => router.push("/work"))}>Work</Item>
            <Item icon={<User />} onSelect={() => run(() => router.push("/about"))}>About</Item>
            <Item icon={<FlaskConical />} onSelect={() => run(() => router.push("/lab"))}>
              Lab — play a mini block puzzle
            </Item>
            <Item icon={<Mail />} onSelect={() => run(() => router.push("/contact"))}>Contact</Item>
            <Item
              icon={<Wrench />}
              onSelect={() => run(() => router.push("/how-this-site-is-built"))}
            >
              How this site is built
            </Item>
          </Group>

          <Group heading="Projects">
            {caseStudies.map((p) => (
              <Item
                key={p.slug}
                icon={<ArrowRight />}
                value={`${p.title} ${p.kind}`}
                onSelect={() => run(() => router.push(`/work/${p.slug}`))}
              >
                {p.title} <span className="text-muted">· {p.kind}</span>
              </Item>
            ))}
          </Group>

          <Group heading="Actions">
            <Item icon={<Sparkles />} shortcut="AI" onSelect={() => run(() => uiEvents.openChat())}>
              Ask Akshit’s AI
            </Item>
            <Item
              icon={<Copy />}
              onSelect={() =>
                run(() => {
                  navigator.clipboard?.writeText(profile.email);
                  flash("Email copied");
                })
              }
            >
              Copy email
            </Item>
            <Item
              icon={<ArrowRight />}
              onSelect={() => run(() => window.open(profile.links.linkedin, "_blank", "noopener"))}
            >
              Open LinkedIn
            </Item>
            <Item icon={<Moon />} onSelect={() => run(toggleTheme)}>
              Toggle theme
            </Item>
            <Item
              icon={<Shuffle />}
              onSelect={() =>
                run(() => {
                  const p = caseStudies[Math.floor(Math.random() * caseStudies.length)];
                  router.push(`/work/${p.slug}`);
                })
              }
            >
              Surprise me
            </Item>
          </Group>
        </Command.List>
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 font-mono text-[0.68rem] text-muted">
          <span>↑↓ to move · ↵ to select</span>
          <span>esc to close</span>
        </div>
      </Command.Dialog>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-border bg-surface-2 px-4 py-2 text-sm text-text-strong"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Group({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <Command.Group
      heading={heading}
      className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.68rem] [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase"
    >
      {children}
    </Command.Group>
  );
}

function Item({
  children,
  icon,
  onSelect,
  shortcut,
  value,
}: {
  children: ReactNode;
  icon: ReactNode;
  onSelect: () => void;
  shortcut?: string;
  value?: string;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="relative flex cursor-pointer items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-text data-[selected=true]:bg-surface-2 data-[selected=true]:text-text-strong data-[selected=true]:before:absolute data-[selected=true]:before:inset-y-2 data-[selected=true]:before:left-0 data-[selected=true]:before:w-0.5 data-[selected=true]:before:rounded-full data-[selected=true]:before:bg-accent [&_svg]:size-4 [&_svg]:text-muted"
    >
      {icon}
      <span className="flex-1">{children}</span>
      {shortcut && <span className="kbd">{shortcut}</span>}
    </Command.Item>
  );
}
