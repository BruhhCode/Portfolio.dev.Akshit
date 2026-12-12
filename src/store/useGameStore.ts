import { create } from "zustand";
import { soundEngine } from "@/utils/soundEngine";
import {
  FAST_TRAVEL,
  INTERACTABLES,
  MATS,
  NPCS,
  SPAWN,
  SPAWN_FACING,
  type Interactable,
  type ModalId,
  type NpcId,
  type Section,
} from "@/data/worldData";
import { ahead, sameTile, type Dir, type Vec2 } from "@/utils/grid";
import { nextNpcStep } from "@/utils/npcRoute";
import {
  INTERIORS,
  doorFront,
  walkableIn,
  type InteriorId,
  type PlaceId,
  type RoomObject,
} from "@/data/interiors";
import type { Detail } from "@/data/details";

/** Presses within this window after closing a dialogue are ignored, so one key press can't close and reopen. */
const REOPEN_GUARD_MS = 150;

const OPPOSITE: Record<Dir, Dir> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export type GameState = {
  /** The tile the player is on (or walking to). */
  pos: Vec2;
  /** The tile the current step started from; equals `pos` when standing still. */
  prev: Vec2;
  facing: Dir;
  moving: boolean;
  /** One step remembered while a step is still animating. */
  queued: Dir | null;
  /** Bumps on every step or teleport, so the scene restarts its tween. */
  stepId: number;
  dialogue: readonly string[];
  dialogueIndex: number;
  speaker: string | null;
  /** Section to open once the current dialogue ends. */
  pendingModal: Section | null;
  modal: ModalId;
  /** Bumps whenever a section opens from the world, to play the screen wipe. */
  wipe: number;
  /** All sound off. The engine follows this; see AudioController. */
  isMuted: boolean;
  npcFacing: Record<NpcId, Dir>;
  /** Where each townsperson is on their route; `stepId` bumps on each step so the scene tweens. */
  npcs: Record<NpcId, NpcState>;
  lastClosedAt: number;
  /** False while the title screen shows. */
  started: boolean;
  /** Where the player is: the town or inside a building. */
  place: PlaceId;
  /** Set while the loading card covers a move between places. */
  transit: { to: PlaceId; at: Vec2; facing: Dir } | null;
  /** One item opened from a room's furniture. */
  detail: Detail | null;
};

export type NpcState = {
  pos: Vec2;
  prev: Vec2;
  leg: number;
  dir: 1 | -1;
  stepId: number;
};

export type GameActions = {
  tryMove: (d: Dir) => void;
  finishStep: () => void;
  interact: () => void;
  advance: () => void;
  /** `via` picks the sound: a door chime from the world, or the menu chime from the HUD. */
  openModal: (m: Section | "map", via?: "door" | "menu") => void;
  close: () => void;
  /** Jump to a section's spot in town; `open` (default) also opens its window. */
  teleport: (m: Section, open?: boolean) => void;
  toggleMute: () => void;
  /** Leave the title screen. */
  start: () => void;
  /** Fast travel from the Town Map: walk-in spot in front of the landmark, no window. */
  travel: (m: Section) => void;
  /** Move one townsperson one tile along their route, unless something is in the way. */
  npcTick: (id: NpcId) => void;
  /** Walk into a building: the loading card shows until `arrive`. */
  enter: (id: InteriorId) => void;
  /** Walk out of the current building, back to its door. */
  leave: () => void;
  /** The loading card is done: put the player where `transit` says. */
  arrive: () => void;
  openDetail: (d: Detail) => void;
};

/** The townsperson standing on (or walking onto) `p`, if any. */
export function npcAt(s: GameState, p: Vec2): NpcId | undefined {
  if (s.place !== "town") return undefined;
  return (Object.keys(s.npcs) as NpcId[]).find((id) =>
    sameTile(s.npcs[id].pos, p),
  );
}

export type Thing =
  | { kind: "npc"; id: NpcId }
  | { kind: "thing"; thing: Interactable }
  | { kind: "object"; object: RoomObject };

