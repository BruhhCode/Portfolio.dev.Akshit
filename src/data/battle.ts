/**
 * The Project Gym battle: your partner against the Gym Leader's Gearbolt. Pure rules, so a turn is
 * state in, state out; `roll` in [0, 1) settles the one move that varies.
 */

export type MoveId = "rush" | "spark" | "loop" | "shield";

export type Move = {
  name: string;
  /** The skill group from the portfolio this move is named after. */
  group: string;
  /** One line under the move's name. */
  text: string;
};

export const MOVES: Record<MoveId, Move> = {
  rush: {
    name: "Full-stack Rush",
    group: "Full-stack",
    text: "Next.js, React and TypeScript in one quick hit. 8 damage.",
  },
  spark: {
    name: "AI Spark",
    group: "AI & LLMs",
    text: "An LLM call with a clever prompt. 5 to 11 damage.",
  },
  loop: {
    name: "Automation Loop",
    group: "Automation",
    text: "An n8n workflow that runs twice. 4 damage, two hits.",
  },
  shield: {
    name: "Data Shield",
    group: "Data",
    text: "Postgres with row-level security. Halves the next hit.",
  },
};

export const MOVE_ORDER: readonly MoveId[] = [
  "rush",
  "spark",
  "loop",
  "shield",
];

export const YOU_HP = 30;
export const FOE_HP = 34;
export const FOE_NAME = "Gearbolt";

export type BattleState = {
  you: number;
  foe: number;
  /** Your Data Shield is up: the next hit you take is halved. */
  shield: boolean;
  /** Gearbolt wound up: its next hit doubles. */
  windUp: boolean;
  /** How many times Gearbolt has acted; picks its move. */
  foeTurn: number;
  /** What happened, newest last. */
  log: string[];
  phase: "choose" | "won" | "lost";
};

export function newBattle(): BattleState {
  return {
    you: YOU_HP,
    foe: FOE_HP,
    shield: false,
    windUp: false,
    foeTurn: 0,
    log: ["The Gym Leader sends out Gearbolt!"],
    phase: "choose",
  };
}

const hp = (n: number) => Math.max(0, n);

export function playTurn(
  b: BattleState,
  move: MoveId,
  roll: number,
  partnerName: string,
): BattleState {
  if (b.phase !== "choose") return b;
  const m = MOVES[move];
  const log: string[] = [];
  let { foe, you, shield, windUp } = b;

  if (move === "shield") {
    shield = true;
    log.push(`${partnerName} used ${m.name}. The next hit will be halved.`);
  } else {
    const dmg =
      move === "rush"
        ? 8
        : move === "spark"
          ? 5 + Math.floor(Math.min(Math.max(roll, 0), 0.999999) * 7)
          : 8;
    foe = hp(foe - dmg);
    log.push(
      move === "loop"
        ? `${partnerName} used ${m.name}: two hits of 4!`
        : `${partnerName} used ${m.name} for ${dmg}!`,
    );
  }

  if (foe === 0) {
    log.push(`${FOE_NAME} is out of steam. You win the Project Badge!`);
    return { ...b, foe, you, shield, windUp, log, phase: "won" };
  }

  const turn = b.foeTurn % 3;
  if (turn === 1) {
    windUp = true;
    log.push(`${FOE_NAME} used Wind-Up. Its next hit will double!`);
  } else {
    let dmg = turn === 0 ? 6 : 7;
    const name = turn === 0 ? "Gear Grind" : "Bolt Bash";
    if (windUp) {
      dmg *= 2;
      windUp = false;
    }
    if (shield) {
      dmg = Math.floor(dmg / 2);
      shield = false;
    }
    you = hp(you - dmg);
    log.push(`${FOE_NAME} used ${name} for ${dmg}.`);
  }

  if (you === 0) log.push(`${partnerName} needs a rest.`);
  return {
    you,
    foe,
    shield,
    windUp,
    foeTurn: b.foeTurn + 1,
    log,
    phase: you === 0 ? "lost" : "choose",
  };
}
