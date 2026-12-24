import {
  VIEW_H,
  VIEW_W,
  type BunnyAnimation,
  type Enemy,
  type GameState,
  type Rect,
} from "./engine";

// Original artwork drawn on an integer pixel grid. No external images or antialiased shapes.
const DAY = {
  sky: "#dceee6",
  mist: "#eaf2dd",
  cloud: "#fff9e9",
  far: "#b8d5bb",
  leaf: "#8bb594",
  green: "#649978",
  shade: "#477b65",
  dark: "#365e53",
  grass: "#82ad72",
  light: "#b9ce88",
  dirt: "#c9ac85",
  soil: "#ad8d71",
  bark: "#a78e74",
  wood: "#bd9b7b",
  cream: "#fff8e9",
  pink: "#ed9eac",
  rose: "#ca758b",
  yellow: "#ffe194",
  orange: "#e8a776",
  lavender: "#b8a4c8",
  water: "#a2c9c5",
  white: "#fffcf1",
  outline: "#696755",
  // Gameplay objects use a deep ink outline and stronger colours so they read against the forest.
  ink: "#33342c",
  gold: "#ffc533",
  carrot: "#f2812f",
  carrotLight: "#ffb066",
  berry: "#e2607c",
  plum: "#9a78c2",
  sprout: "#3f9a56",
};

// Night meadow: the scenery turns deep blue while gameplay objects keep their bright colours.
const NIGHT: typeof DAY = {
  ...DAY,
  sky: "#2a3158",
  mist: "#39446f",
  cloud: "#5a6594",
  far: "#3a4675",
  leaf: "#3f5a7c",
  green: "#3d6a72",
  shade: "#2e5361",
  dark: "#1d2f40",
  grass: "#5c9a7e",
  light: "#a4d6a6",
  dirt: "#8b7b91",
  soil: "#6e6079",
  bark: "#6a5f7c",
  wood: "#917e9a",
  water: "#4d73a6",
};

// Dawn river: peach sky and autumn trees.
const DAWN: typeof DAY = {
  ...DAY,
  sky: "#ffe2cc",
  mist: "#ffeedd",
  cloud: "#fff8ef",
  far: "#f3c6b2",
  leaf: "#e3a58a",
  green: "#c98562",
  shade: "#a5674e",
  dark: "#5c3f37",
  grass: "#96b171",
  light: "#cfdb92",
  water: "#8fcbd3",
};

// Snowy hollow: cool pale sky, frosted trees and icy water.
const SNOW: typeof DAY = {
  ...DAY,
  sky: "#bcd3e6",
  mist: "#d9e6ef",
  cloud: "#ffffff",
  far: "#a3bcd2",
  leaf: "#88a8bf",
  green: "#5f8f96",
  shade: "#46707c",
  dark: "#2f4a5c",
  grass: "#e9f1f5",
  light: "#ffffff",
  dirt: "#a9b3c6",
  soil: "#8b93aa",
  bark: "#8d8798",
  wood: "#b3a6ad",
  water: "#7fb4d6",
};

const THEMES = { day: DAY, night: NIGHT, dawn: DAWN, snow: SNOW };

let C = DAY;

type Ctx = CanvasRenderingContext2D;

