import { create } from "zustand";
import { soundEngine } from "@/utils/soundEngine";
import {
  areaAt,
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
import { ahead, DIRS, sameTile, type Dir, type Vec2 } from "@/utils/grid";
import { nextNpcStep } from "@/utils/npcRoute";
import { nextCreatureStep, roamable } from "@/utils/creatureMove";
import {
  CREATURES,
  CREATURE_STEP_MS,
  FOLLOW_STEPS,
  PARTNERS,
  type CreatureId,
} from "@/data/creatures";
import {
  INTERIORS,
  LEADER_AT,
  exitOf,
  returnTo,
  walkableIn,
  type AwayId,
  type PlaceId,
  type RoomObject,
} from "@/data/interiors";
import { CAVE_FINALE, CAVE_SPAWN, CRYSTALS, type CrystalId } from "@/data/cave";
import type { Detail } from "@/data/details";
import {
  newBattle,
  playTurn,
  type BattleState,
  type MoveId,
} from "@/data/battle";

/** The Professor's last line while you have no partner yet. */
const PARTNER_OFFER =
  "One more thing: the friendly meadow creatures love company. Would you like one to walk with you?";

/** What the Gym Leader says. */
export const LEADER_NAME = "Gym Leader";
const LEADER_NO_PARTNER = [
  "Come back with a partner! The Professor by the Home has a few looking for a friend.",
];
const LEADER_CHALLENGE = [
  "Welcome to the Project Gym! Every stand here was built with real skills.",
  "Show me what your partner has learned. Gearbolt, wind up!",
];
const LEADER_REMATCH = [
  "That badge suits you. The stands below show what those skills built.",
  "Fancy a rematch? Gearbolt never says no.",
];

/** Then: a window to open once a dialogue ends. */
type Then = Section | "partner" | "battle" | null;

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
  /** Window to open once the current dialogue ends. */
  pendingModal: Then;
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
  /** The meadow's creatures: where they are, which way they look, and whether they follow you. */
  creatures: Record<CreatureId, CreatureState>;
  /** How many times each cave crystal has been rung. */
  crystals: Record<CrystalId, number>;
  /** The visitor asked for less motion: creatures stay put and don't follow. */
  reducedMotion: boolean;
  /** Creatures you have said hello to, in the order you met them: the field journal. */
  met: CreatureId[];
  /** The last new journal entry; `n` bumps each time so the notice shows again. */
  newEntry: { id: CreatureId; n: number } | null;
  /** The creature that walks with you everywhere, once the Professor has offered one. */
  partner: CreatureId | null;
  /** Where your partner is in the current place. */
  buddy: BuddyState;
  /** You beat the Gym Leader: the Project Badge. */
  badge: boolean;
  /** The gym battle under way, while its window is open. */
  battle: BattleState | null;
};

export type BuddyState = {
  pos: Vec2;
  prev: Vec2;
  stepId: number;
  facing: Dir;
  /** Bumps each time you say hello, so the scene plays a hop. */
  hop: number;
};

export type CreatureState = {
  pos: Vec2;
  prev: Vec2;
  /** Bumps on each step so the scene tweens. */
  stepId: number;
  facing: Dir;
  /** Bumps each time you say hello, so the scene plays a hop. */
  hop: number;
  /** Steps of yours it will still follow; 0 when it is wandering. */
  follow: number;
  /** When it last set off on a wandering step (Date.now()); its old tile stays taken meanwhile. */
  stepAt: number;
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
  openModal: (m: Exclude<ModalId, null>, via?: "door" | "menu") => void;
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
  enter: (id: AwayId) => void;
  /** Walk out of the current building, back to its door. */
  leave: () => void;
  /** The loading card is done: put the player where `transit` says. */
  arrive: () => void;
  openDetail: (d: Detail) => void;
  /** Let a wandering creature take a step (or rest); `roll` in [0, 1) picks which. */
  creatureTick: (id: CreatureId, roll?: number) => void;
  setReducedMotion: (on: boolean) => void;
  /** Take one of the friendly creatures as your partner (from the Professor's offer). */
  choosePartner: (id: CreatureId) => void;
  /** Restore the journal and partner from a saved string; anything unexpected is ignored. */
  loadSaved: (raw: string | null) => void;
  /** Open the field journal, unless something else is on screen. */
  openJournal: () => void;
  /** Start (or restart) the gym battle and open its window; needs a partner. */
  startBattle: () => void;
  /** Play one turn of the battle; `roll` in [0, 1) settles AI Spark. */
  battleMove: (m: MoveId, roll?: number) => void;
};

