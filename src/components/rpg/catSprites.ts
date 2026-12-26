// The cat, drawn as text. Every letter is one pixel (see CAT_COLORS), a dot is empty.
const HEAD_AND_BACK = [
  "...........k....k.",
  ".k.........kk..kk.",
  "kok........kokkok.",
  "kok.......kooooook",
  "kok.......kokookok",
  ".kokkkkkkkkoowwook",
  "..koooooooookkkkk.",
  "..koooooooooook...",
  "..koowwwwwwoook...",
];

const SIT = [
  "......k....k......",
  "......kk..kk......",
  "......kokkok......",
  ".....kooooook.....",
  ".....kokookok.....",
  ".....koowwook.....",
  "......kkkkkk......",
  ".....koowwook.....",
  "....kooowwoookk...",
  "....kooowwooookk..",
  "....kkkkkkkkkkk...",
];

const EMPTY = "..................";

export const CAT = {
  walk1: [...HEAD_AND_BACK, "..kokkok.kokkok...", "..kk.kk..kk.kk...."],
  walk2: [...HEAD_AND_BACK, "...kokkokkokok....", "...kk..kk..kkk...."],
  sit: SIT,
  blink: SIT.map((row, i) => (i === 4 ? ".....kodoodok....." : row)),
  sleep: [
    EMPTY,
    EMPTY,
    EMPTY,
    EMPTY,
    EMPTY,
    ".........k...k....",
    "...kkkkkkkkkkkk...",
    "..koooooooooooook.",
    ".kooooooookdoodok.",
    ".koooooooookwwook.",
    "..kkkkkkkkkkkkkk..",
  ],
};

export const HEART = [".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."];
export const ZED = ["zzz", "..z", ".z.", "z..", "zzz"];

export const CAT_COLORS: Record<string, string> = {
  k: "#1d2b45",
  o: "#f0a04b",
  w: "#fff6dc",
  d: "#a85a1e",
  r: "#e5432d",
  z: "#ffffff",
};

export const CAT_W = 18;
export const CAT_H = 11;