function block(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

type Px = readonly [x: number, y: number, w: number, h: number, color: string];

// Draws a pixel shape with a 1px ink border around its whole silhouette.
function outlined(c: Ctx, x: number, y: number, shape: readonly Px[]) {
  for (const [dx, dy, w, h] of shape) block(c, x + dx - 1, y + dy - 1, w + 2, h + 2, C.ink);
  for (const [dx, dy, w, h, color] of shape) block(c, x + dx, y + dy, w, h, color);
}

// Pale haze that pushes scenery back so foreground objects stand out.
function haze(c: Ctx, x: number, y: number, w: number, h: number, alpha: number) {
  c.globalAlpha = alpha;
  block(c, x, y, w, h, C.sky);
  c.globalAlpha = 1;
}

// Soft light behind a collectible; `pulse` is 0..1.
function glow(c: Ctx, x: number, y: number, pulse: number) {
  c.globalAlpha = 0.34 + pulse * 0.2;
  block(c, x - 13, y - 7, 26, 14, C.white);
  block(c, x - 7, y - 13, 14, 26, C.white);
  block(c, x - 10, y - 10, 20, 20, C.white);
  c.globalAlpha = 1;
}

function cloud(c: Ctx, x: number, y: number, s = 1) {
  block(c, x, y, 44 * s, 8 * s, C.cloud);
  block(c, x + 8 * s, y - 6 * s, 28 * s, 8 * s, C.cloud);
  block(c, x + 16 * s, y - 12 * s, 12 * s, 8 * s, C.cloud);
}

function tree(c: Ctx, x: number, y: number, s: number, color = C.green) {
  block(c, x - 5 * s, y - 72 * s, 10 * s, 72 * s, C.bark);
  block(c, x - 2 * s, y - 56 * s, 3 * s, 56 * s, C.wood);
  const tiers = [
    [-21, -112, 42, 15],
    [-32, -99, 64, 22],
    [-40, -80, 80, 24],
    [-33, -57, 66, 14],
  ];
  for (const [dx = 0, dy = 0, w = 0, h = 0] of tiers)
    block(c, x + dx * s, y + dy * s, w * s, h * s, color);
  if (color === C.green || color === C.leaf) {
    for (let i = 0; i < 13; i++) {
      const dx = ((i * 17) % 63) - 31;
      const dy = -93 + ((i * 13) % 39);
      block(c, x + dx * s, y + dy * s, 6 * s, 3 * s, C.leaf);
    }
    block(c, x - 29 * s, y - 57 * s, 58 * s, 5 * s, C.shade);
  }
}

function pine(c: Ctx, x: number, y: number, s: number, color: string) {
  block(c, x - 3 * s, y - 90 * s, 6 * s, 90 * s, C.bark);
  for (let i = 0; i < 5; i++)
    block(c, x - (8 + i * 6) * s, y - (100 - i * 17) * s, (16 + i * 12) * s, 20 * s, color);
}

function flower(c: Ctx, x: number, y: number, pink: boolean, sway = 0) {
  block(c, x, y - 7, 2, 7, C.green);
  block(c, x - 3, y - 4, 3, 2, C.leaf);
  const color = pink ? C.pink : C.cream;
  block(c, x - 3 + sway, y - 11, 7, 3, color);
  block(c, x - 1 + sway, y - 13, 3, 7, color);
  block(c, x + sway, y - 10, 2, 2, C.yellow);
}

function mushroom(c: Ctx, x: number, y: number, s = 1) {
  block(c, x - 2 * s, y - 7 * s, 4 * s, 7 * s, C.cream);
  block(c, x - 8 * s, y - 11 * s, 16 * s, 5 * s, C.rose);
  block(c, x - 5 * s, y - 15 * s, 10 * s, 5 * s, C.pink);
  block(c, x - 4 * s, y - 12 * s, 3 * s, 2 * s, C.cream);
  block(c, x + 3 * s, y - 10 * s, 2 * s, 2 * s, C.cream);
}

function bush(c: Ctx, x: number, y: number, s = 1) {
  block(c, x - 17 * s, y - 10 * s, 34 * s, 10 * s, C.shade);
  block(c, x - 12 * s, y - 17 * s, 24 * s, 11 * s, C.green);
  block(c, x - 5 * s, y - 22 * s, 12 * s, 8 * s, C.green);
  block(c, x - 11 * s, y - 14 * s, 6 * s, 3 * s, C.leaf);
}

export function bunny(
  c: Ctx,
  x: number,
  y: number,
  facing = 1,
  state: BunnyAnimation = "idle",
  frame = 0,
  scale = 1,
) {
  c.save();
  c.translate(Math.round(x + 10 * scale), Math.round(y));
  c.scale(facing * scale, scale);

  const walking = state === "walk";
  const landing = state === "land";
  const jumping = state === "jump";
  const falling = state === "fall";
  const bob = landing ? 2 : walking && frame % 2 === 1 ? 1 : !walking && frame % 4 === 3 ? 1 : 0;
  const bodyY = 8 + bob;
  const bodyH = landing ? 15 : 17;
  const earShift = jumping ? 2 : falling ? -1 : landing ? 3 : 0;

  // Ears keep the same anchor and width in every pose; only their pixel silhouette changes.
  block(c, -6, earShift + bob, 5, 13 - earShift, C.ink);
  block(c, 1, -2 + earShift + bob, 5, 14 - earShift, C.ink);
  block(c, -5, 1 + earShift + bob, 3, 12 - earShift, C.white);
  block(c, 2, -1 + earShift + bob, 3, 13 - earShift, C.white);
  block(c, -4, 3 + earShift + bob, 1, 7, C.pink);
  block(c, 3, 1 + earShift + bob, 1, 8, C.pink);

  block(c, -7, bodyY, 15, bodyH, C.ink);
  block(c, -9, bodyY + 5, 19, landing ? 8 : 10, C.ink);
  block(c, -6, bodyY + 1, 13, bodyH - 2, C.white);
  block(c, -8, bodyY + 6, 17, landing ? 6 : 8, C.white);
  block(c, 4, 14 + bob, 2, 3, C.dark);
  block(c, 7, 18 + bob, 2, 1, C.rose);
  block(c, 1, 19 + bob, 3, 2, C.pink);
  block(c, -10, 20 + bob, 4, 4, C.cream);

  if (jumping) {
    block(c, -5, 22, 6, 3, C.ink);
    block(c, 3, 21, 5, 3, C.ink);
  } else if (falling) {
    block(c, -6, 24, 5, 3, C.ink);
    block(c, 3, 24, 6, 3, C.ink);
  } else if (landing) {
    block(c, -8, 25, 7, 2, C.ink);
    block(c, 3, 25, 8, 2, C.ink);
  } else {
    const stepOffset = walking ? (frame % 4 === 1 ? 2 : frame % 4 === 3 ? -2 : 0) : 0;
    block(c, -5 + stepOffset, 24 + bob, 5, 2, C.ink);
    block(c, 3 - stepOffset, 24 + bob, 6, 2, C.ink);
  }
  c.restore();
}

const STAR: readonly Px[] = [
  [-2, -8, 4, 16, C.gold],
  [-8, -2, 16, 4, C.gold],
  [-5, -5, 10, 10, C.gold],
  [-2, -5, 2, 4, C.white],
];
const CARROT: readonly Px[] = [
  [-2, -8, 2, 5, C.sprout],
  [1, -10, 2, 6, C.sprout],
  [3, -8, 3, 2, C.sprout],
  [-4, -3, 9, 5, C.carrot],
  [-3, 2, 6, 3, C.carrot],
  [-2, 5, 3, 3, C.carrot],
  [-4, -2, 3, 2, C.carrotLight],
];
const KEY: readonly Px[] = [
  [-7, -6, 9, 9, C.gold],
  [1, -2, 11, 3, C.gold],
  [7, 0, 3, 4, C.gold],
  [11, 0, 2, 3, C.gold],
  [-5, -4, 5, 5, C.ink],
];

export function itemArt(c: Ctx, x: number, y: number, kind: string, pulse = -1) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (pulse >= 0) glow(c, kind === "key" ? px + 3 : px, py, pulse);
  outlined(c, px, py, kind === "star" ? STAR : kind === "carrot" ? CARROT : KEY);
}

