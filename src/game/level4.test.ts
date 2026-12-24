import { describe, expect, it } from "vitest";
import {
  createGame,
  FIXED_STEP,
  LEVEL_4,
  LEVELS,
  step,
  type GameState,
  type Input,
} from "./engine";

const idle: Input = { left: false, right: false, jump: false };
const right: Input = { ...idle, right: true };

function hold(g: GameState, input: Input, until: (g: GameState) => boolean, seconds = 20) {
  for (let i = 0; i < seconds / FIXED_STEP; i++) {
    step(g, input, FIXED_STEP);
    if (until(g)) return;
  }
  throw new Error(
    `condition not reached; bunny at ${g.bunny.x.toFixed(1)},${g.bunny.y.toFixed(1)}`,
  );
}

function quietLevel4(): GameState {
  const g = createGame(LEVEL_4);
  for (const enemy of g.enemies) enemy.alive = false;
  return g;
}

const near = (g: GameState) => g.movers[0]!;
const far = (g: GameState) => g.movers[1]!;

/** Walk to the bank, wait for the first floe to dock, and step aboard. */
function board(g: GameState) {
  hold(g, right, (s) => s.bunny.x >= 496);
  hold(g, idle, (s) => near(s).x <= 521 && near(s).vx > 0);
  hold(g, right, (s) => s.bunny.x >= near(s).x + 30);
}

describe("Level 4: Snowdrop Hollow", () => {
  it("is the fourth level with three stars, five carrots, one key and five critters", () => {
    expect(LEVELS[3]).toBe(LEVEL_4);
    const g = createGame(LEVEL_4);
    expect(g.items.filter((item) => item.kind === "star")).toHaveLength(3);
    expect(g.items.filter((item) => item.kind === "carrot")).toHaveLength(5);
    expect(g.items.filter((item) => item.kind === "key")).toHaveLength(1);
    expect(g.enemies).toHaveLength(5);
  });

  it("the two floes keep meeting in the middle of the river", () => {
    const g = quietLevel4();
    for (let meeting = 0; meeting < 4; meeting++) {
      hold(g, idle, (s) => far(s).x <= near(s).x + near(s).w);
      hold(g, idle, (s) => far(s).x > near(s).x + near(s).w + 100);
    }
  });

  it("one floe alone does not reach the far bank", () => {
    const g = quietLevel4();
    board(g);
    hold(g, idle, (s) => near(s).vx < 0);
    expect(g.bunny.x + g.bunny.w).toBeLessThan(LEVEL_4.water[0]!.x + LEVEL_4.water[0]!.w - 200);
  });

  it("can be completed: swap floes, bounce to the key, cross the bridge", () => {
    const g = quietLevel4();
    board(g);
    hold(g, idle, (s) => far(s).x <= near(s).x + near(s).w + 30);
    hold(g, right, (s) => s.bunny.grounded && s.bunny.x >= far(s).x + 40);
    hold(g, idle, (s) => far(s).x + far(s).w >= 999);
    hold(g, right, (s) => s.checkpoint);
    // Bouncy cap up to the first ledge, then a hop to the key ledge.
    hold(g, right, (s) => s.bunny.grounded && s.bunny.y === 176 - 26);
    hold(g, right, (s) => s.bunny.x >= 1236);
    hold(g, { ...right, jump: true }, (s) => s.bunny.grounded && s.bunny.y === 140 - 26);
    hold(g, right, (s) => s.key);
    hold(g, right, (s) => s.bridge);
    expect(g.checkpoint).toBe(true);
    // Over the bridge and along the ground, then hop the last gap.
    hold(g, right, (s) => s.bunny.x + s.bunny.w >= 2147);
    hold(g, { ...right, jump: true }, (s) => s.bunny.grounded && s.bunny.x > 2220);
    hold(g, right, (s) => s.won);
    expect(g.stars).toBeGreaterThanOrEqual(1);
  });
});
