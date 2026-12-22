import { describe, expect, it } from "vitest";
import {
  createGame,
  FIXED_STEP,
  LEVEL_1,
  LEVEL_2,
  LEVELS,
  step,
  type GameState,
  type Input,
} from "./engine";
import { BEST_SCORE_KEY, bestScoreKey } from "./persistence";

const idle: Input = { left: false, right: false, jump: false };
const right: Input = { ...idle, right: true };
const left: Input = { ...idle, left: true };

/** Holds an input until the condition is met; fails the test if it never is. */
function hold(g: GameState, input: Input, until: (g: GameState) => boolean, seconds = 12) {
  for (let i = 0; i < seconds / FIXED_STEP; i++) {
    step(g, input, FIXED_STEP);
    if (until(g)) return;
  }
  throw new Error(
    `condition not reached; bunny at ${g.bunny.x.toFixed(1)},${g.bunny.y.toFixed(1)}`,
  );
}

function peak(g: GameState): number {
  let top = g.bunny.y;
  for (let i = 0; i < 120; i++) {
    step(g, idle, FIXED_STEP);
    top = Math.min(top, g.bunny.y);
  }
  return top;
}

function quietLevel2(): GameState {
  const g = createGame(LEVEL_2);
  for (const enemy of g.enemies) enemy.alive = false;
  return g;
}

describe("Level 2: Moonflower Meadow", () => {
  it("comes after Whispering Woods and has the same treasure totals", () => {
    expect(LEVELS.slice(0, 2).map((level) => level.name)).toEqual([
      "Whispering Woods",
      "Moonflower Meadow",
    ]);
    const g = createGame(LEVEL_2);
    expect(g.items.filter((item) => item.kind === "star")).toHaveLength(3);
    expect(g.items.filter((item) => item.kind === "carrot")).toHaveLength(5);
    expect(g.items.filter((item) => item.kind === "key")).toHaveLength(1);
    expect(g.enemies).toHaveLength(3);
    expect(createGame(LEVEL_1).enemies).toHaveLength(2);
  });

  it("a bouncy cap launches the bunny much higher than a normal hop", () => {
    const hop = createGame(LEVEL_2);
    step(hop, { ...idle, jump: true }, FIXED_STEP);
    const hopHeight = LEVEL_2.start.y - peak(hop);

    const bounce = quietLevel2();
    const spring = LEVEL_2.springs[0]!;
    bounce.bunny.x = spring.x;
    const sounds = step(bounce, idle, FIXED_STEP);
    expect(sounds).toContain("spring");
    const bounceHeight = LEVEL_2.start.y - peak(bounce);
    expect(bounceHeight).toBeGreaterThan(hopHeight * 2);
  });

  it("falling into the pit sends the bunny back to the start with treasures kept", () => {
    const g = quietLevel2();
    g.carrots = 2;
    const pit = LEVEL_2.water[0]!;
    g.bunny.x = pit.x + 20;
    hold(g, idle, (s) => s.bunny.x === LEVEL_2.start.x && s.bunny.grounded);
    expect(g.carrots).toBe(2);
    expect(g.health).toBe(3);
  });

  it("the pit can be cleared with a running hop", () => {
    const g = quietLevel2();
    const pit = LEVEL_2.water[0]!;
    g.bunny.x = pit.x - 60;
    hold(g, right, (s) => s.bunny.x + s.bunny.w >= pit.x - 2);
    hold(g, { ...right, jump: true }, (s) => s.bunny.grounded && s.bunny.x > pit.x + pit.w);
    expect(g.bunny.y).toBe(274);
  });

  it("the gate stays shut without the key and the bridge", () => {
    const g = quietLevel2();
    g.bunny.x = LEVEL_2.exit.x;
    step(g, idle, FIXED_STEP);
    expect(g.won).toBe(false);
    expect(g.message).toBe(LEVEL_2.keyHint);
  });

  it("can be completed: bounce up, take the key, wake the bridge, reach the gate", () => {
    const g = quietLevel2();
    // First cap up to the high ledge, then across the ledge over the pit.
    hold(g, right, (s) => s.bunny.grounded && s.bunny.y === 170 - 26);
    hold(g, right, (s) => s.bunny.grounded && s.bunny.y === 200 - 26);
    hold(g, right, (s) => s.bunny.grounded && s.bunny.y === 274 && s.bunny.x > 690);
    hold(g, right, (s) => s.checkpoint);
    // Second cap up to the ledge beside the bridge, then a hop to the key ledge.
    hold(g, right, (s) => s.bunny.grounded && s.bunny.y === 176 - 26);
    hold(g, right, (s) => s.bunny.x >= 1136);
    hold(g, { ...right, jump: true }, (s) => s.bunny.grounded && s.bunny.y === 140 - 26);
    hold(g, right, (s) => s.key);
    expect(g.bridge).toBe(false);
    // Back down to the switch, then over the woken bridge to the gate.
    hold(g, left, (s) => s.bunny.grounded && s.bunny.y === 176 - 26);
    hold(g, right, (s) => !s.bunny.grounded);
    hold(g, idle, (s) => s.bridge);
    hold(g, right, (s) => s.won, 20);
    expect(g.bunny.x).toBeGreaterThanOrEqual(LEVEL_2.exit.x - g.bunny.w);
  });

  it("keeps a separate best score for each level", () => {
    expect(bestScoreKey(1)).toBe(BEST_SCORE_KEY);
    expect(bestScoreKey(2)).not.toBe(BEST_SCORE_KEY);
  });
});