function ground(c: Ctx, x: number, y: number, w: number, h: number, floating = false) {
  block(c, x, y, w, h, C.dirt);
  block(c, x, y, w, 5, C.green);
  block(c, x, y + 5, w, 5, C.grass);
  for (let n = 0; n < w; n += 10) block(c, x + n, y + 8, 5, 3, C.light);
  for (let n = 0; n < w; n += 17) block(c, x + n + 3, y - 3, 2, 4, C.grass);
  for (let n = 0; n < w; n += 22) {
    block(c, x + n + 7, y + 18, 4, 3, C.soil);
    if (h > 30) block(c, x + n + 2, y + 39, 5, 3, C.wood);
  }
  // A dark lip along the top makes every surface the bunny can stand on easy to spot.
  block(c, x, y, w, 2, C.dark);
  if (floating) {
    block(c, x + 4, y + h, w - 8, 3, C.soil);
    block(c, x + 12, y + h + 3, w - 24, 3, C.bark);
    block(c, x, y + h - 1, w, 1, C.ink);
  }
}

function door(c: Ctx, x: number, y: number, open: boolean) {
  block(c, x - 8, y - 17, 51, 69, C.bark);
  block(c, x - 4, y - 21, 43, 8, C.wood);
  block(c, x - 10, y - 23, 55, 5, C.green);
  block(c, x - 5, y - 28, 45, 6, C.grass);
  block(c, x, y, 34, 52, open ? C.dark : C.soil);
  block(c, x + 4, y + 3, 26, 49, open ? C.shade : C.wood);
  if (!open) {
    for (let i = 0; i < 3; i++) block(c, x + 7 + i * 8, y + 3, 2, 46, C.bark);
    block(c, x + 23, y + 27, 4, 4, C.yellow);
  }
  block(c, x + 11, y + 9, 12, 12, open ? C.yellow : C.cream);
  block(c, x + 13, y + 11, 8, 8, open ? C.cream : C.pink);
  bush(c, x - 10, y + 52, 0.6);
  flower(c, x + 43, y + 52, true);
}

