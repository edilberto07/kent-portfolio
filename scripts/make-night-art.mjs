// Makes public/images/rpg-night.webp from the day picture: the sky and clouds become
// see-through (stars show there) and the rest gets a moonlight tint.
// Run: node scripts/make-night-art.mjs
import sharp from "sharp";

const HORIZON = 0.64; // no sky below this part of the picture
const TINT = [92, 106, 144];

const { data, info } = await sharp("public/images/rpg-background.jpg")
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const at = (i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];

const isBlue = ([r, g, b]) => b > 170 && b - r > 70 && b - g > 20;
const isCloud = ([r, g, b]) => r > 165 && g > 170 && b > 175 && b - r > -28;

// The far purple mountain has cloud-like colours, so it is protected by its shape.
const isFarMountain = (i) => {
  const x = i % w;
  const y = Math.floor(i / w);
  return x > 590 && x < 790 && y > 438 + Math.abs(x - 690) * 0.15;
};

const sky = new Uint8Array(w * h);
const queue = [];
const limit = Math.floor(h * HORIZON);
for (let i = 0; i < w * limit; i++) {
  if (isBlue(at(i)) && !isFarMountain(i)) {
    sky[i] = 1;
    queue.push(i);
  }
}
while (queue.length) {
  const i = queue.pop();
  const x = i % w;
  for (const n of [x > 0 && i - 1, x < w - 1 && i + 1, i - w, i + w]) {
    if (n === false || n < 0 || n >= w * limit || sky[n] || isFarMountain(n)) continue;
    const color = at(n);
    if (isBlue(color) || isCloud(color)) {
      sky[n] = 1;
      queue.push(n);
    }
  }
}

// Clear the small specks that cloud edges leave behind.
const seen = new Uint8Array(w * h);
for (let start = 0; start < w * limit; start++) {
  if (sky[start] || seen[start]) continue;
  const island = [start];
  seen[start] = 1;
  for (let k = 0; k < island.length; k++) {
    const i = island[k];
    const x = i % w;
    for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (n < 0 || n >= w * h || sky[n] || seen[n]) continue;
      seen[n] = 1;
      island.push(n);
    }
  }
  if (island.length < 400) for (const i of island) sky[i] = 1;
}

for (let i = 0; i < w * h; i++) {
  if (sky[i]) data[i * 4 + 3] = 0;
  for (let c = 0; c < 3; c++) data[i * 4 + c] = (data[i * 4 + c] * TINT[c]) / 255;
}
await sharp(data, { raw: { width: w, height: h, channels: 4 } })
  .webp({ quality: 88, alphaQuality: 100 })
  .toFile("public/images/rpg-night.webp");
console.log(w, h, "sky", Math.round((100 * sky.reduce((a, b) => a + b, 0)) / (w * h)) + "%");
