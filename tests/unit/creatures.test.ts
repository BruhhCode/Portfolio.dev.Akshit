import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CREATURES,
  CREATURE_STEP_MS,
  inZone,
  type CreatureId,
} from "@/data/creatures";
import { NPCS, areaAt, isWalkable, tileAt } from "@/data/worldData";
import { initialGameState, useGameStore } from "@/store/useGameStore";
import { nextCreatureStep } from "@/utils/creatureMove";
import { sameTile, type Dir, type Vec2 } from "@/utils/grid";
import { soundEngine } from "@/utils/soundEngine";

const s = () => useGameStore.getState();
const place = (pos: Vec2, facing: Dir) =>
  useGameStore.setState({ pos, prev: pos, facing });
const walk = (d: Dir) => {
  s().tryMove(d);
  s().finishStep();
};
const ids = CREATURES.filter((c) => !c.battleOnly).map((c) => c.id);
const at = (id: CreatureId) => s().creatures[id].pos;
/** Put a creature somewhere, standing still. */
const put = (id: CreatureId, pos: Vec2) =>
  useGameStore.setState((st) => ({
    creatures: {
      ...st.creatures,
      [id]: { ...st.creatures[id], pos, prev: pos },
    },
  }));
/** Face creature `id` from the tile below it. */
const faceFromBelow = (id: CreatureId) => {
  const p = at(id);
  place({ x: p.x, y: p.y + 1 }, "up");
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  useGameStore.setState({ ...initialGameState(), started: true });
});

describe("creature data", () => {
  it("nine town creatures, three cave creatures and Gearbolt, all with unique names", () => {
    const wild = CREATURES.filter((c) => !c.battleOnly);
    expect(wild.filter((c) => c.place === "town")).toHaveLength(9);
    expect(wild.filter((c) => c.place === "cave")).toHaveLength(3);
    expect(CREATURES.filter((c) => c.battleOnly).map((c) => c.id)).toEqual([
      "gearbolt",
    ]);
    expect(new Set(CREATURES.map((c) => c.name)).size).toBe(13);
    expect(CREATURES.filter((c) => c.follows)).toHaveLength(3);
  });

  it("creature starts are walkable ground inside their zone, in one area of town", () => {
    for (const c of CREATURES.filter(
      (c) => c.place === "town" && !c.battleOnly,
    )) {
      expect(isWalkable(c.at), c.id).toBe(true);
      expect(inZone(c.at, c.zone), c.id).toBe(true);
      expect("g.,".includes(tileAt(c.at)), c.id).toBe(true);
      for (const p of [
        { x: c.zone.x0, y: c.zone.y0 },
        { x: c.zone.x1, y: c.zone.y1 },
      ])
        expect(areaAt(p), c.id).toBe(areaAt(c.at));
    }
  });
});

describe("nextCreatureStep", () => {
  const zone = { x0: 25, y0: 3, x1: 29, y1: 7 };
  it("sometimes stays put", () => {
    expect(
      nextCreatureStep({ x: 26, y: 4 }, zone, 0.1, () => false),
    ).toBeNull();
  });
  it("never leaves its zone or walks into a blocked tile", () => {
    for (let r = 0.35; r < 1; r += 0.01) {
      const to = nextCreatureStep({ x: 25, y: 3 }, zone, r, (p) => p.x === 26);
      if (to) {
        expect(inZone(to, zone)).toBe(true);
        expect(to.x).not.toBe(26);
        expect(isWalkable(to)).toBe(true);
      }
    }
  });
  it("heads home when outside its zone", () => {
    for (let r = 0.35; r < 1; r += 0.01) {
      const to = nextCreatureStep({ x: 31, y: 6 }, zone, r, () => false);
      if (to) expect(to.x).toBeLessThan(31);
    }
  });
});