/** The townsperson standing on (or walking onto) `p`, if any. */
export function npcAt(s: GameState, p: Vec2): NpcId | undefined {
  if (s.place !== "town") return undefined;
  return (Object.keys(s.npcs) as NpcId[]).find((id) =>
    sameTile(s.npcs[id].pos, p),
  );
}

/** Every cave crystal has rung at least once. */
export function allRung(r: Record<CrystalId, number>): boolean {
  return CRYSTALS.every((x) => r[x.id] > 0);
}

/** The wild creatures you can see where you are: not your partner, and not one still hiding. */
export function wildHere(s: GameState): CreatureId[] {
  return CREATURES.filter(
    (c) =>
      c.place === s.place &&
      c.id !== s.partner &&
      !c.battleOnly &&
      !(c.hiddenUntil === "finale" && !allRung(s.crystals)) &&
      !(c.hiddenUntil === "badge" && !s.badge),
  ).map((c) => c.id);
}

/** The wild creature standing on `p`, if any. */
export function creatureAt(s: GameState, p: Vec2): CreatureId | undefined {
  return wildHere(s).find((id) => sameTile(s.creatures[id].pos, p));
}

/** True when your partner stands on `p`. */
export function buddyAt(s: GameState, p: Vec2): boolean {
  return s.partner !== null && sameTile(s.buddy.pos, p);
}

/** Ground your partner may stand on: never a mat, the stairs or a way out, which belong to you. */
function buddyGround(s: GameState, p: Vec2): boolean {
  return s.place === "town"
    ? roamable(p)
    : walkableIn(s.place, p) && !sameTile(p, exitOf(s.place));
}

const SIDES: Record<Dir, [Dir, Dir]> = {
  up: ["left", "right"],
  down: ["left", "right"],
  left: ["up", "down"],
  right: ["up", "down"],
};

/** The nearest free tile to `at` in the current place, for your partner to stand on. */
function buddySpot(s: GameState, at: Vec2): Vec2 {
  const free = (p: Vec2) =>
    !sameTile(p, at) &&
    buddyGround(s, p) &&
    npcAt(s, p) === undefined &&
    creatureAt(s, p) === undefined;
  // Behind you first, then beside you, and in front of you only as a last resort.
  const order: Dir[] = [OPPOSITE[s.facing], ...SIDES[s.facing], s.facing];
  const seen = new Set([`${at.x},${at.y}`]);
  const queue = [at];
  for (let i = 0; i < queue.length; i++) {
    for (const d of order) {
      const n = { x: queue[i].x + DIRS[d].x, y: queue[i].y + DIRS[d].y };
      const key = `${n.x},${n.y}`;
      if (seen.has(key) || !walkableIn(s.place, n)) continue;
      if (free(n)) return n;
      seen.add(key);
      queue.push(n);
    }
  }
  return at;
}

/** Your partner, placed beside you in the current place. */
function placeBuddy(s: GameState): Partial<GameState> {
  if (!s.partner) return {};
  const at = buddySpot(s, s.pos);
  return {
    buddy: {
      ...s.buddy,
      pos: at,
      prev: at,
      stepId: s.buddy.stepId + 1,
      facing: s.facing,
    },
  };
}

/** The journal after meeting `id`: unchanged if you have met it before. */
function meet(s: GameState, id: CreatureId): Partial<GameState> {
  if (s.met.includes(id)) return {};
  return {
    met: [...s.met, id],
    newEntry: { id, n: (s.newEntry?.n ?? 0) + 1 },
  };
}

export type Thing =
  | { kind: "buddy" }
  | { kind: "npc"; id: NpcId }
  | { kind: "creature"; id: CreatureId }
  | { kind: "thing"; thing: Interactable }
  | { kind: "object"; object: RoomObject }
  | { kind: "crystal"; id: CrystalId }
  | { kind: "leader" };

