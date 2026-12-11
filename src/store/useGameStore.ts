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
  lastClosedAt: number;
};

export type GameActions = {
  tryMove: (d: Dir) => void;
  finishStep: () => void;
  interact: () => void;
  advance: () => void;
  /** `via` picks the sound: a door chime from the world, or the menu chime from the HUD. */
  openModal: (m: Section, via?: "door" | "menu") => void;
  close: () => void;
  teleport: (m: Section) => void;
  toggleMute: () => void;
};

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
    lastClosedAt: -Infinity,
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
      if (!isWalkable(target)) {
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
      if (s.modal) return;
      if (s.dialogue.length) {
        get().advance();
        return;
      }
      if (s.moving || Date.now() - s.lastClosedAt < REOPEN_GUARD_MS) return;
      const target = ahead(s.pos, s.facing);
      const npc = NPCS.find((n) => sameTile(n.at, target));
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
      set((s) => ({ modal: m, wipe: s.wipe + 1 }));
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

    teleport(m) {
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
      }));
      get().openModal(m);
    },

    toggleMute() {
      const isMuted = !get().isMuted;
      set({ isMuted });
      soundEngine.setMuted(isMuted);
      if (!isMuted) soundEngine.playMenuSelect();
    },
  };
});
