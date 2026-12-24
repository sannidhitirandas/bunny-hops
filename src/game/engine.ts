export const VIEW_W = 640;
export const VIEW_H = 360;
export const WORLD_W = 1500;
export const FIXED_STEP = 1 / 60;

export type Rect = { x: number; y: number; w: number; h: number };
export type Item = { x: number; y: number; kind: "star" | "carrot" | "key"; collected: boolean };
export type Enemy = {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  alive: boolean;
};
/** A platform that drifts side to side and carries the bunny standing on it. */
export type Mover = Rect & { vx: number; minX: number; maxX: number };
export type Input = { left: boolean; right: boolean; jump: boolean };
export type BunnyAnimation = "idle" | "walk" | "jump" | "fall" | "land";

export type Level = {
  id: number;
  name: string;
  theme: "day" | "night" | "dawn" | "snow";
  worldW: number;
  start: { x: number; y: number };
  checkpoint: { x: number; y: number; triggerX: number };
  platforms: Rect[];
  bridge: Rect;
  switch: Rect;
  exit: Rect;
  /** Bouncy caps that launch the bunny higher than a normal hop. */
  springs: Rect[];
  movers: Mover[];
  /** Pools drawn in the gaps; falling into a gap sends the bunny back. */
  water: Rect[];
  signs: { x: number; label: string }[];
  items: Omit<Item, "collected">[];
  enemies: Omit<Enemy, "alive">[];
  intro: string;
  keyHint: string;
};

export const JUMP_SPEED = 310;
export const SPRING_SPEED = 480;

export type GameState = {
  level: Level;
  movers: Mover[];
  bunny: Rect & {
    vx: number;
    vy: number;
    grounded: boolean;
    facing: number;
    animation: BunnyAnimation;
    animationTime: number;
    landingTime: number;
  };
  items: Item[];
  enemies: Enemy[];
  health: number;
  invulnerable: number;
  bridge: boolean;
  checkpoint: boolean;
  won: boolean;
  camera: number;
  time: number;
  jumpHeld: boolean;
  jumpBuffer: number;
  coyoteTime: number;
  stars: number;
  carrots: number;
  key: boolean;
  message: string;
  messageUntil: number;
  particles: { x: number; y: number; life: number; kind: string }[];
};

export const START = { x: 66, y: 274 };
export const CHECKPOINT = { x: 676, y: 274, triggerX: 640 };
export const PLATFORMS: Rect[] = [
  { x: 0, y: 300, w: 810, h: 60 },
  { x: 1010, y: 300, w: 490, h: 60 },
  { x: 240, y: 254, w: 110, h: 16 },
  { x: 355, y: 210, w: 115, h: 16 },
  { x: 480, y: 168, w: 120, h: 16 },
  { x: 1100, y: 252, w: 100, h: 16 },
  { x: 1230, y: 210, w: 110, h: 16 },
];
// The bridge meets both ground platforms at y=300, avoiding a blocking side seam.
export const BRIDGE: Rect = { x: 810, y: 300, w: 200, h: 12 };
export const SWITCH: Rect = { x: 726, y: 294, w: 32, h: 6 };
export const EXIT: Rect = { x: 1390, y: 248, w: 34, h: 52 };

export const LEVEL_1: Level = {
  id: 1,
  name: "Whispering Woods",
  theme: "day",
  worldW: WORLD_W,
  start: START,
  checkpoint: CHECKPOINT,
  platforms: PLATFORMS,
  bridge: BRIDGE,
  switch: SWITCH,
  exit: EXIT,
  springs: [],
  movers: [],
  water: [{ x: 810, y: 326, w: 200, h: 34 }],
  signs: [
    { x: 190, label: "UP ↑" },
    { x: 705, label: "STEP ON" },
    { x: 1355, label: "HOME →" },
  ],
  items: [
    { x: 302, y: 230, kind: "star" },
    { x: 580, y: 145, kind: "star" },
    { x: 1270, y: 187, kind: "star" },
    { x: 160, y: 280, kind: "carrot" },
    { x: 410, y: 189, kind: "carrot" },
    { x: 660, y: 280, kind: "carrot" },
    { x: 1060, y: 280, kind: "carrot" },
    { x: 1160, y: 230, kind: "carrot" },
    { x: 525, y: 145, kind: "key" },
  ],
  enemies: [
    { x: 390, y: 282, w: 22, h: 18, vx: 38, minX: 365, maxX: 455 },
    { x: 1120, y: 282, w: 22, h: 18, vx: -42, minX: 1080, maxX: 1205 },
  ],
  intro: "A little hop is all it takes. Follow the forest path!",
  keyHint: "This door needs the woodland key. Look up in the treetops!",
};