describe("creatures in the store", () => {
  it("creatures stay in their zone and never collide", () => {
    place({ x: 32, y: 10 }, "down");
    for (let i = 0; i < 400; i++)
      for (const id of ids) {
        s().creatureTick(id, ((i * 7919 + id.length * 104729) % 1000) / 1000);
        const p = at(id);
        const c = CREATURES.find((c) => c.id === id)!;
        expect(inZone(p, c.zone), id).toBe(true);
        expect(isWalkable(p)).toBe(true);
        expect(sameTile(p, s().pos)).toBe(false);
        for (const n of NPCS)
          expect(sameTile(p, s().npcs[n.id].pos)).toBe(false);
        for (const o of ids)
          if (o !== id) expect(sameTile(p, at(o)), `${id} ${o}`).toBe(false);
      }
  });

  it("creatures are still while locked", () => {
    const before = ids.map(at);
    useGameStore.setState({ dialogue: ["hi"] });
    for (let i = 0; i < 50; i++)
      for (const id of ids) s().creatureTick(id, 0.9);
    expect(ids.map(at)).toEqual(before);
    useGameStore.setState({ dialogue: [], modal: "about" });
    for (let i = 0; i < 50; i++)
      for (const id of ids) s().creatureTick(id, 0.9);
    expect(ids.map(at)).toEqual(before);
  });

  it("the player can't walk into a creature", () => {
    faceFromBelow("mossmop");
    const pos = s().pos;
    s().tryMove("up");
    expect(s().pos).toEqual(pos);
  });

  it("talking makes it hop and chirp", () => {
    const chirp = vi
      .spyOn(soundEngine, "playChirp")
      .mockImplementation(() => {});
    faceFromBelow("thistlehog");
    const hop = s().creatures.thistlehog.hop;
    s().interact();
    expect(chirp).toHaveBeenCalledOnce();
    expect(s().creatures.thistlehog.hop).toBe(hop + 1);
    expect(s().creatures.thistlehog.facing).toBe("down");
    expect(s().speaker).toBe("Thistlehog");
    expect(s().dialogue.length).toBeGreaterThan(0);
  });

  it("followers trail one tile behind", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    put(follower, { x: 33, y: 14 });
    place({ x: 33, y: 15 }, "up");
    s().interact();
    s().close();
    vi.advanceTimersByTime(500);
    walk("down"); // turn
    walk("down");
    expect(s().pos).toEqual({ x: 33, y: 16 });
    expect(at(follower)).toEqual({ x: 33, y: 15 });
    walk("down");
    expect(at(follower)).toEqual({ x: 33, y: 16 });
  });

  it("following ends after its steps, and on fast travel or entering a building", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    put(follower, { x: 33, y: 14 });
    place({ x: 33, y: 15 }, "up");
    s().interact();
    s().close();
    vi.advanceTimersByTime(500);
    walk("down");
    for (let i = 0; i < 12; i++) walk("down");
    const stop = at(follower);
    walk("down");
    walk("down");
    expect(at(follower)).toEqual(stop);
    expect(s().creatures[follower].follow).toBe(0);

    put(follower, { x: 33, y: 14 });
    place({ x: 33, y: 15 }, "up");
    s().interact();
    s().close();
    s().teleport("about");
    expect(s().creatures[follower].follow).toBe(0);
  });

  it("followers never leave the meadow", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    put(follower, { x: 25, y: 11 });
    place({ x: 24, y: 11 }, "right");
    s().interact();
    s().close();
    vi.advanceTimersByTime(500);
    walk("left");
    walk("left");
    walk("left");
    expect(areaAt(at(follower))).toBe("Wild Meadow");
  });

  it("walking back into your follower swaps places with it", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    put(follower, { x: 33, y: 14 });
    place({ x: 33, y: 15 }, "up");
    s().interact();
    s().close();
    vi.advanceTimersByTime(500);
    walk("down");
    walk("down");
    expect(at(follower)).toEqual({ x: 33, y: 15 });
    walk("up"); // turn
    walk("up");
    expect(s().pos).toEqual({ x: 33, y: 15 });
    expect(at(follower)).toEqual({ x: 33, y: 16 });
  });

  it("a creature outside its zone finds its way home around obstacles", () => {
    // Under the meadow sign at (25,9): the straight way north is blocked.
    put("mossmop", { x: 25, y: 10 });
    const zone = CREATURES.find((c) => c.id === "mossmop")!.zone;
    for (let i = 0; i < 400 && !inZone(at("mossmop"), zone); i++) {
      s().creatureTick("mossmop", 0.36 + ((i * 0.37) % 0.63));
    }
    expect(inZone(at("mossmop"), zone)).toBe(true);
  });

  it("under reduced motion, creatures don't follow", () => {
    s().setReducedMotion(true);
    const follower = CREATURES.find((c) => c.follows)!.id;
    faceFromBelow(follower);
    s().interact();
    expect(s().creatures[follower].follow).toBe(0);
  });

  it("a wandering creature never steps right next to you", () => {
    place({ x: 27, y: 5 }, "down");
    put("mossmop", { x: 25, y: 3 });
    const near = (p: Vec2) => Math.abs(p.x - 27) + Math.abs(p.y - 5) === 1;
    for (let i = 0; i < 300; i++) {
      s().creatureTick("mossmop", 0.36 + ((i * 0.37) % 0.63));
      expect(near(at("mossmop")), `tick ${i}`).toBe(false);
    }
  });

  it("you can't step into a tile a creature is still leaving", () => {
    useGameStore.setState((st) => ({
      creatures: {
        ...st.creatures,
        mossmop: {
          ...st.creatures.mossmop,
          pos: { x: 26, y: 3 },
          prev: { x: 26, y: 4 },
          stepAt: Date.now(),
        },
      },
    }));
    place({ x: 26, y: 5 }, "up");
    s().tryMove("up");
    expect(s().pos).toEqual({ x: 26, y: 5 });
    vi.advanceTimersByTime(CREATURE_STEP_MS + 10);
    s().tryMove("up");
    expect(s().pos).toEqual({ x: 26, y: 4 });
  });

  it("following ends when you walk into a building", () => {
    const follower = CREATURES.find((c) => c.follows)!.id;
    useGameStore.setState((st) => ({
      creatures: {
        ...st.creatures,
        [follower]: { ...st.creatures[follower], follow: 4 },
      },
    }));
    s().enter("mart");
    expect(s().creatures[follower].follow).toBe(0);
  });

  it("creatures are still while the loading card or a detail window is open", () => {
    const before = ids.map(at);
    useGameStore.setState({
      transit: { to: "mart", at: { x: 4, y: 5 }, facing: "up" },
    });
    for (let i = 0; i < 50; i++)
      for (const id of ids) s().creatureTick(id, 0.9);
    expect(ids.map(at)).toEqual(before);
    useGameStore.setState({
      transit: null,
      detail: { section: "skills", index: 0 },
    });
    for (let i = 0; i < 50; i++)
      for (const id of ids) s().creatureTick(id, 0.9);
    expect(ids.map(at)).toEqual(before);
  });
});
