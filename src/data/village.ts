// The walking map. Each letter is one square of CELL picture pixels:
//   . open ground   " tall grass the sword can cut
//   # tree, fence or rock   ~ water   H building   (these three block the way)
//   Q S G C  doors, see PLACES
export const CELL = 24;
export const MAP_IMAGE = "/images/rpg-map.jpg";

// Fitted by hand to the picture. A new picture needs new letters.
export const VILLAGE = [
  '##############~~~~~~~~...~~~~~~#################',
  '########HHHHHHHHHHH~~~...~~~~~~#################',
  '####...HHHHHHHHHHHH~~~...~~~~~~#HHHHHHHHHHHH####',
  '####.HHHHHHHHHHHHHH~~~...~~~~~~#HHHHHHHHHHHH####',
  '####HHHHHHHHHHHHHHH...........##HHHHHHHHHHHH####',
  '###HHHHHHHHHHHHHHHH#......######HHHHHHHHHHHH####',
  '###HHHHHHHHHHHHHHHH#......#####.HHHHHHHHHHHH####',
  '###HHHHHHHHHHHHHHHH.......#####.HHHHHHHHHHHH####',
  '###HHHHHHHHHHHHHHHH.......#..###HHHHHHHHHHHH####',
  '###HHHHHHHHHHHHHHHHH......#..###HHHHHHHHHHHH####',
  '###HHHHHHHHHHHHHH.........####....S..HHHHH..####',
  '###HHHHHHHHHHHHH..""......####.......HHHHH..####',
  '###HHHHHHHHH..Q....###.....###...............###',
  '####...............###....."....."........##.###',
  '####...######..............""..."...##.##....###',
  '####...######."....................".........###',
  '######.######."........##.......##...####.######',
  '....."...............######........"............',
  '....................########....................',
  '..####..............########....................',
  '..####.......###.....######.....###..HHHHHHH....',
  '#####HHHHHHHHHH#................###..HHHHHHH####',
  '#####HHHHHHHHHH#................####.HHHHHHH####',
  '#####HHHHHHHHHH............."."......HHHHHHH.###',
  '#####HHHHHHHHHH.."...........".....~~HHHHHHH~~~~',
  '###..HHHHHHHHHH.".".............~~~~~HHHHHHH~~~~',
  '###..HHHHHHHHHH.....##....##...~~~~..HHHHHHH.###',
  '##...HHHHHHHHHH####.##....##.~~~~...#HHHHHHH.###',
  '####.HHHHHHHHHH######.......~~~~"...#HHHHHHH.###',
  '####.HHHHHH.G..#######......~~~.."##.HHHHHHH####',
  '#####HHHHHH................#####..##.HHHHHHH####',
  '#####HHHHHH...........................C.....####',
  '#####...."..""..."".........................####',
  '#####......................#####........########',
  '#####################.....##~~~~~.##############',
  '#####################.......~~~~~.##############',
];

export const PLACES = {
  Q: { title: "Quests", sign: "Guild hall" },
  S: { title: "Skills", sign: "Blacksmith" },
  G: { title: "Mini game", sign: "Game tent" },
  C: { title: "Contact", sign: "Raven tower" },
} as const;

export type PlaceId = keyof typeof PLACES;
export const isPlace = (letter: string): letter is PlaceId => letter in PLACES;

// Just below the fountain.
export const START = { x: 24 * CELL, y: 23 * CELL };