// Level 2: a longer night meadow with a pit to hop, bouncy caps, and three critters.
export const LEVEL_2: Level = {
  id: 2,
  name: "Moonflower Meadow",
  theme: "night",
  worldW: 2000,
  start: { x: 50, y: 274 },
  checkpoint: { x: 936, y: 274, triggerX: 910 },
  platforms: [
    { x: 0, y: 300, w: 620, h: 60 },
    { x: 690, y: 300, w: 490, h: 60 },
    { x: 1400, y: 300, w: 600, h: 60 },
    { x: 150, y: 254, w: 90, h: 16 },
    { x: 270, y: 210, w: 90, h: 16 },
    { x: 480, y: 170, w: 110, h: 16 },
    { x: 610, y: 200, w: 90, h: 16 },
    { x: 1060, y: 176, w: 100, h: 16 },
    { x: 1195, y: 140, w: 90, h: 16 },
    { x: 1500, y: 252, w: 100, h: 16 },
    { x: 1630, y: 208, w: 100, h: 16 },
  ],
  bridge: { x: 1180, y: 300, w: 220, h: 12 },
  switch: { x: 1140, y: 294, w: 32, h: 6 },
  exit: { x: 1880, y: 248, w: 34, h: 52 },
  springs: [
    { x: 410, y: 292, w: 24, h: 8 },
    { x: 1000, y: 292, w: 24, h: 8 },
  ],
  movers: [],
  water: [
    { x: 620, y: 326, w: 70, h: 34 },
    { x: 1180, y: 326, w: 220, h: 34 },
  ],
  signs: [
    { x: 375, label: "BOING ↑" },
    { x: 1090, label: "STEP ON" },
    { x: 1840, label: "HOME →" },
  ],
  items: [
    { x: 315, y: 187, kind: "star" },
    { x: 1110, y: 153, kind: "star" },
    { x: 1680, y: 185, kind: "star" },
    { x: 195, y: 232, kind: "carrot" },
    { x: 535, y: 148, kind: "carrot" },
    { x: 655, y: 178, kind: "carrot" },
    { x: 800, y: 280, kind: "carrot" },
    { x: 1550, y: 230, kind: "carrot" },
    { x: 1240, y: 118, kind: "key" },
  ],
  enemies: [
    { x: 300, y: 282, w: 22, h: 18, vx: 40, minX: 270, maxX: 395 },
    { x: 760, y: 282, w: 22, h: 18, vx: -46, minX: 730, maxX: 880 },
    { x: 1500, y: 282, w: 22, h: 18, vx: 50, minX: 1450, maxX: 1640 },
  ],
  intro: "The meadow glows at night. Bouncy caps send you sky-high!",
  keyHint: "This door needs the moon key. Bounce up high above the bridge!",
};

