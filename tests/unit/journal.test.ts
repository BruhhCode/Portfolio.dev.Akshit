import { beforeEach, describe, expect, it, vi } from "vitest";
import { CRYSTALS } from "@/data/cave";
import {
  CREATURES,
  JOURNAL_ORDER,
  inZone,
  type CreatureId,
} from "@/data/creatures";
import { walkableIn } from "@/data/interiors";
import { FAST_TRAVEL, NPCS, type Section } from "@/data/worldData";
import {
  creatureAt,
  initialGameState,
  npcAt,
  useGameStore,
} from "@/store/useGameStore";
import { ahead, DIRS, sameTile, type Dir, type Vec2 } from "@/utils/grid";
import { roamable } from "@/utils/creatureMove";
import { soundEngine } from "@/utils/soundEngine";

const s = () => useGameStore.getState();
const place = (pos: Vec2, facing: Dir) =>
  useGameStore.setState({ pos, prev: pos, facing });
const walk = (d: Dir) => {
  s().tryMove(d);
  s().finishStep();
};
const creature = (id: CreatureId) => CREATURES.find((c) => c.id === id)!;
/** Stand below a creature (or wherever it can be faced from), facing it, and press Space. */
function talkTo(id: CreatureId) {
  const p = s().creatures[id].pos;
  const d = (Object.keys(DIRS) as Dir[]).find((k) =>
    walkableIn(s().place, { x: p.x - DIRS[k].x, y: p.y - DIRS[k].y }),
  )!;
  place({ x: p.x - DIRS[d].x, y: p.y - DIRS[d].y }, d);
  s().interact();
}
const finishDialogue = () => {
  while (s().dialogue.length) s().advance();
};
function goTo(where: "cave") {
  const stairs = { x: 32, y: 28 };
  place({ x: stairs.x, y: stairs.y - 1 }, "down");
  walk("down");
  s().arrive();
  expect(s().place).toBe(where);
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  vi.spyOn(soundEngine, "playChirp").mockImplementation(() => {});
  vi.spyOn(soundEngine, "playChime").mockImplementation(() => {});
  useGameStore.setState({ ...initialGameState(), started: true });
});

describe("the field journal", () => {
  it("lists thirteen creatures: the town's nine, the cave three, then Gearbolt", () => {
    expect(JOURNAL_ORDER).toHaveLength(13);
    expect(new Set(JOURNAL_ORDER).size).toBe(13);
    expect(
      JOURNAL_ORDER.slice(0, 9).every((id) => creature(id).place === "town"),
    ).toBe(true);
    expect(
      JOURNAL_ORDER.slice(9, 12).every((id) => creature(id).place === "cave"),
    ).toBe(true);
    expect(JOURNAL_ORDER[8]).toBe("embermote");
    expect(JOURNAL_ORDER[11]).toBe("tidelume");
    expect(JOURNAL_ORDER[12]).toBe("gearbolt");
    for (const c of CREATURES) {
      expect(c.habitat.length).toBeGreaterThan(0);
      expect(c.note.length).toBeGreaterThan(0);
    }
  });

  it("talking to a creature records it once and announces it", () => {
    talkTo("thistlehog");
    expect(s().met).toEqual(["thistlehog"]);
    expect(s().newEntry?.id).toBe("thistlehog");
    const n = s().newEntry!.n;
    finishDialogue();
    vi.advanceTimersByTime(500);
    talkTo("thistlehog");
    expect(s().met).toEqual(["thistlehog"]);
    expect(s().newEntry!.n).toBe(n);
  });

  it("bad saved data is ignored", () => {
    s().loadSaved("not json at all");
    expect(s().met).toEqual([]);
    expect(s().partner).toBeNull();
    s().loadSaved(
      JSON.stringify({
        met: ["mossmop", "pikachu", 3, "mossmop"],
        partner: "thistlehog",
      }),
    );
    expect(s().met).toEqual(["mossmop"]);
    expect(s().partner).toBeNull();
    s().loadSaved(JSON.stringify({ met: "nope", partner: "cogwhistle" }));
    expect(s().partner).toBe("cogwhistle");
    s().loadSaved(null);
    expect(s().partner).toBe("cogwhistle");
  });

  it("journal waits for dialogue and the loading card", () => {
    useGameStore.setState({ dialogue: ["hi"] });
    s().openJournal();
    expect(s().modal).toBeNull();
    useGameStore.setState({
      dialogue: [],
      transit: { to: "mart", at: { x: 4, y: 5 }, facing: "up" },
    });
    s().openJournal();
    expect(s().modal).toBeNull();
    useGameStore.setState({ transit: null });
    s().openJournal();
    expect(s().modal).toBe("journal");
  });
});