/** What is on tile `p` in the current place: a townsperson, a sign or door, or room furniture. */
export function thingAt(s: GameState, p: Vec2): Thing | undefined {
  if (buddyAt(s, p)) return { kind: "buddy" };
  if (s.place === "cave") {
    const c = CRYSTALS.find((c) => sameTile(c.at, p));
    if (c) return { kind: "crystal", id: c.id };
    const critter = creatureAt(s, p);
    return critter && { kind: "creature", id: critter };
  }
  if (s.place === "gym" && sameTile(p, LEADER_AT)) return { kind: "leader" };
  if (s.place !== "town")
    return ((o) => (o ? { kind: "object", object: o } : undefined))(
      INTERIORS[s.place].objects.find((o) => sameTile(o.at, p)),
    );
  const id = npcAt(s, p);
  if (id) return { kind: "npc", id };
  const critter = creatureAt(s, p);
  if (critter) return { kind: "creature", id: critter };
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
    creatures: Object.fromEntries(
      CREATURES.map((c) => [
        c.id,
        {
          pos: c.at,
          prev: c.at,
          stepId: 0,
          facing: "down",
          hop: 0,
          follow: 0,
          stepAt: -Infinity,
        },
      ]),
    ) as Record<CreatureId, CreatureState>,
    crystals: Object.fromEntries(CRYSTALS.map((c) => [c.id, 0])) as Record<
      CrystalId,
      number
    >,
    reducedMotion: false,
    met: [],
    newEntry: null,
    partner: null,
    buddy: { pos: SPAWN, prev: SPAWN, stepId: 0, facing: SPAWN_FACING, hop: 0 },
    badge: false,
    battle: null,
  };
}

/** True while a wandering creature is still walking off tile `p`: you wait for it to clear. */
function leaving(s: GameState, p: Vec2): boolean {
  return wildHere(s).some((id) => {
    const c = s.creatures[id];
    return (
      sameTile(c.prev, p) &&
      !sameTile(c.pos, p) &&
      Date.now() - c.stepAt < CREATURE_STEP_MS
    );
  });
}