// Level 3: a dawn river crossed on a drifting raft, with the key on ledges above the water.
export const LEVEL_3: Level = {
  id: 3,
  name: "Sunrise Crossing",
  theme: "dawn",
  worldW: 2300,
  start: { x: 50, y: 274 },
  checkpoint: { x: 826, y: 274, triggerX: 805 },
  platforms: [
    { x: 0, y: 300, w: 500, h: 60 },
    { x: 800, y: 300, w: 450, h: 60 },
    { x: 1500, y: 300, w: 400, h: 60 },
    { x: 1970, y: 300, w: 330, h: 60 },
    { x: 180, y: 254, w: 90, h: 16 },
    { x: 300, y: 210, w: 90, h: 16 },
    { x: 690, y: 256, w: 60, h: 16 },
    { x: 580, y: 212, w: 80, h: 16 },
    { x: 1660, y: 176, w: 100, h: 16 },
  ],
  bridge: { x: 1250, y: 300, w: 250, h: 12 },
  switch: { x: 1205, y: 294, w: 32, h: 6 },
  exit: { x: 2180, y: 248, w: 34, h: 52 },
  springs: [{ x: 1600, y: 292, w: 24, h: 8 }],
  // The raft sits flush with both banks at y=300 so the bunny can simply walk aboard.
  movers: [{ x: 500, y: 300, w: 80, h: 12, vx: 55, minX: 500, maxX: 800 }],
  water: [
    { x: 500, y: 326, w: 300, h: 34 },
    { x: 1250, y: 326, w: 250, h: 34 },
    { x: 1900, y: 326, w: 70, h: 34 },
  ],
  signs: [
    { x: 455, label: "RIDE →" },
    { x: 1175, label: "STEP ON" },
    { x: 2140, label: "HOME →" },
  ],
  items: [
    { x: 345, y: 187, kind: "star" },
    { x: 535, y: 256, kind: "star" },
    { x: 1710, y: 153, kind: "star" },
    { x: 120, y: 280, kind: "carrot" },
    { x: 225, y: 232, kind: "carrot" },
    { x: 720, y: 234, kind: "carrot" },
    { x: 950, y: 280, kind: "carrot" },
    { x: 2040, y: 280, kind: "carrot" },
    { x: 620, y: 190, kind: "key" },
  ],
  enemies: [
    { x: 340, y: 282, w: 22, h: 18, vx: 44, minX: 330, maxX: 470 },
    { x: 900, y: 282, w: 22, h: 18, vx: -48, minX: 860, maxX: 1010 },
    { x: 1790, y: 282, w: 22, h: 18, vx: 52, minX: 1780, maxX: 1890 },
    { x: 2000, y: 282, w: 22, h: 18, vx: -56, minX: 1990, maxX: 2150 },
  ],
  intro: "A sleepy raft drifts across the river. Wait for it, then hop aboard!",
  keyHint: "This door needs the sun key. Look on the ledges above the river!",
};