describe("choosing a partner", () => {
  function talkToProfessor() {
    const p = s().npcs.professor.pos;
    place({ x: p.x, y: p.y + 1 }, "up");
    s().interact();
    finishDialogue();
  }

  it("the Professor offers a partner until you pick one", () => {
    talkToProfessor();
    expect(s().modal).toBe("partner");
    s().close();
    vi.advanceTimersByTime(500);
    talkToProfessor();
    expect(s().modal).toBe("partner");
    s().choosePartner("mossmop");
    expect(s().modal).toBeNull();
    vi.advanceTimersByTime(500);
    talkToProfessor();
    expect(s().modal).toBeNull();
  });

  it("only the three friendly creatures can be partners", () => {
    s().choosePartner("thistlehog");
    expect(s().partner).toBeNull();
    s().choosePartner("dandefluff");
    expect(s().partner).toBe("dandefluff");
    expect(s().met).toContain("dandefluff");
  });

  it("the partner leaves the meadow", () => {
    const wild = s().creatures.mossmop.pos;
    s().choosePartner("mossmop");
    expect(creatureAt(s(), wild)).toBeUndefined();
    const before = s().creatures.mossmop.pos;
    for (let i = 0; i < 20; i++) s().creatureTick("mossmop", 0.9);
    expect(s().creatures.mossmop.pos).toEqual(before);
  });

  it("the partner follows one tile behind in town", () => {
    place({ x: 12, y: 10 }, "right");
    s().choosePartner("cogwhistle");
    walk("right");
    walk("right");
    expect(s().pos).toEqual({ x: 14, y: 10 });
    expect(s().buddy.pos).toEqual({ x: 13, y: 10 });
  });

  it("walking back into your partner swaps places", () => {
    place({ x: 12, y: 10 }, "right");
    s().choosePartner("cogwhistle");
    walk("right");
    walk("right");
    walk("left"); // turn
    walk("left");
    expect(s().pos).toEqual({ x: 13, y: 10 });
    expect(s().buddy.pos).toEqual({ x: 14, y: 10 });
  });

  it("partner lands on a free tile wherever you go", () => {
    s().choosePartner("mossmop");
    const ok = () => {
      const b = s().buddy.pos;
      expect(walkableIn(s().place, b), JSON.stringify(b)).toBe(true);
      expect(sameTile(b, s().pos)).toBe(false);
      expect(npcAt(s(), b)).toBeUndefined();
      expect(creatureAt(s(), b)).toBeUndefined();
    };
    for (const m of Object.keys(FAST_TRAVEL) as Section[]) {
      s().teleport(m, false);
      ok();
    }
    s().enter("mart");
    s().arrive();
    ok();
    s().leave();
    s().arrive();
    ok();
    goTo("cave");
    ok();
    s().leave();
    s().arrive();
    ok();
  });

  it("Space on your partner makes it hop and chirp", () => {
    place({ x: 12, y: 10 }, "right");
    s().choosePartner("dandefluff");
    walk("right");
    walk("left"); // turn to face it
    vi.advanceTimersByTime(500); // past the guard after the picker closed
    const hop = s().buddy.hop;
    s().interact();
    expect(s().buddy.hop).toBe(hop + 1);
    expect(soundEngine.playChirp).toHaveBeenCalled();
    expect(s().speaker).toBe("Dandefluff");
  });

  it("wild creatures don't follow once you have a partner", () => {
    s().choosePartner("dandefluff");
    talkTo("cogwhistle");
    expect(s().creatures.cogwhistle.follow).toBe(0);
  });

  it("townspeople don't walk into your partner", () => {
    s().choosePartner("mossmop");
    const prof = NPCS.find((n) => n.id === "professor")!;
    const next = prof.route[1];
    useGameStore.setState({
      buddy: { ...s().buddy, pos: next, prev: next },
      pos: { x: 2, y: 2 },
      prev: { x: 2, y: 2 },
    });
    for (let i = 0; i < 5; i++) s().npcTick("professor");
    expect(sameTile(s().npcs.professor.pos, next)).toBe(false);
  });
});

