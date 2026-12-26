"use client";

import { type KeyboardEvent, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import VillageMap from "./VillageMap";

const LINES = [
  "Welcome, traveler! I'm Kent, a web and mobile developer from Bohol, Philippines.",
  "I like to try things: web apps, mobile apps, small games, even a little robot.",
  "I'm still learning, and every project teaches me something. Pick where to go!",
];

const MENU = [
  { label: "Quests", href: "#quests" },
  { label: "Skills", href: "#skills" },
  { label: "Mini game", href: "#game" },
  { label: "Contact", href: "#contact" },
];

export default function TitleScreen() {
  const [line, setLine] = useState(0);
  const [playing, setPlaying] = useState(false);

  const moveInMenu = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const links = [...event.currentTarget.querySelectorAll<HTMLElement>("a, button")];
    const now = links.indexOf(document.activeElement as HTMLElement);
    links[(now + step + links.length) % links.length].focus();
  };

  return (
    <header className="title-screen">
      <div className="title-stars" aria-hidden />
      <div className="title-art" aria-hidden />
      <div className="title-name">
        <h1>Kent Tasic</h1>
        <p>Web and mobile developer</p>
      </div>
      <ThemeToggle />
      <div className="title-boxes">
        <div className="window talk">
          <p aria-live="polite">{LINES[line]}</p>
          <button
            type="button"
            onClick={() => setLine((line + 1) % LINES.length)}
          >
            {line === LINES.length - 1 ? "Again" : "Next"}
            <span className="blink" aria-hidden>
              {" ▼"}
            </span>
          </button>
        </div>
        <nav className="window menu" aria-label="Main" onKeyDown={moveInMenu}>
          <button type="button" onClick={() => setPlaying(true)}>
            Start adventure
          </button>
          {MENU.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      {playing && <VillageMap onClose={() => setPlaying(false)} />}
    </header>
  );
}
