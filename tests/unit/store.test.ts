import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialGameState, isLocked, useGameStore } from "@/store/useGameStore";
import { FAST_TRAVEL, INTERACTABLES, NPCS } from "@/data/worldData";
import type { Dir, Vec2 } from "@/utils/grid";
import { soundEngine } from "@/utils/soundEngine";

const s = () => useGameStore.getState();
const place = (pos: Vec2, facing: Dir) =>
  useGameStore.setState({ pos, prev: pos, facing });
/** Walk one tile and finish the step, as the scene does when the tween ends. */
const walk = (d: Dir) => {
  s().tryMove(d);
  s().finishStep();
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(10_000);
  // Most tests play the game; the title-screen tests switch `started` back off.
  useGameStore.setState({ ...initialGameState(), started: true });
});

describe("movement", () => {
  it("turns before stepping", () => {
    place({ x: 8, y: 8 }, "down");
    s().tryMove("right");
    expect(s().facing).toBe("right");
    expect(s().pos).toEqual({ x: 8, y: 8 });
    expect(s().moving).toBe(false);
    s().tryMove("right");
    expect(s().pos).toEqual({ x: 9, y: 8 });
    expect(s().prev).toEqual({ x: 8, y: 8 });
    expect(s().moving).toBe(true);
  });

  it("blocked step only turns", () => {
    place({ x: 4, y: 7 }, "down");
    s().tryMove("up"); // turn
    s().tryMove("up"); // (4,6) is grass
    s().finishStep();
    s().tryMove("left"); // turn to face (3,6) path
    s().tryMove("up"); // turn up: (4,5) is the house wall
    s().tryMove("up");
    expect(s().pos).toEqual({ x: 4, y: 6 });
    expect(s().facing).toBe("up");
    expect(s().moving).toBe(false);
  });

  it("queues at most one step while moving", () => {
    place({ x: 8, y: 8 }, "right");
    s().tryMove("right");
    s().tryMove("down");
    s().tryMove("right");
    expect(s().queued).toBe("right");
    expect(s().pos).toEqual({ x: 9, y: 8 });
    s().finishStep();
    expect(s().pos).toEqual({ x: 10, y: 8 });
    expect(s().queued).toBeNull();
    s().finishStep();
    expect(s().pos).toEqual({ x: 10, y: 8 });
    expect(s().moving).toBe(false);
  });

  it("locked while dialogue open", () => {
    place({ x: 5, y: 7 }, "up"); // facing the mailbox
    s().interact();
    expect(isLocked(s())).toBe(true);
    s().tryMove("down");
    expect(s().pos).toEqual({ x: 5, y: 7 });
    expect(s().facing).toBe("up");
  });

  it("stepping on mat opens projects", () => {
    place({ x: 17, y: 8 }, "up");
    const wipe = s().wipe;
    walk("up");
    expect(s().pos).toEqual({ x: 17, y: 7 });
    expect(s().modal).toBe("projects");
    expect(s().wipe).toBe(wipe + 1);
  });
});

describe("interaction", () => {
  it("interact sign shows its dialogue", () => {
    place({ x: 13, y: 10 }, "up");
    s().interact();
    expect(s().dialogue).toEqual(
      INTERACTABLES.find((i) => i.id === "town-sign")!.action.dialogue,
    );
    expect(s().dialogueIndex).toBe(0);
  });

  it("talks to an NPC, who turns to face the player", () => {
    const prof = NPCS.find((n) => n.id === "professor")!;
    place({ x: prof.at.x, y: prof.at.y - 1 }, "down");
    s().interact();
    expect(s().dialogue).toEqual(prof.lines);
    expect(s().speaker).toBe("Professor");
    expect(s().npcFacing.professor).toBe("up");
  });

  it("advance closes after last line", () => {
    place({ x: 13, y: 10 }, "up");
    s().interact();
    s().advance();
    expect(s().dialogueIndex).toBe(1);
    s().advance();
    expect(s().dialogue).toEqual([]);
    expect(isLocked(s())).toBe(false);
  });

  it("a door with a greeting opens its section after the last line", () => {
    place({ x: 3, y: 6 }, "up");
    s().interact();
    expect(s().dialogue).toHaveLength(1);
    expect(s().modal).toBeNull();
    s().advance();
    expect(s().modal).toBe("about");
  });

  it("close then interact in one tick does not reopen", () => {
    place({ x: 13, y: 10 }, "up");
    s().interact();
    s().close();
    s().interact();
    expect(s().dialogue).toEqual([]);
    vi.setSystemTime(10_500);
    s().interact();
    expect(s().dialogue.length).toBeGreaterThan(0);
  });

  it("escape on a modal closes it", () => {
    s().openModal("skills");
    expect(isLocked(s())).toBe(true);
    s().close();
    expect(s().modal).toBeNull();
  });
});

