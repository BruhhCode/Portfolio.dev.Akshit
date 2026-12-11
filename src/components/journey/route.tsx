"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The home page's one big idea: a route that draws itself down the page as you scroll,
 * with a sun-gold "you are here" dot at its head.
 *
 * Every element marked `data-route-point` inside is a stop. The path is measured from those
 * elements, so the route follows the real layout at any width. A stop gets
 * `data-reached="true"` once the dot has passed it. The line is dark ink by day and turns to
 * starlight where the first `data-tone="night"` section begins.
 */
export function Route({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const plannedRef = useRef<SVGPathElement>(null);
  const drawnRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const planned = plannedRef.current!;
    const drawn = drawnRef.current!;
    const dot = dotRef.current!;
    const grad = gradRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    type Point = { x: number; y: number; el: HTMLElement };
    let points: Point[] = [];
    let length = 0;
    let raf = 0;

    function measure() {
      const box = wrap.getBoundingClientRect();
      points = [...wrap.querySelectorAll<HTMLElement>("[data-route-point]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, el };
      });
      if (points.length < 2) return;

      // Each leg bows out to alternate sides, so the route winds instead of running straight.
      const swing = box.width >= 768 ? 90 : 12;
      let d = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        const dy = b.y - a.y;
        const s = i % 2 ? swing : -swing;
        d += ` C ${a.x + s} ${a.y + dy * 0.45}, ${b.x + s} ${b.y - dy * 0.45}, ${b.x} ${b.y}`;
      }
      planned.setAttribute("d", d);
      drawn.setAttribute("d", d);
      length = drawn.getTotalLength();
      drawn.style.strokeDasharray = `${length}`;

      const night = wrap.querySelector('[data-tone="night"]');
      const nightY = night ? night.getBoundingClientRect().top - box.top : box.height + 200;
      grad.setAttribute("y1", String(nightY - 140));
      grad.setAttribute("y2", String(nightY + 20));
      update();
    }

    // The path only ever moves downward, so a binary search finds the length at a given height.
    function lengthAtY(y: number) {
      if (y <= points[0].y) return 0;
      if (y >= points[points.length - 1].y) return length;
      let lo = 0;
      let hi = length;
      for (let i = 0; i < 22; i++) {
        const mid = (lo + hi) / 2;
        if (drawn.getPointAtLength(mid).y < y) lo = mid;
        else hi = mid;
      }
      return lo;
    }

    function update() {
      raf = 0;
      if (points.length < 2) return;
      const box = wrap.getBoundingClientRect();
      // Reduced motion: show the whole route at once, no travelling dot.
      const target = reduce ? Number.POSITIVE_INFINITY : window.innerHeight * 0.6 - box.top;
      const l = lengthAtY(target);
      drawn.style.strokeDashoffset = String(length - l);
      const p = drawn.getPointAtLength(l);
      dot.setAttribute("transform", `translate(${p.x} ${p.y})`);
      dot.style.opacity = reduce || l <= 0 ? "0" : "1";
      for (const pt of points) pt.el.dataset.reached = String(pt.y <= target + 1);
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Layout settles as images and fonts load: re-measure whenever the journey changes size.
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    document.fonts?.ready.then(measure);
    measure();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      {children}
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
        <defs>
          <linearGradient ref={gradRef} id="route-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#0e2238" />
            <stop offset="1" stopColor="#f3eeff" />
          </linearGradient>
        </defs>
        {/* The route still ahead: a dotted trail. */}
        <path
          ref={plannedRef}
          fill="none"
          stroke="url(#route-ink)"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="0.5 9"
        />
        {/* The route travelled so far. */}
        <path ref={drawnRef} fill="none" stroke="url(#route-ink)" strokeWidth="2.5" strokeLinecap="round" />
        <g ref={dotRef} style={{ opacity: 0 }} className="transition-opacity duration-300">
          <circle r="16" className="fill-sun/25" />
          <circle r="6.5" className="fill-sun" />
        </g>
      </svg>
    </div>
  );
}
