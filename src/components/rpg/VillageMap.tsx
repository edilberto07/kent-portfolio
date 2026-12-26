"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { CELL, MAP_IMAGE, type PlaceId, PLACES, START, VILLAGE } from "@/data/village";
import CoinGame from "./CoinGame";
import { HERO, HERO_COLORS, HERO_H, HERO_W, SWORD } from "./heroSprites";
import { ContactBox, QuestList, SkillList } from "./sections";
import { playTune } from "./tune";
import { drawArt, MAP_H, MAP_W } from "./villageArt";
import { canStand, doors, findPath, placeAt, type Spot } from "./walking";

const SPEED = 165;
const HERO_SCALE = 2.5;
const SWING = 0.28;
const MUSIC_KEY = "kent-music";

type Facing = "up" | "down" | "left" | "right";
const ANGLE: Record<Facing, number> = { up: 0, right: 90, down: 180, left: 270 };
const MOVES: Record<string, Facing> = {
  arrowup: "up", w: "up",
  arrowdown: "down", s: "down",
  arrowleft: "left", a: "left",
  arrowright: "right", d: "right",
};

const ROOMS: Record<PlaceId, () => React.ReactNode> = {
  Q: () => <QuestList />,
  S: () => <SkillList />,
  G: () => <CoinGame />,
  C: () => <ContactBox />,
};