function checkpoint(c: Ctx, at: number, active: boolean, t: number) {
  const x = at + 5;
  block(c, x, 259, 3, 41, C.bark);
  block(c, x + 3, 260, 18, 11, active ? C.pink : C.cream);
  block(c, x + 3, 271, 12, 3, active ? C.rose : C.soil);
  block(c, x + 7, 264, 4, 4, active ? C.yellow : C.green);
  if (active) {
    const sparkle = Math.floor(t * 3) % 2;
    block(c, x + 22, 258 + sparkle, 3, 3, C.yellow);
    block(c, x - 5, 266 - sparkle, 2, 2, C.cream);
  }
}

function water(c: Ctx, x: number, y: number, w: number, h: number, t: number) {
  block(c, x, y, w, h, C.water);
  block(c, x + 4, y, w - 8, 3, C.sky);
  const phase = Math.floor(t * 3) % 3;
  for (let i = 0; i < Math.floor(w / 22); i++) {
    block(c, x + 7 + i * 22 + phase * 2, y + 10 + (i % 3) * 4, 12, 2, C.sky);
  }
}

function shadow(c: Ctx, g: GameState) {
  const b = g.bunny;
  let floor = Number.POSITIVE_INFINITY;
  const solids = [...g.level.platforms, ...g.movers, ...(g.bridge ? [g.level.bridge] : [])];
  for (const p of solids) {
    if (b.x + b.w / 2 >= p.x && b.x + b.w / 2 <= p.x + p.w && p.y >= b.y + b.h - 1)
      floor = Math.min(floor, p.y);
  }
  if (!Number.isFinite(floor)) return;
  const distance = Math.max(0, floor - (b.y + b.h));
  const width = Math.max(8, 22 - Math.floor(distance / 8));
  block(c, b.x + 10 - width / 2, floor + 2, width, 2, C.shade);
}

