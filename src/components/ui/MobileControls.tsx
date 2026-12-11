"use client";

import type { PointerEvent, ReactNode } from "react";
import { pressA, pressB, pressDir, releaseDir } from "@/utils/input";
import type { Dir } from "@/utils/grid";

function DirButton({
  dir,
  label,
  className,
  children,
}: {
  dir: Dir;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pressDir(dir);
  };
  const up = () => releaseDir(dir);
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
      className={`grid size-14 place-items-center bg-[#2a3046]/85 text-white/90 active:bg-[#14182a] ${className}`}
    >
      {children}
    </button>
  );
}

function Round({
  label,
  onPress,
  className,
  children,
}: {
  label: string;
  onPress: () => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={`font-pixel grid size-16 place-items-center rounded-full border-4 border-[#14182a] text-2xl text-white shadow-[0_4px_0_#14182a] active:translate-y-1 active:shadow-none ${className}`}
    >
      {children}
    </button>
  );
}

/** A handheld-style D-pad and A/B buttons, shown on touch screens. */
export function MobileControls() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden items-end justify-between p-5 select-none [@media(pointer:coarse)]:flex">
      <div
        className="pointer-events-auto grid grid-cols-3 grid-rows-3 opacity-90"
        style={{ touchAction: "none" }}
      >
        <DirButton dir="up" label="Up" className="col-start-2 rounded-t-lg">
          ▲
        </DirButton>
        <DirButton
          dir="left"
          label="Left"
          className="col-start-1 row-start-2 rounded-l-lg"
        >
          ◀
        </DirButton>
        <span className="col-start-2 row-start-2 bg-[#2a3046]/85" />
        <DirButton
          dir="right"
          label="Right"
          className="col-start-3 row-start-2 rounded-r-lg"
        >
          ▶
        </DirButton>
        <DirButton
          dir="down"
          label="Down"
          className="col-start-2 row-start-3 rounded-b-lg"
        >
          ▼
        </DirButton>
      </div>
      <div
        className="pointer-events-auto flex items-end gap-4 pb-2"
        style={{ touchAction: "none" }}
      >
        <Round label="B: close" onPress={pressB} className="mb-0 bg-[#3f68b0]">
          B
        </Round>
        <Round
          label="A: talk or open"
          onPress={pressA}
          className="mb-10 bg-[#e0473a]"
        >
          A
        </Round>
      </div>
    </div>
  );
}
