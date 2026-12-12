import { create } from "zustand";
import { soundEngine } from "@/utils/soundEngine";
import {
  FAST_TRAVEL,
  INTERACTABLES,
  MATS,
  NPCS,
  SPAWN,
  SPAWN_FACING,
  isWalkable,
  type ModalId,
  type NpcId,
  type Section,
} from "@/data/worldData";
import { ahead, sameTile, type Dir, type Vec2 } from "@/utils/grid";
import { nextNpcStep } from "@/utils/npcRoute";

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
};

/** The townsperson standing on (or walking onto) `p`, if any. */
export function npcAt(s: GameState, p: Vec2): NpcId | undefined {
  return (Object.keys(s.npcs) as NpcId[]).find((id) =>
    sameTile(s.npcs[id].pos, p),
  );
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
  };
}

export function isLocked(s: GameState): boolean {
  return s.dialogue.length > 0 || s.modal !== null;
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
      if (!isWalkable(target) || npcAt(s, target)) {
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
      const mat = MATS.find((m) => sameTile(m.at, s.pos));
      if (mat) {
        set({ queued: null });
        get().openModal(mat.modal, "door");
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
      if (s.modal) return;
      if (s.dialogue.length) {
        get().advance();
        return;
      }
      if (s.moving || Date.now() - s.lastClosedAt < REOPEN_GUARD_MS) return;
      const target = ahead(s.pos, s.facing);
      const id = npcAt(s, target);
      const npc = id && NPCS.find((n) => n.id === id);
      if (npc) {
        set({ npcFacing: { ...s.npcFacing, [npc.id]: OPPOSITE[s.facing] } });
        openDialogue(npc.lines, npc.name, null);
        return;
      }
      const thing = INTERACTABLES.find((i) => sameTile(i.at, target));
      if (!thing) return;
      const { dialogue, modal } = thing.action;
      if (dialogue?.length) openDialogue(dialogue, null, modal ?? null);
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
      if (s.modal) {
        set({ modal: null, lastClosedAt: Date.now() });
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
      }));
      if (open) get().openModal(m);
      else set({ modal: null, lastClosedAt: Date.now() });
    },

    npcTick(id) {
      const s = get();
      if (isLocked(s)) return;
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

    toggleMute() {
      const isMuted = !get().isMuted;
      set({ isMuted });
      soundEngine.setMuted(isMuted);
      if (!isMuted) soundEngine.playMenuSelect();
    },
  };
});