function critter(c: Ctx, enemy: Enemy, t: number, lavender: boolean) {
  const stride = Math.floor(t * 6) % 2;
  const body = lavender ? C.plum : C.berry;
  c.save();
  c.translate(Math.round(enemy.x + enemy.w / 2), Math.round(enemy.y));
  c.scale(enemy.vx < 0 ? -1 : 1, 1);
  // Rounded woodland puff with leaf ears, a forward-facing eye, and tiny feet.
  block(c, -7, 3, 14, 12, C.ink);
  block(c, -10, 7, 20, 9, C.ink);
  block(c, -6, 4, 12, 11, body);
  block(c, -9, 8, 18, 7, body);
  block(c, -5, 0, 4, 4, C.green);
  block(c, -2, 1, 4, 3, C.light);
  block(c, -5, 6, 5, 2, C.cream);
  block(c, 3, 6, 4, 5, C.white);
  block(c, 5, 7, 2, 3, C.ink);
  block(c, 7, 11, 3, 2, C.rose);
  block(c, 1, 11, 3, 2, C.cream);
  block(c, -7 + stride, 16, 5, 2, C.ink);
  block(c, 3 - stride, 16, 5, 2, C.ink);
  c.restore();
}

// A bouncy mushroom cap: wide, bright and outlined so it reads as something to jump on.
function spring(c: Ctx, r: Rect, t: number) {
  const squash = Math.floor(t * 2) % 2;
  outlined(c, r.x, r.y, [
    [8, 2, 8, 6, C.cream],
    [0, -4 + squash, 24, 6 - squash, C.berry],
    [4, -8 + squash, 16, 4, C.berry],
    [5, -6 + squash, 4, 2, C.white],
    [15, -3 + squash, 3, 2, C.white],
  ]);
}

function nightSky(c: Ctx, t: number) {
  for (let i = 0; i < 28; i++) {
    if (Math.floor(t * 1.5 + i * 0.7) % 5 === 0) continue;
    block(
      c,
      (i * 97) % VIEW_W,
      8 + ((i * 53) % 150),
      i % 4 === 0 ? 2 : 1,
      i % 4 === 0 ? 2 : 1,
      C.cream,
    );
  }
  block(c, 520, 34, 34, 22, C.cream);
  block(c, 526, 28, 22, 34, C.cream);
  block(c, 524, 31, 26, 28, C.cream);
  block(c, 532, 38, 6, 5, C.yellow);
  block(c, 541, 48, 4, 4, C.yellow);
}

// A drifting log raft with rope ties, outlined so it reads as a platform.
function raft(c: Ctx, r: Rect) {
  const x = Math.round(r.x);
  if (C === SNOW) {
    // An ice floe: a white slab with a snowy top and blue cracks.
    outlined(c, x, r.y, [
      [0, 0, r.w, 9, C.sky],
      [0, 0, r.w, 4, C.white],
    ]);
    for (let n = 10; n < r.w; n += 18) block(c, x + n, r.y + 5, 6, 2, C.water);
    return;
  }
  outlined(c, x, r.y, [
    [0, 0, r.w, 9, C.wood],
    [0, 0, r.w, 3, C.cream],
  ]);
  for (let n = 8; n < r.w; n += 16) block(c, x + n, r.y + 3, 2, 6, C.soil);
  block(c, x + 4, r.y, 3, 9, C.rose);
  block(c, x + r.w - 7, r.y, 3, 9, C.rose);
}

function sunrise(c: Ctx) {
  block(c, 470, 196, 90, 70, C.yellow);
  block(c, 482, 184, 66, 12, C.yellow);
  block(c, 458, 210, 114, 56, C.yellow);
  block(c, 490, 204, 50, 62, C.cream);
}

const SCENERY: Record<number, { trees: number[]; pines: number[] }> = {
  1: { trees: [24, 193, 636, 1030, 1470], pines: [112, 455, 1120, 1350] },
  2: { trees: [70, 560, 905, 1330, 1760], pines: [235, 760, 1445, 1950] },
  3: { trees: [40, 420, 880, 1560, 2060], pines: [150, 1010, 1790, 2250] },
  4: { trees: [60, 1045, 1790, 2330], pines: [130, 420, 1400, 2110, 2560] },
};