// Level 4: a snowy hollow where two ice floes drift toward each other and the bunny swaps mid-river.
export const LEVEL_4: Level = {
  id: 4,
  name: "Snowdrop Hollow",
  theme: "snow",
  worldW: 2600,
  start: { x: 50, y: 274 },
  checkpoint: { x: 1026, y: 274, triggerX: 1005 },
  platforms: [
    { x: 0, y: 300, w: 520, h: 60 },
    { x: 1000, y: 300, w: 500, h: 60 },
    { x: 1740, y: 300, w: 410, h: 60 },
    { x: 2220, y: 300, w: 380, h: 60 },
    { x: 160, y: 254, w: 90, h: 16 },
    { x: 280, y: 210, w: 90, h: 16 },
    { x: 1160, y: 176, w: 100, h: 16 },
    { x: 1295, y: 140, w: 90, h: 16 },
    { x: 1840, y: 252, w: 100, h: 16 },
    { x: 1970, y: 208, w: 100, h: 16 },
  ],
  bridge: { x: 1500, y: 300, w: 240, h: 12 },
  switch: { x: 1455, y: 294, w: 32, h: 6 },
  exit: { x: 2480, y: 248, w: 34, h: 52 },
  springs: [{ x: 1100, y: 292, w: 24, h: 8 }],
  // The floes mirror each other: they touch in the middle of the river, then drift back to their banks.
  movers: [
    { x: 520, y: 300, w: 80, h: 12, vx: 50, minX: 520, maxX: 770 },
    { x: 920, y: 300, w: 80, h: 12, vx: -50, minX: 750, maxX: 1000 },
  ],
  water: [
    { x: 520, y: 326, w: 480, h: 34 },
    { x: 1500, y: 326, w: 240, h: 34 },
    { x: 2150, y: 326, w: 70, h: 34 },
  ],
  signs: [
    { x: 475, label: "SWAP →" },
    { x: 1065, label: "BOING ↑" },
    { x: 1425, label: "STEP ON" },
    { x: 2440, label: "HOME →" },
  ],
  items: [
    { x: 325, y: 187, kind: "star" },
    { x: 760, y: 256, kind: "star" },
    { x: 1210, y: 153, kind: "star" },
    { x: 110, y: 280, kind: "carrot" },
    { x: 205, y: 232, kind: "carrot" },
    { x: 640, y: 262, kind: "carrot" },
    { x: 880, y: 262, kind: "carrot" },
    { x: 2020, y: 185, kind: "carrot" },
    { x: 1340, y: 118, kind: "key" },
  ],
  enemies: [
    { x: 350, y: 282, w: 22, h: 18, vx: 46, minX: 330, maxX: 500 },
    { x: 1250, y: 282, w: 22, h: 18, vx: -50, minX: 1140, maxX: 1440 },
    { x: 1800, y: 282, w: 22, h: 18, vx: 54, minX: 1760, maxX: 1930 },
    { x: 2050, y: 282, w: 22, h: 18, vx: -50, minX: 1960, maxX: 2140 },
    { x: 2300, y: 282, w: 22, h: 18, vx: -58, minX: 2240, maxX: 2440 },
  ],
  intro: "Two ice floes drift toward each other. Swap when they meet in the middle!",
  keyHint: "This door needs the snow key. Bounce up to the frosty ledges!",
};

export const LEVELS: readonly Level[] = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4];

export function levelAt(index: number): Level {
  return LEVELS[index] ?? LEVEL_1;
}

