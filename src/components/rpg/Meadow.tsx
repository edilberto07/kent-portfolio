"use client";

import { useEffect, useRef } from "react";
import { CAT, CAT_COLORS, CAT_H, CAT_W, HEART, ZED } from "./catSprites";

const PIXEL = 3; // one drawn pixel is 3 screen pixels
const H = 60;
const WALK_SPEED = 48;
const SLEEP_AFTER = 7;

const GRASS = {
  day: { back: ["#4f9a3a", "#5fae43"], front: ["#79c04d", "#94d15e"], soil: "#4a8c37" },
  night: { back: ["#143a37", "#1a4840"], front: ["#24594a", "#2f6d55"], soil: "#113230" },
};

type Blade = { x: number; h: number; tone: number; phase: number; bend: number };

function growGrass(width: number, step: number, min: number, max: number): Blade[] {
  return Array.from({ length: Math.ceil(width / step) + 1 }, (_, i) => ({
    x: i * step + Math.random() * step,
    h: min + Math.random() * (max - min),
    tone: Math.random() < 0.5 ? 0 : 1,
    phase: Math.random(),
    bend: 0,
  }));
}

export default function Meadow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const petRef = useRef<HTMLButtonElement>(null);
  const love = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const pet = petRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !pet || !ctx) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let back: Blade[] = [];
    let front: Blade[] = [];
    const flies = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: 32 + Math.random() * 16,
      phase: Math.random() * 7,
    }));

    let mouse = -999;
    let gust = 0;
    let catX = -CAT_W;
    let goal = 40;
    let facing = 1;
    let still = 0;
    let time = 0;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      const next = Math.ceil(window.innerWidth / PIXEL);
      if (next === width) return;
      width = next;
      canvas.width = width;
      canvas.height = H;
      back = growGrass(width, 2, 6, 13);
      front = growGrass(width, 3, 2, 5);
      goal = Math.min(goal, width - CAT_W);
    };

    const onPointer = (event: PointerEvent) => {
      const x = event.clientX / PIXEL;
      if (event.type === "pointermove" && mouse > -999) {
        gust = Math.max(-6, Math.min(6, gust + (x - mouse) * 0.12));
      }
      mouse = x;
      goal = Math.max(0, Math.min(width - CAT_W, x - CAT_W / 2));
    };

    const stamp = (art: string[], x: number, y: number, flip = false) => {
      art.forEach((row, dy) => {
        for (let dx = 0; dx < row.length; dx++) {
          const color = CAT_COLORS[row[dx]];
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(x + (flip ? row.length - 1 - dx : dx), y + dy, 1, 1);
        }
      });
    };

    const drawGrass = (blades: Blade[], tones: string[], dt: number) => {
      for (const blade of blades) {
        const near = Math.max(0, 1 - Math.abs(blade.x - mouse) / 26);
        const fromCat = blade.x - (catX + CAT_W / 2);
        const pushed = Math.max(0, 1 - Math.abs(fromCat) / 12) * Math.sign(fromCat) * 2;
        const breeze = Math.sin(time * 1.6 + blade.x * 0.06 + blade.phase) * 1.6;
        const wanted = breeze + gust * near + pushed;
        blade.bend += (wanted - blade.bend) * Math.min(1, dt * 9);
        ctx.fillStyle = tones[blade.tone];
        for (let up = 0; up < blade.h; up++) {
          const lean = blade.bend * (up / blade.h) ** 2;
          ctx.fillRect(Math.round(blade.x + lean), H - 3 - up, 1, 1);
        }
      }
    };

    const draw = (dt: number) => {
      const night = document.documentElement.dataset.theme === "night";
      const colors = night ? GRASS.night : GRASS.day;
      ctx.clearRect(0, 0, width, H);

      drawGrass(back, colors.back, dt);

      const walking = still === 0;
      const asleep = still > SLEEP_AFTER;
      let pose = CAT.sit;
      if (walking) pose = Math.floor(time * 8) % 2 ? CAT.walk1 : CAT.walk2;
      else if (asleep) pose = CAT.sleep;
      else if (time % 3 < 0.15) pose = CAT.blink;
      const x = Math.round(catX);
      const y = H - 2 - CAT_H;
      stamp(pose, x, y, facing < 0);
      if (love.current > 0) stamp(HEART, x + 7, y - 7 - Math.round((1.6 - love.current) * 4));
      else if (asleep) stamp(ZED, x + 14, y - 2 - Math.floor((time * 2) % 5));

      drawGrass(front, colors.front, dt);
      ctx.fillStyle = colors.soil;
      ctx.fillRect(0, H - 3, width, 3);

      if (night) {
        for (const fly of flies) {
          if (Math.sin(time * 1.5 + fly.phase) < -0.2) continue;
          const fx = Math.round(fly.x * width + Math.sin(time * 0.5 + fly.phase) * 12);
          const fy = Math.round(fly.y + Math.sin(time * 0.8 + fly.phase * 2) * 5);
          ctx.fillStyle = "rgb(255 226 120 / 0.3)";
          ctx.fillRect(fx - 1, fy - 1, 3, 3);
          ctx.fillStyle = "#fff3b0";
          ctx.fillRect(fx, fy, 1, 1);
        }
      }
      pet.style.transform = `translateX(${x * PIXEL}px)`;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      if (dt < 0.024) return; // about 30 pictures a second is enough for pixel art
      last = now;

      if (calm.matches) {
        catX = Math.min(width - CAT_W, 40);
        still = 1;
        love.current = Math.max(0, love.current - dt);
        draw(1);
        return;
      }

      time += dt;
      gust *= 1 - Math.min(1, dt * 3);
      const gap = goal - catX;
      // Once it sits, small mouse moves do not make it get up again.
      if (Math.abs(gap) > (still > 0 ? 14 : 2)) {
        still = 0;
        facing = Math.sign(gap);
        catX += facing * Math.min(Math.abs(gap), WALK_SPEED * dt);
      } else {
        still += dt;
      }
      if (love.current > 0) {
        love.current = Math.max(0, love.current - dt);
        if (still > 0) still = 0.1;
      }
      draw(dt);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerdown", onPointer);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  return (
    <div className="meadow">
      <canvas ref={canvasRef} aria-hidden />
      <button
        ref={petRef}
        type="button"
        aria-label="Pet the cat"
        onClick={() => {
          love.current = 1.6;
        }}
      />
    </div>
  );
}
