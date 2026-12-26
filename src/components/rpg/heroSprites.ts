// The sword cat seen from above, drawn as text. Same idea as catSprites.ts.
const EARS = ["..k........k..", "..kk......kk..", "..kok....kok..", "..kookkkkook.."];
const FEET = {
  stand: ["...kwk..kwk...", "...kkk..kkk..."],
  left: ["...kkk..kwk...", "........kkk..."],
  right: ["...kwk..kkk...", "...kkk........"],
};
const SIDE_FEET = {
  stand: ["...kwk.kwk....", "...kkk.kkk...."],
  left: ["...kkk.kwk....", ".......kkk...."],
  right: ["...kwk.kkk....", "...kkk........"],
};

const DOWN = [
  ...EARS,
  ".kooooooooook.",
  ".kooooooooook.",
  ".kokkooookkok.",
  ".kokkooookkok.",
  ".koowwkkwwook.",
  "..kowwwwwwok..",
  "...kbbbbbbk...",
  "..kooowwoook..",
  "..koowwwwook..",
  "...kooooook...",
];
const UP = [
  ...EARS,
  ".koooddddoook.",
  ".kooooooooook.",
  ".koooddddoook.",
  ".kooooooooook.",
  ".kooooooooook.",
  "..kooooooook..",
  "...kbbbbbbk...",
  "..kooooooook..",
  "..kooddddook..",
  "...kooooook...",
];
const SIDE = [
  "...k.....k....",
  "...kk...kk....",
  "...kokkkok....",
  "..kooooooook..",
  ".kooooooooook.",
  ".kooooooooook.",
  ".koooookkoook.",
  ".koooookkoook.",
  ".koooooowwwkk.",
  "..kooooowwwk..",
  "...kbbbbbbk...",
  "kk.kooooook...",
  "kokkoooowwk...",
  ".kkkooooook...",
];

const steps = (body: string[], feet: typeof FEET) => [
  [...body, ...feet.stand],
  [...body, ...feet.left],
  [...body, ...feet.stand],
  [...body, ...feet.right],
];

export const HERO = {
  down: steps(DOWN, FEET),
  up: steps(UP, FEET),
  side: steps(SIDE, SIDE_FEET),
};
export const HERO_W = 14;
export const HERO_H = 16;

export const SWORD = [
  "..k..",
  ".klk.",
  ".klk.",
  ".klk.",
  ".klk.",
  ".klk.",
  ".klk.",
  "kgggk",
  ".knk.",
  "..k..",
];

export const HERO_COLORS: Record<string, string> = {
  k: "#1d2b45",
  o: "#f0a04b",
  w: "#fff6dc",
  d: "#c9762c",
  b: "#2f7fd0",
  l: "#dfeaf5",
  g: "#ffd43b",
  n: "#8a5a2b",
};
