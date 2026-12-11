import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-start justify-center pt-24">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 text-[clamp(2.4rem,4vw+1rem,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
        This block didn&apos;t <span className="serif-accent text-accent">fit</span>.
      </h1>
      <p className="mt-4 max-w-md text-lg text-muted">
        The page you&apos;re looking for doesn&apos;t exist. Try the work, or press{" "}
        <span className="kbd">⌘K</span> to search.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className={buttonClass()}>
          Go home
        </Link>
        <Link href="/work" className={buttonClass("secondary")}>
          See my work
        </Link>
      </div>
    </div>
  );
}