describe("cave creatures", () => {
  const cave = CREATURES.filter((c) => c.place === "cave");

  it("wander only in the cave, inside their zone", () => {
    goTo("cave");
    place({ x: 7, y: 10 }, "up");
    for (let i = 0; i < 300; i++)
      for (const c of cave) {
        s().creatureTick(
          c.id,
          ((i * 7919 + c.id.length * 104729) % 1000) / 1000,
        );
        const p = s().creatures[c.id].pos;
        expect(inZone(p, c.zone), c.id).toBe(true);
        expect(walkableIn("cave", p), c.id).toBe(true);
      }
    s().leave();
    s().arrive();
    const before = cave.map((c) => s().creatures[c.id].pos);
    for (let i = 0; i < 50; i++)
      for (const c of cave) s().creatureTick(c.id, 0.9);
    expect(cave.map((c) => s().creatures[c.id].pos)).toEqual(before);
  });

  it("town creatures can't be met from the cave", () => {
    goTo("cave");
    const p = s().creatures.mossmop.pos;
    expect(creatureAt(s(), p)).toBeUndefined();
  });

  it("Tidelume hides until the finale", () => {
    goTo("cave");
    const t = s().creatures.tidelume.pos;
    expect(creatureAt(s(), t)).toBeUndefined();
    useGameStore.setState({
      crystals: Object.fromEntries(CRYSTALS.map((c) => [c.id, 1])) as never,
    });
    expect(creatureAt(s(), t)).toBe("tidelume");
    talkTo("tidelume");
    expect(s().met).toContain("tidelume");
  });
});

describe("partner polish", () => {
  const notMat = () =>
    expect(roamableAt(s().buddy.pos), JSON.stringify(s().buddy.pos)).toBe(true);
  const roamableAt = (p: Vec2) =>
    s().place === "town" ? roamable(p) : walkableIn(s().place, p);

  it("coming out of a building, your partner stands beside or behind you, not in your way", () => {
    s().choosePartner("mossmop");
    s().enter("gym");
    s().arrive();
    s().leave();
    s().arrive();
    expect(sameTile(s().buddy.pos, ahead(s().pos, s().facing))).toBe(false);
    notMat();
  });

  it("your partner never steps onto a mat or the stairs behind you", () => {
    s().choosePartner("mossmop");
    s().teleport("projects", false); // lands on the gym mat
    vi.advanceTimersByTime(500);
    walk("down");
    walk("down");
    notMat();
    walk("down");
    notMat();
  });

  it("your partner follows you inside a room and in the cave", () => {
    s().choosePartner("dandefluff");
    s().enter("mart");
    s().arrive();
    const start = s().pos;
    walk("up");
    expect(s().pos).not.toEqual(start);
    expect(s().buddy.pos).toEqual(start);
    s().leave();
    s().arrive();
    goTo("cave");
    place({ x: 7, y: 9 }, "up");
    useGameStore.setState({
      buddy: { ...s().buddy, pos: { x: 7, y: 10 }, prev: { x: 7, y: 10 } },
    });
    walk("left");
    walk("left");
    expect(s().pos).toEqual({ x: 6, y: 9 });
    expect(s().buddy.pos).toEqual({ x: 7, y: 9 });
  });

  it("a partner standing far off jumps behind you instead of sliding through walls", () => {
    place({ x: 12, y: 10 }, "right");
    s().choosePartner("cogwhistle");
    useGameStore.setState({
      buddy: { ...s().buddy, pos: { x: 12, y: 13 }, prev: { x: 12, y: 13 } },
    });
    walk("right");
    expect(s().buddy.pos).toEqual({ x: 12, y: 10 });
    expect(s().buddy.prev).toEqual({ x: 12, y: 10 });
  });

  it("your partner is never placed on Tidelume once it has risen", () => {
    goTo("cave");
    useGameStore.setState({
      crystals: Object.fromEntries(CRYSTALS.map((c) => [c.id, 1])) as never,
    });
    place({ x: 7, y: 9 }, "down");
    s().choosePartner("mossmop");
    expect(sameTile(s().buddy.pos, s().creatures.tidelume.pos)).toBe(false);
  });

  it("the journal and partner windows open without the door sound or the screen wipe", () => {
    const door = vi
      .spyOn(soundEngine, "playDoorEnter")
      .mockImplementation(() => {});
    const wipe = s().wipe;
    s().openJournal();
    s().close();
    vi.advanceTimersByTime(500);
    const p = s().npcs.professor.pos;
    place({ x: p.x, y: p.y + 1 }, "up");
    s().interact();
    finishDialogue();
    expect(s().modal).toBe("partner");
    expect(s().wipe).toBe(wipe);
    expect(door).not.toHaveBeenCalled();
    s().close();
    s().openModal("about");
    expect(s().wipe).toBe(wipe + 1);
  });

  it("loading a saved partner stops a wild creature from trailing you", () => {
    talkTo("cogwhistle");
    finishDialogue();
    expect(s().creatures.cogwhistle.follow).toBeGreaterThan(0);
    s().loadSaved(JSON.stringify({ met: [], partner: "mossmop" }));
    expect(s().creatures.cogwhistle.follow).toBe(0);
  });
});