/** What is on tile `p` in the current place: a townsperson, a sign or door, or room furniture. */
export function thingAt(s: GameState, p: Vec2): Thing | undefined {
  if (s.place !== "town")
    return ((o) => (o ? { kind: "object", object: o } : undefined))(
      INTERIORS[s.place].objects.find((o) => sameTile(o.at, p)),
    );
  const id = npcAt(s, p);
  if (id) return { kind: "npc", id };
  const thing = INTERACTABLES.find((i) => sameTile(i.at, p));
  return thing && { kind: "thing", thing };
}

function dirBetween(a: Vec2, b: Vec2): Dir {
  if (b.x > a.x) return "right";
  if (b.x < a.x) return "left";
  return b.y > a.y ? "down" : "up";
}

export function initialGameState(): GameState {
  return {
    pos: SPAWN,
    prev: SPAWN,
    facing: SPAWN_FACING,
    moving: false,
    queued: null,
    stepId: 0,
    dialogue: [],
    dialogueIndex: 0,
    speaker: null,
    pendingModal: null,
    modal: null,
    wipe: 0,
    isMuted: false,
    npcFacing: Object.fromEntries(NPCS.map((n) => [n.id, n.facing])) as Record<
      NpcId,
      Dir
    >,
    npcs: Object.fromEntries(
      NPCS.map((n) => [
        n.id,
        { pos: n.at, prev: n.at, leg: 0, dir: 1, stepId: 0 },
      ]),
    ) as Record<NpcId, NpcState>,
    lastClosedAt: -Infinity,
    started: false,
    place: "town",
    transit: null,
    detail: null,
  };
}

export function isLocked(s: GameState): boolean {
  return (
    s.dialogue.length > 0 ||
    s.modal !== null ||
    s.transit !== null ||
    s.detail !== null
  );
}

