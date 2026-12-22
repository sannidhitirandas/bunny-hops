import { describe, expect, it } from "vitest";
import {
  createGame,
  FIXED_STEP,
  LEVEL_3,
  LEVELS,
  step,
  type GameState,
  type Input,
} from "./engine";

const idle: Input = { left: false, right: false, jump: false };
const right: Input = { ...idle, right: true };
const left: Input = { ...idle, left: true };

function hold(g: GameState, input: Input, until: (g: GameState) => boolean, seconds = 20) {
  for (let i = 0; i < seconds / FIXED_STEP; i++) {
    step(g, input, FIXED_STEP);
    if (until(g)) return;
  }
  throw new Error(
    `condition not reached; bunny at ${g.bunny.x.toFixed(1)},${g.bunny.y.toFixed(1)}`,
  );
}

function quietLevel3(): GameState {
  const g = createGame(LEVEL_3);
  for (const enemy of g.enemies) enemy.alive = false;
  return g;
}

const raftOf = (g: GameState) => g.movers[0]!;

/** Walk to the bank, wait for the raft to dock, and step aboard. */
function board(g: GameState) {
  hold(g, right, (s) => s.bunny.x >= 476);
  hold(g, idle, (s) => raftOf(s).x <= 501 && raftOf(s).vx > 0);
  hold(g, right, (s) => s.bunny.x >= raftOf(s).x + 30);
}

describe("Level 3: Sunrise Crossing", () => {
  it("is the third level with three stars, five carrots, one key and four critters", () => {
    expect(LEVELS[2]).toBe(LEVEL_3);
    const g = createGame(LEVEL_3);
    expect(g.items.filter((item) => item.kind === "star")).toHaveLength(3);
    expect(g.items.filter((item) => item.kind === "carrot")).toHaveLength(5);
    expect(g.items.filter((item) => item.kind === "key")).toHaveLength(1);
    expect(g.enemies).toHaveLength(4);
  });

  it("the raft drifts between both banks and turns around at each", () => {
    const g = quietLevel3();
    hold(g, idle, (s) => raftOf(s).x + raftOf(s).w === 800);
    expect(raftOf(g).vx).toBeLessThan(0);
    hold(g, idle, (s) => raftOf(s).x === 500);
    expect(raftOf(g).vx).toBeGreaterThan(0);
  });

  it("carries a bunny standing still on it across the river", () => {
    const g = quietLevel3();
    board(g);
    const offset = g.bunny.x - raftOf(g).x;
    hold(g, idle, (s) => raftOf(s).x > 650);
    expect(g.bunny.grounded).toBe(true);
    expect(g.bunny.y).toBe(274);
    expect(g.bunny.x - raftOf(g).x).toBeCloseTo(offset, 5);
  });

  it("walking into the river without the raft sends the bunny back", () => {
    const g = quietLevel3();
    hold(g, idle, (s) => raftOf(s).x > 700);
    g.bunny.x = 520;
    hold(g, idle, (s) => s.bunny.x === LEVEL_3.start.x && s.bunny.grounded, 3);
    expect(g.health).toBe(3);
  });

  it("can be completed: ride the raft, take the key from the ledges, cross the bridge", () => {
    const g = quietLevel3();
    board(g);
    // Hop from the raft to the low ledge, then back across to the key ledge.
    hold(g, idle, (s) => s.bunny.x >= 650);
    hold(g, { ...right, jump: true }, (s) => s.bunny.grounded && s.bunny.y === 256 - 26);
    hold(g, left, (s) => s.bunny.x <= 696);
    hold(g, { ...left, jump: true }, (s) => s.bunny.grounded && s.bunny.y === 212 - 26);
    hold(g, left, (s) => s.key);
    // Whether the drop lands on the raft or in the river, the key is kept.
    hold(g, left, (s) => s.bunny.grounded && s.bunny.y === 274);
    expect(g.key).toBe(true);
    if (g.bunny.x > 500) hold(g, left, (s) => s.bunny.x < 470);
    board(g);
    hold(g, idle, (s) => raftOf(s).x + raftOf(s).w >= 799);
    hold(g, right, (s) => s.checkpoint);
    hold(g, right, (s) => s.bridge);
    // Over the bridge, up and over the bouncy ledge, then hop the last gap.
    hold(g, right, (s) => s.bunny.grounded && s.bunny.x > 1780 && s.bunny.y === 274);
    hold(g, right, (s) => s.bunny.x + s.bunny.w >= 1897);
    hold(g, { ...right, jump: true }, (s) => s.bunny.grounded && s.bunny.x > 1970);
    hold(g, right, (s) => s.won);
    expect(g.stars).toBeGreaterThanOrEqual(1);
  });
});