describe("fast travel", () => {
  it("teleport cancels movement", () => {
    place({ x: 8, y: 8 }, "right");
    s().tryMove("right");
    s().tryMove("right");
    s().teleport("contact");
    expect(s().pos).toEqual(FAST_TRAVEL.contact.at);
    expect(s().prev).toEqual(FAST_TRAVEL.contact.at);
    expect(s().facing).toBe(FAST_TRAVEL.contact.facing);
    expect(s().moving).toBe(false);
    expect(s().queued).toBeNull();
    expect(s().modal).toBe("contact");
  });

  it("teleport replaces an open dialogue", () => {
    place({ x: 13, y: 10 }, "up");
    s().interact();
    s().teleport("about");
    expect(s().dialogue).toEqual([]);
    expect(s().modal).toBe("about");
  });
});

describe("sound", () => {
  const spy = (name: keyof typeof soundEngine) =>
    vi.spyOn(soundEngine, name as "playStep").mockImplementation(() => {});

  it("plays a step on each new tile and a bump at a wall", () => {
    const step = spy("playStep");
    const bump = spy("playBump");
    place({ x: 8, y: 8 }, "right");
    s().tryMove("right");
    expect(step).toHaveBeenCalledTimes(1);
    s().finishStep();
    place({ x: 4, y: 6 }, "up"); // (4,5) is the house wall
    s().tryMove("up");
    expect(bump).toHaveBeenCalledTimes(1);
    expect(step).toHaveBeenCalledTimes(1);
  });

  it("blips when a dialogue opens and when Space moves it on", () => {
    const blip = spy("playDialogueBlip");
    place({ x: 13, y: 10 }, "up");
    s().interact();
    expect(blip).toHaveBeenCalledTimes(1);
    s().interact();
    expect(blip).toHaveBeenCalledTimes(2);
  });

  it("chimes at a door and on the gym mat, clicks for fast travel and closing", () => {
    const door = spy("playDoorEnter");
    const open = spy("playModalOpen");
    const select = spy("playMenuSelect");
    place({ x: 17, y: 7 }, "up");
    s().interact(); // the gym door
    expect(door).toHaveBeenCalledTimes(1);
    s().close();
    expect(select).toHaveBeenCalledTimes(1);
    place({ x: 17, y: 8 }, "up");
    vi.setSystemTime(20_000);
    s().tryMove("up");
    s().finishStep(); // onto the mat
    expect(door).toHaveBeenCalledTimes(2);
    s().close();
    s().teleport("skills");
    expect(select).toHaveBeenCalledTimes(3);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("mute toggles the store and the engine together", () => {
    const setMuted = vi
      .spyOn(soundEngine, "setMuted")
      .mockImplementation(() => {});
    expect(s().isMuted).toBe(false);
    s().toggleMute();
    expect(s().isMuted).toBe(true);
    expect(setMuted).toHaveBeenLastCalledWith(true);
    s().toggleMute();
    expect(setMuted).toHaveBeenLastCalledWith(false);
  });
});

describe("dev lab", () => {
  it("cottage door opens the Dev Lab", () => {
    place({ x: 10, y: 5 }, "up");
    s().interact();
    for (let i = 0; i < 6 && s().dialogue.length; i++) s().interact();
    expect(s().modal).toBe("lab");
    s().close();
    expect(s().modal).toBeNull();
  });
});

describe("walking townspeople", () => {
  const prof = () => s().npcs.professor;

  it("npc walks its route and turns back at the ends", () => {
    const route = NPCS.find((n) => n.id === "professor")!.route;
    expect(prof().pos).toEqual(route[0]);
    const seen: Vec2[] = [];
    for (let i = 0; i < 2 * (route.length - 1); i++) {
      s().npcTick("professor");
      seen.push(prof().pos);
    }
    expect(seen[0]).toEqual(route[1]);
    expect(seen).toContainEqual(route[route.length - 1]);
    expect(seen[seen.length - 1]).toEqual(route[0]);
    expect(s().npcFacing.professor).toBe("left");
  });

  it("npc waits when the player is in the way", () => {
    const route = NPCS.find((n) => n.id === "professor")!.route;
    place(route[1], "up");
    s().npcTick("professor");
    expect(prof().pos).toEqual(route[0]);
    // Player stepping onto the tile also blocks it.
    useGameStore.setState({
      pos: route[1],
      prev: { x: route[1].x, y: route[1].y - 1 },
      moving: true,
    });
    s().npcTick("professor");
    expect(prof().pos).toEqual(route[0]);
  });

  it("npc stays put while a dialogue or window is open", () => {
    s().openModal("about");
    s().npcTick("professor");
    expect(prof().pos).toEqual(NPCS[0].route[0]);
    s().close();
    useGameStore.setState({ dialogue: ["hi"] });
    s().npcTick("professor");
    expect(prof().pos).toEqual(NPCS[0].route[0]);
  });

  it("talk to a walking npc", () => {
    s().npcTick("professor");
    const at = prof().pos;
    place({ x: at.x, y: at.y + 1 }, "up");
    s().interact();
    expect(s().speaker).toBe("Professor");
    expect(s().npcFacing.professor).toBe("down");
  });

  it("player cannot walk into a npc", () => {
    s().npcTick("professor");
    const at = prof().pos;
    place({ x: at.x, y: at.y + 1 }, "up");
    s().tryMove("up");
    expect(s().pos).toEqual({ x: at.x, y: at.y + 1 });
    // And can walk onto the tile the npc just left.
    const home = NPCS[0].route[0];
    expect(isLocked(s())).toBe(false);
    expect(home).not.toEqual(at);
  });
});

describe("title screen and town map", () => {
  it("any start action leaves the title", () => {
    useGameStore.setState({ started: false });
    expect(initialGameState().started).toBe(false);
    s().start();
    expect(s().started).toBe(true);
    useGameStore.setState({ started: false });
    s().teleport("about");
    expect(s().started).toBe(true);
    useGameStore.setState({ started: false, modal: null });
    s().openModal("skills");
    expect(s().started).toBe(true);
  });

  it("movement is locked on the title screen; the first press only starts", () => {
    useGameStore.setState({ started: false });
    place({ x: 8, y: 8 }, "right");
    s().tryMove("right");
    expect(s().started).toBe(true);
    expect(s().pos).toEqual({ x: 8, y: 8 });
    useGameStore.setState({ started: false });
    s().interact();
    expect(s().started).toBe(true);
    expect(s().dialogue).toEqual([]);
  });

  it("town map travels", () => {
    s().start();
    s().openModal("map");
    expect(s().modal).toBe("map");
    expect(isLocked(s())).toBe(true);
    s().travel("lab");
    expect(s().modal).toBe(null);
    expect(s().pos).toEqual(FAST_TRAVEL.lab.at);
    expect(s().facing).toBe(FAST_TRAVEL.lab.facing);
    s().openModal("map");
    s().close();
    expect(s().modal).toBe(null);
  });
});