export default function VillageMap({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [room, setRoom] = useState<PlaceId | null>(null);
  const [music, setMusic] = useState(() => {
    try {
      return localStorage.getItem(MUSIC_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const game = useRef({
    x: START.x,
    y: START.y,
    path: [] as Spot[],
    held: new Set<Facing>(),
    swing: 0,
    paused: false,
    // The door the cat stands on. It must step away before the door opens again.
    door: null as PlaceId | null,
    view: { x: 0, y: 0, zoom: 1 },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    canvasRef.current?.focus();
  }, []);

  // The map only opens after a click, so the browser allows sound here.
  useEffect(() => (music ? playTune() : undefined), [music]);

  useEffect(() => {
    if (room) backRef.current?.focus();
  }, [room]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const g = game.current;

    const land = new Image();
    land.src = MAP_IMAGE;
    const hero = {
      up: HERO.up.map((art) => drawArt(art, HERO_COLORS)),
      down: HERO.down.map((art) => drawArt(art, HERO_COLORS)),
      side: HERO.side.map((art) => drawArt(art, HERO_COLORS)),
    };
    const sword = drawArt(SWORD, HERO_COLORS);
    const font = getComputedStyle(canvas).fontFamily;
    const tufts = VILLAGE.flatMap((row, r) =>
      [...row].flatMap((letter, c) =>
        letter === '"' ? [{ x: (c + 0.5) * CELL, y: (r + 1) * CELL, cut: false }] : [],
      ),
    );
    let bits: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let facing: Facing = "down";
    let walked = 0;
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    resize();
    const watcher = new ResizeObserver(resize);
    watcher.observe(canvas);

    const onKeyDown = (event: KeyboardEvent) => {
      if (g.paused || event.ctrlKey || event.metaKey || event.altKey) return;
      const move = MOVES[event.key.toLowerCase()];
      if (move) {
        g.held.add(move);
        g.path = [];
        event.preventDefault();
      } else if (event.key === " " && !(event.target instanceof HTMLButtonElement)) {
        if (g.swing <= 0) g.swing = SWING;
        event.preventDefault();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const move = MOVES[event.key.toLowerCase()];
      if (move) g.held.delete(move);
    };
    const letGo = () => g.held.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", letGo);

    const update = (dt: number) => {
      let dx = Number(g.held.has("right")) - Number(g.held.has("left"));
      let dy = Number(g.held.has("down")) - Number(g.held.has("up"));
      let step = SPEED * dt;
      if (!dx && !dy && g.path.length) {
        dx = g.path[0].x - g.x;
        dy = g.path[0].y - g.y;
        const left = Math.hypot(dx, dy);
        if (left <= step) {
          step = left;
          g.path.shift();
        }
      }
      const length = Math.hypot(dx, dy);
      if (length > 0) {
        dx /= length;
        dy /= length;
        const before = { x: g.x, y: g.y };
        if (canStand(g.x + dx * step, g.y)) g.x += dx * step;
        if (canStand(g.x, g.y + dy * step)) g.y += dy * step;
        if (g.swing <= 0) {
          if (Math.abs(dx) > Math.abs(dy)) facing = dx > 0 ? "right" : "left";
          else facing = dy > 0 ? "down" : "up";
        }
        walked += Math.hypot(g.x - before.x, g.y - before.y);
        if (g.path.length && g.x === before.x && g.y === before.y) g.path = [];
      } else {
        walked = 0;
      }

      if (g.swing > 0) {
        g.swing -= dt;
        const turn = (ANGLE[facing] * Math.PI) / 180;
        const hitX = g.x + Math.sin(turn) * 26;
        const hitY = g.y - 8 - Math.cos(turn) * 26;
        for (const tuft of tufts) {
          if (tuft.cut || Math.hypot(tuft.x - hitX, tuft.y - 12 - hitY) > 36) continue;
          tuft.cut = true;
          for (let i = 0; i < 6; i++) {
            bits.push({
              x: tuft.x,
              y: tuft.y - 12,
              vx: (Math.random() - 0.5) * 140,
              vy: -40 - Math.random() * 90,
              life: 0.6,
            });
          }
        }
      }
      bits = bits.filter((bit) => {
        bit.life -= dt;
        bit.vy += 300 * dt;
        bit.x += bit.vx * dt;
        bit.y += bit.vy * dt;
        return bit.life > 0;
      });

      const door = placeAt(g);
      if (door && door !== g.door) {
        g.paused = true;
        g.held.clear();
        g.path = [];
        setRoom(door);
      }
      g.door = door;
    };

    const drawHero = () => {
      const art = facing === "up" || facing === "down" ? hero[facing] : hero.side;
      const pose = art[Math.floor(walked / 11) % 4];
      const swinging = g.swing > 0;
      const drawSword = () => {
        ctx.save();
        if (swinging) {
          const turn = ANGLE[facing] - 80 + (1 - g.swing / SWING) * 160;
          ctx.translate(g.x, g.y - 14);
          ctx.rotate((turn * Math.PI) / 180);
          ctx.drawImage(sword, -6, -16 - 28, 14, 28);
        } else {
          const side = facing === "left" || facing === "up" ? -1 : 1;
          ctx.translate(g.x + side * 15, g.y - 6);
          ctx.rotate(side * 0.35);
          ctx.drawImage(sword, -6, -24, 12, 26);
        }
        ctx.restore();
      };
      ctx.fillStyle = "rgb(10 16 36 / 0.3)";
      ctx.fillRect(g.x - 12, g.y - 2, 24, 6);
      const behind = facing === "up" || (facing === "left" && !swinging);
      if (behind) drawSword();
      ctx.save();
      ctx.translate(g.x, g.y + 2);
      if (facing === "left") ctx.scale(-1, 1);
      ctx.drawImage(
        pose,
        (-HERO_W * HERO_SCALE) / 2,
        -HERO_H * HERO_SCALE,
        HERO_W * HERO_SCALE,
        HERO_H * HERO_SCALE,
      );
      ctx.restore();
      if (!behind) drawSword();
    };

    const drawTuft = (tuft: (typeof tufts)[number]) => {
      if (tuft.cut) {
        ctx.fillStyle = "#5c8f3a";
        ctx.fillRect(tuft.x - 7, tuft.y - 5, 14, 3);
        return;
      }
      for (let i = 0; i < 9; i++) {
        const x = tuft.x - 13 + i * 3;
        const tall = 9 + ((i * 7) % 10);
        const lean = (i - 4) * 0.7 + Math.sin(time * 2 + tuft.x + i) * 1.5;
        ctx.fillStyle = ["#4f8a36", "#79ad45", "#a3cb5c"][i % 3];
        for (let up = 0; up < tall; up += 2) {
          ctx.fillRect(x + Math.round(lean * (up / tall) ** 2 * 2), tuft.y - 2 - up, 2, 2);
        }
      }
    };

    const draw = () => {
      const zoom = Math.max(1.5, canvas.width / MAP_W, canvas.height / MAP_H);
      const w = canvas.width / zoom;
      const h = canvas.height / zoom;
      const viewX = Math.max(0, Math.min(MAP_W - w, g.x - w / 2));
      const viewY = Math.max(0, Math.min(MAP_H - h, g.y - 20 - h / 2));
      g.view = { x: viewX, y: viewY, zoom };

      ctx.setTransform(zoom, 0, 0, zoom, -Math.round(viewX * zoom), -Math.round(viewY * zoom));
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#8cc152";
      ctx.fillRect(0, 0, MAP_W, MAP_H);
      if (land.complete && land.naturalWidth) ctx.drawImage(land, 0, 0, MAP_W, MAP_H);
      for (const tuft of tufts) if (tuft.y <= g.y) drawTuft(tuft);
      drawHero();
      for (const tuft of tufts) if (tuft.y > g.y) drawTuft(tuft);
      ctx.fillStyle = "#a5dc62";
      for (const bit of bits) ctx.fillRect(bit.x, bit.y, 4, 4);

      const goal = g.path.at(-1);
      if (goal) {
        ctx.strokeStyle = "#fff6dc";
        ctx.lineWidth = 3;
        const size = 14 + Math.sin(time * 8) * 3;
        ctx.strokeRect(goal.x - size / 2, goal.y - size / 2, size, size);
      }

      if (document.documentElement.dataset.theme === "night") {
        ctx.globalCompositeOperation = "multiply";
        const light = ctx.createRadialGradient(g.x, g.y - 16, 20, g.x, g.y - 16, 170);
        light.addColorStop(0, "#fff0c8");
        light.addColorStop(1, "#4d5f9a");
        ctx.fillStyle = light;
        ctx.fillRect(viewX, viewY, w + 1, h + 1);
        ctx.globalCompositeOperation = "source-over";
      }

      ctx.font = `20px ${font}`;
      ctx.textAlign = "center";
      for (const door of doors) {
        const label = PLACES[door.id].title;
        const half = ctx.measureText(label).width / 2 + 8;
        const y = door.y - 104 + Math.round(Math.sin(time * 3) * 2);
        ctx.fillStyle = "#1d2b45";
        ctx.fillRect(door.x - half - 3, y - 3, half * 2 + 6, 30);
        ctx.fillStyle = "#fff6dc";
        ctx.fillRect(door.x - half, y, half * 2, 24);
        ctx.fillStyle = "#1d2b45";
        ctx.fillText(label, door.x, y + 18);
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (g.paused) return;
      time += dt;
      update(dt);
      draw();
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", letGo);
    };
  }, []);

  const walkTo = (spot: Spot) => {
    const g = game.current;
    g.path = findPath(g, spot);
  };

  const tap = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const { view } = game.current;
    walkTo({
      x: view.x + (event.clientX - box.left) / view.zoom,
      y: view.y + (event.clientY - box.top) / view.zoom,
    });
  };

  const switchMusic = () => {
    setMusic(!music);
    try {
      localStorage.setItem(MUSIC_KEY, music ? "off" : "on");
    } catch {
      // Private browsing can block saving. The switch still works.
    }
    canvasRef.current?.focus();
  };

  const backToMap = () => {
    setRoom(null);
    game.current.paused = false;
    canvasRef.current?.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      className="village"
      aria-label="Village map"
      onClose={onClose}
      onCancel={(event) => {
        if (!room) return;
        event.preventDefault();
        backToMap();
      }}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="A village seen from above. Use the buttons below to visit a place."
        onPointerDown={tap}
      />
      <div className="village-top">
        <p>
          <span className="for-keys">Arrow keys or WASD: walk. Space: sword. Or click a spot.</span>
          <span className="for-touch">Tap where the cat should go.</span>
        </p>
        <div className="village-buttons">
          <button type="button" className="button" onClick={switchMusic}>
            {music ? "Music off" : "Music on"}
          </button>
          <button type="button" className="button" onClick={() => dialogRef.current?.close()}>
            Leave
          </button>
        </div>
      </div>
      <div className="village-bottom">
        {doors.map((door) => (
          <button
            key={door.id}
            type="button"
            className="button"
            onClick={() => {
              // Already at this door: open it again.
              if (game.current.door === door.id) game.current.door = null;
              walkTo(door);
              canvasRef.current?.focus();
            }}
          >
            {PLACES[door.id].title}
          </button>
        ))}
        <button
          type="button"
          className="button button-gold for-touch"
          onClick={() => {
            game.current.swing = SWING;
          }}
        >
          Sword
        </button>
      </div>
      {room && (
        <div className="village-room" role="region" aria-label={PLACES[room].title}>
          <div className="room-head">
            <h2>{PLACES[room].sign}</h2>
            <button ref={backRef} type="button" className="button button-gold" onClick={backToMap}>
              Back to the map
            </button>
          </div>
          <div className="inner">{ROOMS[room]()}</div>
        </div>
      )}
    </dialog>
  );
}
