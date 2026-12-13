import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FOE_HP,
  MOVES,
  YOU_HP,
  newBattle,
  playTurn,
  type BattleState,
  type MoveId,
} from "@/data/battle";
import { CREATURES } from "@/data/creatures";
import { LEADER_AT, walkableIn } from "@/data/interiors";
import { skillGroups } from "@/data/portfolio";
import {
  creatureAt,
  initialGameState,
  thingAt,
  useGameStore,
  wildHere,
} from "@/store/useGameStore";
import type { Dir, Vec2 } from "@/utils/grid";
import { soundEngine } from "@/utils/soundEngine";

const turn = (b: BattleState, m: MoveId, roll = 0) =>
  playTurn(b, m, roll, "Mossmop");

describe("battle rules", () => {
  it("starts full", () => {
    const b = newBattle();
    expect(b.you).toBe(YOU_HP);
    expect(b.foe).toBe(FOE_HP);
    expect(YOU_HP).toBe(30);
    expect(FOE_HP).toBe(34);
    expect(b.phase).toBe("choose");
  });

  it("every move is named after one of Akshit's skill groups", () => {
    const groups = skillGroups.map((g) => g.group);
    for (const m of Object.values(MOVES)) expect(groups).toContain(m.group);
  });

  it("rush hits for 8 and the foe answers with Gear Grind", () => {
    const b = turn(newBattle(), "rush");
    expect(b.foe).toBe(FOE_HP - 8);
    expect(b.you).toBe(YOU_HP - 6);
    expect(b.log.join(" ")).toMatch(/Gear Grind/);
  });

  it("spark ranges 5 to 11 with the roll", () => {
    expect(turn(newBattle(), "spark", 0).foe).toBe(FOE_HP - 5);
    expect(turn(newBattle(), "spark", 0.999).foe).toBe(FOE_HP - 11);
  });

  it("loop hits twice", () => {
    expect(turn(newBattle(), "loop").foe).toBe(FOE_HP - 8);
  });

  it("shield halves the next hit, wind-up doubles it", () => {
    let b = turn(newBattle(), "rush"); // Gear Grind: 6
    b = turn(b, "shield"); // Wind-Up: no hit, shield waits
    expect(b.you).toBe(YOU_HP - 6);
    expect(b.shield).toBe(true);
    expect(b.windUp).toBe(true);
    b = turn(b, "rush"); // Bolt Bash 7, doubled to 14, halved to 7
    expect(b.you).toBe(YOU_HP - 6 - 7);
    expect(b.shield).toBe(false);
    expect(b.windUp).toBe(false);
  });

  it("hp never goes below zero and the foe doesn't act when knocked out", () => {
    const b = turn({ ...newBattle(), foe: 3 }, "rush");
    expect(b.foe).toBe(0);
    expect(b.you).toBe(YOU_HP);
    expect(b.phase).toBe("won");
    const l = turn({ ...newBattle(), you: 2 }, "shield");
    expect(l.you).toBe(0);
    expect(l.phase).toBe("lost");
  });

  it("a sensible line wins in about four turns", () => {
    let b = newBattle();
    for (const [m, r] of [
      ["rush", 0],
      ["spark", 0.99],
      ["loop", 0],
      ["rush", 0],
    ] as const)
      b = turn(b, m, r);
    expect(b.phase).toBe("won");
    expect(b.you).toBeGreaterThan(0);
  });

  it("moves are ignored once the battle is over", () => {
    const won = { ...newBattle(), foe: 0, phase: "won" as const };
    expect(turn(won, "rush")).toBe(won);
  });
});

const s = () => useGameStore.getState();
const place = (pos: Vec2, facing: Dir) =>
  useGameStore.setState({ pos, prev: pos, facing });
const finishDialogue = () => {
  while (s().dialogue.length) s().advance();
};
function faceLeader() {
  useGameStore.setState({ place: "gym" });
  place({ x: LEADER_AT.x, y: LEADER_AT.y + 1 }, "up");
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  vi.spyOn(soundEngine, "playChirp").mockImplementation(() => {});
  useGameStore.setState({ ...initialGameState(), started: true });
});

describe("the gym leader", () => {
  it("stands behind the stands, where you can't walk", () => {
    expect(walkableIn("gym", LEADER_AT)).toBe(false);
    expect(walkableIn("gym", { x: LEADER_AT.x, y: LEADER_AT.y + 1 })).toBe(
      true,
    );
    useGameStore.setState({ place: "gym" });
    expect(thingAt(s(), LEADER_AT)).toEqual({ kind: "leader" });
  });

  it("the leader sends you to the Professor without a partner", () => {
    faceLeader();
    s().interact();
    expect(s().dialogue.join(" ")).toMatch(/Professor/);
    finishDialogue();
    expect(s().modal).toBeNull();
    expect(s().battle).toBeNull();
  });

  it("talking to the leader with a partner opens the battle", () => {
    s().choosePartner("mossmop");
    vi.advanceTimersByTime(500);
    faceLeader();
    s().interact();
    expect(s().speaker).toBe("Gym Leader");
    finishDialogue();
    expect(s().modal).toBe("battle");
    expect(s().battle?.phase).toBe("choose");
    expect(s().met).toContain("gearbolt");
  });

  it("winning earns the badge and records Gearbolt", () => {
    s().choosePartner("mossmop");
    s().startBattle();
    useGameStore.setState({ battle: { ...s().battle!, foe: 1 } });
    s().battleMove("rush");
    expect(s().battle?.phase).toBe("won");
    expect(s().badge).toBe(true);
    expect(s().met).toContain("gearbolt");
  });

  it("escape leaves the battle without a badge", () => {
    s().choosePartner("mossmop");
    s().startBattle();
    s().battleMove("rush");
    s().close();
    expect(s().modal).toBeNull();
    expect(s().battle).toBeNull();
    expect(s().badge).toBe(false);
  });

  it("no battle without a partner, even when asked directly", () => {
    s().startBattle();
    expect(s().battle).toBeNull();
    expect(s().modal).toBeNull();
  });
});

describe("new creatures", () => {
  it("Gearbolt is never wild", () => {
    const g = CREATURES.find((c) => c.id === "gearbolt")!;
    expect(g.battleOnly).toBe(true);
    for (const place of ["town", "cave", "gym"] as const) {
      useGameStore.setState({ place, badge: true });
      expect(wildHere(s())).not.toContain("gearbolt");
    }
  });

  it("Embermote waits for the badge", () => {
    const e = s().creatures.embermote.pos;
    expect(creatureAt(s(), e)).toBeUndefined();
    const before = e;
    for (let i = 0; i < 20; i++) s().creatureTick("embermote", 0.9);
    expect(s().creatures.embermote.pos).toEqual(before);
    useGameStore.setState({ badge: true });
    expect(creatureAt(s(), e)).toBe("embermote");
  });

  it("Pondlet and Barkbun live in town, in their zones", () => {
    for (const id of ["pondlet", "barkbun"] as const) {
      const c = CREATURES.find((x) => x.id === id)!;
      expect(c.place).toBe("town");
      expect(creatureAt(s(), c.at)).toBe(id);
    }
  });

  it("a saved badge must be exactly true", () => {
    s().loadSaved(JSON.stringify({ met: [], badge: "yes" }));
    expect(s().badge).toBe(false);
    s().loadSaved(JSON.stringify({ met: [], badge: true }));
    expect(s().badge).toBe(true);
  });
});