export function createGame(level: Level = LEVEL_1): GameState {
  return {
    level,
    movers: level.movers.map((mover) => ({ ...mover })),
    bunny: {
      x: level.start.x,
      y: level.start.y,
      w: 20,
      h: 26,
      vx: 0,
      vy: 0,
      grounded: true,
      facing: 1,
      animation: "idle",
      animationTime: 0,
      landingTime: 0,
    },
    items: level.items.map((item) => ({ ...item, collected: false })),
    enemies: level.enemies.map((enemy) => ({ ...enemy, alive: true })),
    health: 3,
    invulnerable: 0,
    bridge: false,
    checkpoint: false,
    won: false,
    camera: 0,
    time: 0,
    jumpHeld: false,
    jumpBuffer: 0,
    coyoteTime: 0.1,
    stars: 0,
    carrots: 0,
    key: false,
    message: level.intro,
    messageUntil: 5,
    particles: [],
  };
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updateAnimation(g: GameState, dt: number) {
  const b = g.bunny;
  let next: BunnyAnimation;
  if (b.grounded) {
    if (b.landingTime > 0) next = "land";
    else if (Math.abs(b.vx) > 1) next = "walk";
    else next = "idle";
  } else {
    next = b.vy < 0 ? "jump" : "fall";
  }
  b.animationTime = b.animation === next ? b.animationTime + dt : 0;
  b.animation = next;
}

function respawn(g: GameState) {
  const b = g.bunny;
  const point = g.checkpoint ? g.level.checkpoint : g.level.start;
  b.x = point.x;
  b.y = point.y;
  b.vx = 0;
  b.vy = 0;
  b.grounded = true;
  b.landingTime = 0.14;
  b.animation = "land";
  g.health = 3;
  g.invulnerable = 1.1;
  b.animationTime = 0;
  g.jumpBuffer = 0;
  g.coyoteTime = 0.1;
  g.message = g.checkpoint
    ? "Back at the little waypoint. Your treasures are safe!"
    : "Oops, a little tumble! Your treasures are safe.";
  g.messageUntil = g.time + 4;
}

export function step(g: GameState, input: Input, dt: number): string[] {
  if (g.won) return [];
  dt = Math.max(0, Math.min(dt, 1 / 30));
  g.time += dt;
  g.invulnerable = Math.max(0, g.invulnerable - dt);
  for (const enemy of g.enemies) {
    if (!enemy.alive) continue;
    enemy.x += enemy.vx * dt;
    if (enemy.x <= enemy.minX) {
      enemy.x = enemy.minX;
      enemy.vx = Math.abs(enemy.vx);
    } else if (enemy.x + enemy.w >= enemy.maxX) {
      enemy.x = enemy.maxX - enemy.w;
      enemy.vx = -Math.abs(enemy.vx);
    }
  }
  const sounds: string[] = [];
  const b = g.bunny;
  const L = g.level;
  const tell = (message: string) => {
    g.message = message;
    g.messageUntil = g.time + 4;
  };

  for (const mover of g.movers) {
    const before = mover.x;
    mover.x += mover.vx * dt;
    if (mover.x <= mover.minX) {
      mover.x = mover.minX;
      mover.vx = Math.abs(mover.vx);
    } else if (mover.x + mover.w >= mover.maxX) {
      mover.x = mover.maxX - mover.w;
      mover.vx = -Math.abs(mover.vx);
    }
    const riding =
      b.grounded &&
      Math.abs(b.y + b.h - mover.y) < 0.01 &&
      b.x + b.w > before &&
      b.x < before + mover.w;
    if (riding) b.x += mover.x - before;
  }

  b.landingTime = Math.max(0, b.landingTime - dt);
  if (b.grounded) g.coyoteTime = 0.1;
  else g.coyoteTime = Math.max(0, g.coyoteTime - dt);
  if (input.jump && !g.jumpHeld) g.jumpBuffer = 0.12;
  else g.jumpBuffer = Math.max(0, g.jumpBuffer - dt);
  g.jumpHeld = input.jump;

  const direction = Number(input.right) - Number(input.left);
  b.vx = direction * 135;
  if (direction) b.facing = Math.sign(direction);
  if (g.jumpBuffer > 0 && g.coyoteTime > 0) {
    b.vy = -JUMP_SPEED;
    b.grounded = false;
    b.landingTime = 0;
    g.jumpBuffer = 0;
    g.coyoteTime = 0;
    sounds.push("jump");
  }

  const solids = [...L.platforms, ...g.movers, ...(g.bridge ? [L.bridge] : [])];
  const oldX = b.x;
  b.x = Math.max(0, Math.min(L.worldW - b.w, b.x + b.vx * dt));
  for (const p of solids) {
    if (!overlaps(b, p)) continue;
    if (b.vx > 0 && oldX + b.w <= p.x + 1) {
      b.x = p.x - b.w;
      b.vx = 0;
    } else if (b.vx < 0 && oldX >= p.x + p.w - 1) {
      b.x = p.x + p.w;
      b.vx = 0;
    }
  }

  const wasGrounded = b.grounded;
  const oldY = b.y;
  const oldBottom = oldY + b.h;
  b.vy += 850 * dt;
  const impactSpeed = b.vy;
  b.y += b.vy * dt;
  // Keep the swept foot position before ground resolution can cancel a fast fall.
  const fallingBottom = b.y + b.h;
  b.grounded = false;
  for (const p of solids) {
    if (!overlaps(b, p)) continue;
    if (b.vy >= 0 && oldBottom <= p.y + 1) {
      b.y = p.y - b.h;
      b.vy = 0;
      b.grounded = true;
      if (!wasGrounded && impactSpeed > 70) b.landingTime = 0.11;
    } else if (b.vy < 0 && oldY >= p.y + p.h - 1) {
      b.y = p.y + p.h;
      b.vy = 0;
    }
  }

  for (const spring of L.springs) {
    const touching =
      impactSpeed >= 0 &&
      oldBottom <= spring.y + spring.h + 1 &&
      fallingBottom >= spring.y &&
      b.x < spring.x + spring.w &&
      b.x + b.w > spring.x;
    if (!touching) continue;
    b.y = spring.y - b.h;
    b.vy = -SPRING_SPEED;
    b.grounded = false;
    b.landingTime = 0;
    g.coyoteTime = 0;
    g.jumpBuffer = 0;
    sounds.push("spring");
    break;
  }

  if (b.y > 390) {
    respawn(g);
    sounds.push("fall");
  }

  for (const enemy of g.enemies) {
    if (!enemy.alive) continue;
    const stomp =
      impactSpeed > 0 &&
      oldBottom <= enemy.y + 1 &&
      fallingBottom >= enemy.y &&
      b.x < enemy.x + enemy.w &&
      b.x + b.w > enemy.x;
    if (!stomp && !overlaps(b, enemy)) continue;
    if (stomp) {
      enemy.alive = false;
      b.y = enemy.y - b.h;
      b.vy = -190;
      b.grounded = false;
      b.landingTime = 0;
      g.coyoteTime = 0;
      g.jumpBuffer = 0;
      sounds.push("stomp");
      for (let n = 0; n < 7; n++) {
        g.particles.push({
          x: enemy.x + enemy.w / 2 + (n - 3) * 4,
          y: enemy.y - (n % 3) * 3,
          life: 0.4 + n * 0.03,
          kind: "stomp",
        });
      }
      tell("Boing! A perfect little hop!");
    } else if (g.invulnerable <= 0) {
      g.health = Math.max(0, g.health - 1);
      g.invulnerable = 1.15;
      b.vx = b.x + b.w / 2 < enemy.x + enemy.w / 2 ? -125 : 125;
      b.vy = -145;
      b.grounded = false;
      b.landingTime = 0;
      g.coyoteTime = 0;
      g.jumpBuffer = 0;
      sounds.push("hurt");
      for (let n = 0; n < 5; n++) {
        g.particles.push({
          x: b.x + b.w / 2 + (n - 2) * 4,
          y: b.y + 10 - (n % 2) * 4,
          life: 0.3 + n * 0.04,
          kind: "hurt",
        });
      }
      tell(
        g.health > 0
          ? "Ouch! Watch out for the woodland critters."
          : "Let's try that again from your waypoint!",
      );
      if (g.health === 0) {
        respawn(g);
        sounds.push("fall");
      }
    }
  }

  if (!g.checkpoint && b.grounded && b.x >= L.checkpoint.triggerX) {
    g.checkpoint = true;
    tell("Waypoint found! A tumble will bring you back here.");
    sounds.push("checkpoint");
  }

  for (const item of g.items) {
    if (!item.collected && overlaps(b, { x: item.x - 8, y: item.y - 9, w: 16, h: 18 })) {
      item.collected = true;
      sounds.push(item.kind);
      if (item.kind === "star") g.stars++;
      if (item.kind === "carrot") g.carrots++;
      if (item.kind === "key") {
        g.key = true;
        tell("You found the key! Now find the pink switch.");
      }
      for (let n = 0; n < 7; n++) {
        g.particles.push({
          x: item.x + (n - 3) * 3,
          y: item.y,
          life: 0.7 + n * 0.04,
          kind: item.kind,
        });
      }
    }
  }

  if (!g.bridge && b.grounded && overlaps(b, { ...L.switch, y: L.switch.y - 4, h: 10 })) {
    g.bridge = true;
    sounds.push("switch");
    tell("The bridge is awake! Your way through is open.");
  }
  if (overlaps(b, L.exit)) {
    if (g.key && g.bridge) {
      g.won = true;
      sounds.push("win");
    } else {
      tell(g.key ? "Wake up the bridge with the pink switch first." : L.keyHint);
    }
  }

  g.camera = Math.max(0, Math.min(L.worldW - VIEW_W, b.x - VIEW_W * 0.35));
  for (const p of g.particles) {
    p.life -= dt;
    p.y -= 25 * dt;
  }
  g.particles = g.particles.filter((p) => p.life > 0);
  updateAnimation(g, dt);
  return sounds;
}