/** Every creature, with following stopped. */
function stopFollowing(c: Record<CreatureId, CreatureState>) {
  return Object.fromEntries(
    Object.entries(c).map(([id, st]) => [id, { ...st, follow: 0 }]),
  ) as Record<CreatureId, CreatureState>;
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
    then: Then,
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
      // Your partner trades places with you, the same way.
      if (buddyAt(s, target)) {
        set({
          prev: s.pos,
          pos: target,
          moving: true,
          stepId: s.stepId + 1,
          buddy: {
            ...s.buddy,
            pos: s.pos,
            prev: target,
            stepId: s.buddy.stepId + 1,
            facing: dirBetween(target, s.pos),
          },
        });
        // You were on a mat or the stairs: it hops to a free spot beside you instead.
        if (!buddyGround(s, s.pos)) set(placeBuddy(get()));
        soundEngine.playStep();
        return;
      }
      // Walking back into the creature that follows you swaps places, so it can never box you in.
      const blocker = creatureAt(s, target);
      if (blocker && s.creatures[blocker].follow > 0) {
        const me = s.creatures[blocker];
        set({
          prev: s.pos,
          pos: target,
          moving: true,
          stepId: s.stepId + 1,
          creatures: {
            ...s.creatures,
            [blocker]: {
              ...me,
              pos: s.pos,
              prev: me.pos,
              stepId: me.stepId + 1,
              facing: dirBetween(me.pos, s.pos),
              follow: me.follow - 1,
            },
          },
        });
        soundEngine.playStep();
        return;
      }
      if (
        !walkableIn(s.place, target) ||
        npcAt(s, target) ||
        blocker ||
        leaving(s, target)
      ) {
        soundEngine.playBump();
        return;
      }
      set({ prev: s.pos, pos: target, moving: true, stepId: s.stepId + 1 });
      soundEngine.playStep();
      // Your partner steps into the tile you just left, wherever you are, unless that tile is a
      // mat or the stairs: then it waits a step. From further than a tile away it hops straight
      // there rather than gliding through a wall.
      if (s.partner && buddyGround(s, s.pos)) {
        const near =
          Math.abs(s.buddy.pos.x - s.pos.x) +
            Math.abs(s.buddy.pos.y - s.pos.y) <=
          1;
        set({
          buddy: {
            ...s.buddy,
            pos: s.pos,
            prev: near ? s.buddy.pos : s.pos,
            stepId: s.buddy.stepId + 1,
            facing: near ? dirBetween(s.buddy.pos, s.pos) : s.facing,
          },
        });
      }
      // A friendly creature steps into the tile you just left, as long as it stays in the meadow.
      const fid = (Object.keys(s.creatures) as CreatureId[]).find(
        (id) => s.creatures[id].follow > 0,
      );
      if (fid && s.place === "town") {
        const me = s.creatures[fid];
        const ok = areaAt(s.pos) === "Wild Meadow";
        set({
          creatures: {
            ...s.creatures,
            [fid]: ok
              ? {
                  ...me,
                  pos: s.pos,
                  prev: me.pos,
                  stepId: me.stepId + 1,
                  facing: dirBetween(me.pos, s.pos),
                  follow: me.follow - 1,
                }
              : { ...me, follow: 0 },
          },
        });
      }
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
      if (s.place !== "town" && sameTile(exitOf(s.place), s.pos)) {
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
      if (hit.kind === "buddy") {
        const c = CREATURES.find((c) => c.id === s.partner)!;
        set({
          buddy: {
            ...s.buddy,
            facing: OPPOSITE[s.facing],
            hop: s.buddy.hop + 1,
          },
        });
        soundEngine.playChirp(c.pitch);
        openDialogue([c.partnerLine ?? c.lines[0]], c.name, null);
        return;
      }
      if (hit.kind === "crystal") {
        const c = CRYSTALS.find((c) => c.id === hit.id)!;
        const crystals = { ...s.crystals, [c.id]: s.crystals[c.id] + 1 };
        set({ crystals });
        soundEngine.playChime(c.pitch);
        const finale = !allRung(s.crystals) && allRung(crystals);
        openDialogue(finale ? [c.line, CAVE_FINALE] : [c.line], null, null);
        return;
      }
      if (hit.kind === "creature") {
        const c = CREATURES.find((c) => c.id === hit.id)!;
        // Only one friend follows at a time.
        const all = stopFollowing(s.creatures);
        const me = all[c.id];
        // With a partner at your side, wild creatures stay in the meadow.
        const follows = c.follows && !s.reducedMotion && !s.partner;
        set({
          ...meet(s, c.id),
          creatures: {
            ...all,
            [c.id]: {
              ...me,
              facing: OPPOSITE[s.facing],
              hop: me.hop + 1,
              follow: follows ? FOLLOW_STEPS : 0,
            },
          },
        });
        soundEngine.playChirp(c.pitch);
        openDialogue(c.lines, c.name, null);
        return;
      }
      if (hit.kind === "leader") {
        if (!s.partner) {
          openDialogue(LEADER_NO_PARTNER, LEADER_NAME, null);
          return;
        }
        openDialogue(
          s.badge ? LEADER_REMATCH : LEADER_CHALLENGE,
          LEADER_NAME,
          "battle",
        );
        return;
      }
      if (hit.kind === "npc") {
        const npc = NPCS.find((n) => n.id === hit.id)!;
        set({ npcFacing: { ...s.npcFacing, [npc.id]: OPPOSITE[s.facing] } });
        // Until you have a partner, the Professor offers you one.
        const offer = npc.id === "professor" && !s.partner;
        openDialogue(
          offer ? [...npc.lines, PARTNER_OFFER] : npc.lines,
          npc.name,
          offer ? "partner" : null,
        );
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
      // A section opens like a door; the partner choice is just a window.
      if (then === "battle") get().startBattle();
      else if (then)
        get().openModal(then, then === "partner" ? "menu" : "door");
    },

    openModal(m, via = "menu") {
      // The screen wipe is for going somewhere: sections and the map, not the journal or the
      // partner choice.
      const wipes = m !== "journal" && m !== "partner" && m !== "battle";
      set((s) => ({
        modal: m,
        wipe: wipes ? s.wipe + 1 : s.wipe,
        started: true,
      }));
      if (via === "door") soundEngine.playDoorEnter();
      else soundEngine.playModalOpen();
    },

    close() {
      const s = get();
      if (s.modal || s.detail) {
        set({
          modal: null,
          detail: null,
          battle: null,
          lastClosedAt: Date.now(),
        });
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
        creatures: stopFollowing(s.creatures),
      }));
      set(placeBuddy(get()));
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
        buddyAt(s, p) ||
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

    setReducedMotion(on) {
      set((s) => ({
        reducedMotion: on,
        creatures: on ? stopFollowing(s.creatures) : s.creatures,
      }));
    },

    creatureTick(id, roll = Math.random()) {
      const s = get();
      if (isLocked(s) || !wildHere(s).includes(id)) return;
      const me = s.creatures[id];
      if (me.follow > 0) return;
      const { zone, place } = CREATURES.find((c) => c.id === id)!;
      const blocked = (p: Vec2) =>
        sameTile(p, s.pos) ||
        sameTile(p, s.prev) ||
        npcAt(s, p) !== undefined ||
        // Never right beside you, so a creature can't wall you into a dead end.
        Math.abs(p.x - s.pos.x) + Math.abs(p.y - s.pos.y) === 1 ||
        // Nor on your partner, or the tile it is still walking off.
        (s.partner !== null &&
          (sameTile(p, s.buddy.pos) || sameTile(p, s.buddy.prev))) ||
        wildHere(s).some((o) => o !== id && sameTile(s.creatures[o].pos, p));
      const to = nextCreatureStep(me.pos, zone, roll, blocked, place);
      if (!to) return;
      set({
        creatures: {
          ...s.creatures,
          [id]: {
            ...me,
            pos: to,
            prev: me.pos,
            stepId: me.stepId + 1,
            facing: dirBetween(me.pos, to),
            stepAt: Date.now(),
          },
        },
      });
    },

    enter(id) {
      const at = id === "cave" ? CAVE_SPAWN : INTERIORS[id].spawn;
      set((s) => ({
        transit: { to: id, at, facing: "up" },
        queued: null,
        creatures: stopFollowing(s.creatures),
      }));
      soundEngine.playDoorEnter();
    },

    leave() {
      const s = get();
      if (s.place === "town" || s.transit) return;
      set({
        transit: { to: "town", ...returnTo(s.place) },
        queued: null,
      });
      soundEngine.playDoorEnter();
    },

    arrive() {
      const t = get().transit;
      if (!t) return;
      // A creature waiting on the tile you come back to (the follower that trailed you to the
      // stairs) steps aside first, so you never land on top of it.
      if (t.to === "town") {
        const s = get();
        const town = wildHere({ ...s, place: "town" });
        const id = town.find((c) => sameTile(s.creatures[c].pos, t.at));
        if (id) {
          const me = s.creatures[id];
          const taken = (p: Vec2) =>
            sameTile(p, t.at) ||
            npcAt({ ...s, place: "town" }, p) !== undefined ||
            town.some((o) => sameTile(s.creatures[o].pos, p));
          const spot = (["left", "right", "up", "down"] as Dir[])
            .map((d) => ahead(t.at, d))
            .find((p) => roamable(p) && !taken(p));
          if (spot)
            set({
              creatures: {
                ...s.creatures,
                [id]: {
                  ...me,
                  pos: spot,
                  prev: spot,
                  stepId: me.stepId + 1,
                  follow: 0,
                },
              },
            });
        }
      }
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
      set(placeBuddy(get()));
    },

    choosePartner(id) {
      const s = get();
      if (!PARTNERS.includes(id)) return;
      const c = CREATURES.find((c) => c.id === id)!;
      set({
        ...meet(s, id),
        partner: id,
        creatures: stopFollowing(s.creatures),
        modal: null,
        lastClosedAt: Date.now(),
      });
      set(placeBuddy(get()));
      soundEngine.playChirp(c.pitch);
    },

    loadSaved(raw) {
      if (raw === null) return;
      let data: unknown;
      try {
        data = JSON.parse(raw);
      } catch {
        return;
      }
      if (typeof data !== "object" || data === null) return;
      const { met, partner, badge } = data as {
        met?: unknown;
        partner?: unknown;
        badge?: unknown;
      };
      const known = new Set<string>(CREATURES.map((c) => c.id));
      const list = Array.isArray(met)
        ? [...new Set(met.filter((m): m is CreatureId => known.has(m)))]
        : [];
      const mate = PARTNERS.find((p) => p === partner) ?? null;
      if (mate && !list.includes(mate)) list.push(mate);
      set((s) => ({
        met: list,
        partner: mate,
        badge: badge === true,
        // With a partner, no wild creature trails you.
        creatures: mate ? stopFollowing(s.creatures) : s.creatures,
      }));
      set(placeBuddy(get()));
    },

    startBattle() {
      const s = get();
      if (!s.partner) return;
      set({ ...meet(s, "gearbolt"), battle: newBattle() });
      if (s.modal !== "battle") get().openModal("battle");
    },

    battleMove(m, roll = Math.random()) {
      const s = get();
      if (!s.battle || !s.partner || s.modal !== "battle") return;
      const name = CREATURES.find((c) => c.id === s.partner)!.name;
      const battle = playTurn(s.battle, m, roll, name);
      if (battle === s.battle) return;
      set({ battle, badge: s.badge || battle.phase === "won" });
      soundEngine.playMenuSelect();
    },

    openJournal() {
      if (isLocked(get())) return;
      get().openModal("journal");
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