export function render(c: Ctx, g: GameState, title = false) {
  const L = g.level;
  // The title screen always shows the daytime woods, whichever level was last played.
  C = title ? DAY : THEMES[L.theme];
  const night = C === NIGHT;
  c.imageSmoothingEnabled = false;
  block(c, 0, 0, VIEW_W, VIEW_H, C.sky);
  const cam = title ? 0 : g.camera;
  const t = g.time;

  if (night) nightSky(c, t);
  if (C === DAWN) sunrise(c);
  for (let i = 0; i < 7; i++)
    cloud(
      c,
      ((((i * 137 - cam * 0.12 + t * 1.5) % 850) + 850) % 850) - 70,
      32 + (i % 3) * 18,
      0.8 + (i % 2) * 0.4,
    );
  for (let i = -1; i < 17; i++) pine(c, i * 76 - cam * 0.2, 259, 1.7 + (i % 3) * 0.2, C.far);
  block(c, 0, 266, VIEW_W, 94, C.mist);
  for (let i = -1; i < 15; i++)
    tree(c, i * 115 - cam * 0.45, 292, 1.15 + (Math.abs(i) % 3) * 0.3, C.leaf);
  haze(c, 0, 0, VIEW_W, 300, 0.38);

  c.save();
  c.translate(-Math.round(cam), 0);
  const scenery = (title ? SCENERY[1] : SCENERY[L.id]) ?? { trees: [], pines: [] };
  for (const x of scenery.trees) tree(c, x, 300, 1.6);
  for (const x of scenery.pines) pine(c, x, 300, 1.25, C.green);
  haze(c, Math.round(cam), 0, VIEW_W, 300, 0.3);

  if (title) {
    ground(c, 0, 300, 640, 60);
    water(c, 395, 309, 160, 30, t);
    ground(c, 432, 280, 82, 18, true);
    bunny(c, 464, 254, 1, "idle", Math.floor(t * 2) % 4, 1.4);
    mushroom(c, 570, 300, 2);
    mushroom(c, 550, 300, 1.2);
    bush(c, 85, 300, 1.5);
    bush(c, 596, 300, 1.6);
    for (let i = 0; i < 20; i++)
      flower(c, 20 + i * 31, 300, i % 3 !== 0, Math.round(Math.sin(t * 1.4 + i) * 0.6));
    itemArt(c, 530, 250 + Math.sin(t) * 3, "star", (Math.sin(t * 3) + 1) / 2);
    block(c, 475, 284, 6, 3, C.pink);
  } else {
    for (const w of L.water) water(c, w.x, w.y, w.w, w.h, t);
    for (const p of L.platforms) {
      ground(c, p.x, p.y, p.w, p.h, p.h < 30);
      if (C === SNOW) {
        // A soft snow cap under the dark lip, with little drifts on top.
        block(c, p.x, p.y + 2, p.w, 6, C.white);
        for (let n = 6; n < p.w - 8; n += 26) block(c, p.x + n, p.y - 2, 9, 2, C.white);
      }
    }
    const clear = [...L.water, ...L.springs, L.switch];
    for (let i = 0; i < Math.floor(L.worldW / 31); i++) {
      const x = i * 31 + 12;
      if (clear.some((r) => x > r.x - 12 && x < r.x + r.w + 12)) continue;
      const sway = Math.round(Math.sin(t * 1.5 + i * 0.7) * 0.7);
      if (i % 5 === 0) mushroom(c, x, 300, 1 + (i % 2) * 0.3);
      else if (i % 7 === 0) bush(c, x, 300, 0.8);
      else if (i % 2 === 0) flower(c, x, 300, i % 3 === 0, sway);
    }

    const B = L.bridge;
    if (g.bridge) {
      block(c, B.x, B.y, B.w, 9, C.wood);
      for (let i = 0; i < Math.floor(B.w / 10); i++) block(c, B.x + i * 10, B.y, 2, 9, C.soil);
      for (let k = 0; k < 5; k++)
        block(c, B.x + 1 + Math.round((k * (B.w - 5)) / 4), 282, 3, 24, C.bark);
      block(c, B.x, 284, B.w, 2, C.wood);
    } else {
      for (const x of [B.x, B.x + B.w - 3]) block(c, x, 282, 3, 24, C.bark);
      c.fillStyle = night ? C.cream : C.shade;
      c.font = "8px monospace";
      c.textAlign = "center";
      c.fillText("a sleepy bridge...", B.x + B.w / 2, 340);
    }
    const S = L.switch;
    block(c, S.x - 2, 296, 36, 4, C.soil);
    block(c, S.x, g.bridge ? 297 : 292, 32, g.bridge ? 3 : 6, g.bridge ? C.light : C.pink);
    block(c, S.x + 12, 273, 8, 8, g.bridge ? C.light : C.pink);
    checkpoint(c, L.checkpoint.x, g.checkpoint, t);
    door(c, L.exit.x, L.exit.y, g.key && g.bridge);

    for (const { x, label } of L.signs) {
      block(c, x, 280, 3, 20, C.bark);
      block(c, x - 17, 266, 39, 16, C.wood);
      c.fillStyle = C.dark;
      c.font = "7px monospace";
      c.textAlign = "center";
      c.fillText(label, x + 2, 277);
    }
    for (const s of L.springs) spring(c, s, t);
    for (const m of g.movers) raft(c, m);

    for (const i of g.items)
      if (!i.collected)
        itemArt(c, i.x, i.y + Math.sin(t * 3 + i.x) * 2, i.kind, (Math.sin(t * 4 + i.x) + 1) / 2);
    for (const [index, enemy] of g.enemies.entries()) {
      if (!enemy.alive) continue;
      critter(c, enemy, t, index % 2 === 1);
    }
    for (const p of g.particles)
      block(
        c,
        p.x,
        p.y,
        2,
        2,
        p.kind === "carrot"
          ? C.orange
          : p.kind === "hurt"
            ? C.rose
            : p.kind === "stomp"
              ? C.pink
              : C.yellow,
      );
    const b = g.bunny;
    shadow(c, g);
    const frame = Math.floor(b.animationTime * (b.animation === "walk" ? 10 : 3)) % 4;
    if (g.invulnerable > 0 && Math.floor(t * 14) % 2 === 0) c.globalAlpha = 0.42;
    bunny(c, b.x, b.y, b.facing, b.animation, frame);
    c.globalAlpha = 1;
  }
  c.restore();

  // Slow square petals and tiny fireflies add life without per-frame allocation or assets.
  for (let i = 0; i < 9; i++) {
    const x = (i * 83 + t * (4 + (i % 3))) % 650;
    const y = 80 + ((i * 37) % 205) + Math.sin(t + i) * 7;
    block(c, x, y, 3, 2, i % 2 ? C.cream : C.pink);
  }
  if (!title && C === SNOW) {
    for (let i = 0; i < 34; i++) {
      const x = (i * 71 + Math.sin(t * 0.9 + i) * 10 - cam * 0.5 + 64000) % 640;
      const y = (i * 43 + t * (16 + (i % 4) * 5)) % 300;
      block(c, x, y, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, C.white);
    }
  }
  if (!title) {
    for (let i = 0; i < (night ? 12 : 6); i++) {
      const x = (i * 107 + 80 - cam * 0.7 + Math.sin(t * 0.8 + i) * 8 + 6400) % 640;
      const y = 172 + (i % 3) * 29 + Math.sin(t * 1.3 + i) * 4;
      if (Math.floor(t * 2 + i) % 3 !== 0) block(c, x, y, 2, 2, C.yellow);
    }
  }
}