export const useGameStore = create<GameState & GameActions>()((set, get) => {
  const openDialogue = (
    lines: readonly string[],
    speaker: string | null,
    then: Section | null,
  ) => {
    set({ dialogue: lines, dialogueIndex: 0, speaker, pendingModal: then });
    soundEngine.playDialogueBlip();
  };

  return {
    ...initialGameState(),

    tryMove(d) {
      const s = get();
      if (!s.started) {
        get().start();
        return;
      }
      if (isLocked(s)) return;
      if (s.moving) {
        set({ queued: d });
        return;
      }
      if (s.facing !== d) {
        set({ facing: d });
        return;
      }
      const target = ahead(s.pos, d);
      if (!walkableIn(s.place, target) || npcAt(s, target)) {
        soundEngine.playBump();
        return;
      }
      set({ prev: s.pos, pos: target, moving: true, stepId: s.stepId + 1 });
      soundEngine.playStep();
    },

    finishStep() {
      const s = get();
      if (!s.moving) return;
      set({ moving: false, prev: s.pos });
      const mat = s.place === "town" && MATS.find((m) => sameTile(m.at, s.pos));
      if (mat) {
        set({ queued: null });
        get().enter(mat.enter);
        return;
      }
      if (s.place !== "town" && sameTile(INTERIORS[s.place].exit, s.pos)) {
        set({ queued: null });
        get().leave();
        return;
      }
      if (s.queued) {
        const q = s.queued;
        set({ queued: null });
        // A queued press in a new direction turns and keeps walking, as a held key would.
        if (get().facing !== q) set({ facing: q });
        get().tryMove(q);
      }
    },

    interact() {
      const s = get();
      if (!s.started) {
        get().start();
        return;
      }
      if (s.modal || s.detail || s.transit) return;
      if (s.dialogue.length) {
        get().advance();
        return;
      }
      if (s.moving || Date.now() - s.lastClosedAt < REOPEN_GUARD_MS) return;
      const target = ahead(s.pos, s.facing);
      const hit = thingAt(s, target);
      if (!hit) return;
      if (hit.kind === "object") {
        get().openDetail(hit.object.detail);
        return;
      }
      if (hit.kind === "npc") {
        const npc = NPCS.find((n) => n.id === hit.id)!;
        set({ npcFacing: { ...s.npcFacing, [npc.id]: OPPOSITE[s.facing] } });
        openDialogue(npc.lines, npc.name, null);
        return;
      }
      const { dialogue, modal, enter } = hit.thing.action;
      if (enter) get().enter(enter);
      else if (dialogue?.length) openDialogue(dialogue, null, modal ?? null);
      else if (modal) get().openModal(modal, "door");
    },

    advance() {
      const s = get();
      if (!s.dialogue.length) return;
      if (s.dialogueIndex < s.dialogue.length - 1) {
        set({ dialogueIndex: s.dialogueIndex + 1 });
        soundEngine.playDialogueBlip();
        return;
      }
      const then = s.pendingModal;
      set({
        dialogue: [],
        dialogueIndex: 0,
        speaker: null,
        pendingModal: null,
        lastClosedAt: Date.now(),
      });
      if (then) get().openModal(then, "door");
    },

    openModal(m, via = "menu") {
      set((s) => ({ modal: m, wipe: s.wipe + 1, started: true }));
      if (via === "door") soundEngine.playDoorEnter();
      else soundEngine.playModalOpen();
    },

    close() {
      const s = get();
      if (s.modal || s.detail) {
        set({ modal: null, detail: null, lastClosedAt: Date.now() });
        soundEngine.playMenuSelect();
      } else if (s.dialogue.length) {
        set({
          dialogue: [],
          dialogueIndex: 0,
          speaker: null,
          pendingModal: null,
          lastClosedAt: Date.now(),
        });
      }
    },

    start() {
      if (get().started) return;
      set({ started: true });
      soundEngine.playMenuSelect();
    },

    travel(m) {
      get().teleport(m, false);
    },

    teleport(m, open = true) {
      soundEngine.playMenuSelect();
      const spot = FAST_TRAVEL[m];
      set((s) => ({
        pos: spot.at,
        prev: spot.at,
        facing: spot.facing,
        moving: false,
        queued: null,
        stepId: s.stepId + 1,
        dialogue: [],
        dialogueIndex: 0,
        speaker: null,
        pendingModal: null,
        started: true,
        place: "town",
        transit: null,
        detail: null,
      }));
      if (open) get().openModal(m);
      else set({ modal: null, lastClosedAt: Date.now() });
    },

    npcTick(id) {
      const s = get();
      if (isLocked(s) || s.place !== "town") return;
      const me = s.npcs[id];
      const route = NPCS.find((n) => n.id === id)!.route;
      const blocked = (p: Vec2) =>
        sameTile(p, s.pos) ||
        sameTile(p, s.prev) ||
        (Object.keys(s.npcs) as NpcId[]).some(
          (o) => o !== id && sameTile(s.npcs[o].pos, p),
        );
      const step = nextNpcStep(route, me.leg, me.dir, blocked);
      if (!step) return;
      const to = route[step.leg];
      set({
        npcs: {
          ...s.npcs,
          [id]: { pos: to, prev: me.pos, ...step, stepId: me.stepId + 1 },
        },
        npcFacing: { ...s.npcFacing, [id]: dirBetween(me.pos, to) },
      });
    },

    enter(id) {
      const room = INTERIORS[id];
      set({ transit: { to: id, at: room.spawn, facing: "up" }, queued: null });
      soundEngine.playDoorEnter();
    },

    leave() {
      const s = get();
      if (s.place === "town" || s.transit) return;
      set({
        transit: { to: "town", at: doorFront(s.place).at, facing: "down" },
        queued: null,
      });
      soundEngine.playDoorEnter();
    },

    arrive() {
      const t = get().transit;
      if (!t) return;
      set((s) => ({
        place: t.to,
        pos: t.at,
        prev: t.at,
        facing: t.facing,
        moving: false,
        queued: null,
        stepId: s.stepId + 1,
        transit: null,
      }));
    },

    openDetail(d) {
      set({ detail: d });
      soundEngine.playModalOpen();
    },

    toggleMute() {
      const isMuted = !get().isMuted;
      set({ isMuted });
      soundEngine.setMuted(isMuted);
      if (!isMuted) soundEngine.playMenuSelect();
    },
  };
});
