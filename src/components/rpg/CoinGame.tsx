"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";

// Placeholder blocks: swap for the hero and icon pictures when they are ready.
const W = 320;
const H = 180;
const GROUND = 160;
const PLAYER = 16;
const BEST_KEY = "kent-coin-best";

type Thing = { x: number; y: number; speed: number; coin: boolean };

export default function CoinGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ left: false, right: false });
  const target = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [result, setResult] = useState("");

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!playing || !ctx) return;

    const art = new Image();
    art.src = "/images/rpg-background.jpg";
    let x = W / 2;
    let points = 0;
    let hearts = 3;
    let things: Thing[] = [];
    let wait = 0;
    let last = performance.now();
    let frame = 0;
    const held = keys.current;

    const onKey = (event: KeyboardEvent) => {
      const down = event.type === "keydown";
      if (event.key === "ArrowLeft" || event.key === "a") held.left = down;
      else if (event.key === "ArrowRight" || event.key === "d") held.right = down;
      else return;
      target.current = null;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    const finish = () => {
      let best = points;
      try {
        best = Math.max(points, Number(localStorage.getItem(BEST_KEY)) || 0);
        localStorage.setItem(BEST_KEY, String(best));
      } catch {
        // Private browsing can block saving. The game still works.
      }
      setResult(`You got ${points} coins. Your best is ${best}.`);
      setPlaying(false);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (held.left) x -= 170 * dt;
      if (held.right) x += 170 * dt;
      if (target.current !== null) {
        const gap = target.current - x;
        x += Math.sign(gap) * Math.min(Math.abs(gap), 260 * dt);
      }
      x = Math.max(PLAYER / 2, Math.min(W - PLAYER / 2, x));

      wait -= dt;
      if (wait <= 0) {
        things.push({
          x: 10 + Math.random() * (W - 20),
          y: -8,
          speed: 60 + Math.random() * 30 + points * 2,
          coin: Math.random() < 0.65,
        });
        wait = Math.max(0.3, 0.8 - points * 0.012);
      }

      things = things.filter((thing) => {
        thing.y += thing.speed * dt;
        const caught =
          thing.y > GROUND - PLAYER - 4 &&
          thing.y < GROUND &&
          Math.abs(thing.x - x) < PLAYER / 2 + 5;
        if (caught && thing.coin) setScore(++points);
        if (caught && !thing.coin) setLives(--hearts);
        return !caught && thing.y < GROUND + 4;
      });

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#2a8fe0";
      ctx.fillRect(0, 0, W, H);
      if (art.complete && art.naturalWidth) ctx.drawImage(art, 0, 0, W, H);
      for (const thing of things) {
        const left = Math.round(thing.x) - 5;
        const top = Math.round(thing.y) - 5;
        ctx.fillStyle = "#1d2b45";
        ctx.fillRect(left, top, 10, 10);
        ctx.fillStyle = thing.coin ? "#ffd43b" : "#e5432d";
        ctx.fillRect(left + 2, top + 2, 6, 6);
      }
      const left = Math.round(x - PLAYER / 2);
      ctx.fillStyle = "#1d2b45";
      ctx.fillRect(left, GROUND - PLAYER, PLAYER, PLAYER);
      ctx.fillStyle = "#fff6dc";
      ctx.fillRect(left + 2, GROUND - PLAYER + 2, PLAYER - 4, PLAYER - 4);

      if (hearts <= 0) finish();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      held.left = held.right = false;
    };
  }, [playing]);

  const start = () => {
    target.current = null;
    setScore(0);
    setLives(3);
    setResult("");
    setPlaying(true);
  };

  const follow = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!playing) return;
    const box = event.currentTarget.getBoundingClientRect();
    target.current = ((event.clientX - box.left) / box.width) * W;
  };

  return (
    <div className="window game">
      <div className="game-bar">
        <span>Coins {score}</span>
        <span>Lives {lives}</span>
      </div>
      <div className="game-screen">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={playing ? "is-playing" : undefined}
          role="img"
          aria-label="Coin game: move left and right to catch yellow coins and avoid red fire"
          onPointerDown={follow}
          onPointerMove={follow}
        />
        {!playing && (
          <div className="game-cover">
            <p aria-live="polite">
              {result || "Catch the yellow coins. Dodge the red fire."}
            </p>
            <button type="button" className="button" onClick={start}>
              {result ? "Play again" : "Start"}
            </button>
          </div>
        )}
      </div>
      <p className="game-help">
        Move with the left and right arrow keys, your mouse or your finger.
      </p>
    </div>
  );
}
