"use client";

import { useEffect, useRef, useState } from "react";
import { stackTiles } from "@/data/portfolio";
import { ribbons } from "./RibbonCanvas";

const TILE_W = 150;
const GAP = 24;
const SPEED = 40; // px per second
const LANES = [0.29, 0.71]; // vertical centre of each lane, as a share of the height

/** Skill tiles travelling along the same wave as the lime ribbon behind them. */
export function FlowingSkills() {
  const ref = useRef<HTMLUListElement>(null);
  const [flowing, setFlowing] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setFlowing(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const list = ref.current!;
    const tiles = [...list.children] as HTMLElement[];
    if (!flowing) {
      tiles.forEach((t) => (t.style.transform = ""));
      return;
    }
    const wave = ribbons[0];
    const perLane = Math.ceil(tiles.length / LANES.length);
    let frame = 0, travelled = 0, last = performance.now();

    const loop = (now: number) => {
      travelled += (Math.min(now - last, 50) / 1000) * SPEED;
      last = now;
      const w = list.clientWidth, h = list.clientHeight;
      const span = Math.max(w + TILE_W, perLane * (TILE_W + GAP));
      tiles.forEach((tile, i) => {
        const lane = i % LANES.length;
        const slot = Math.floor(i / LANES.length);
        const x = ((slot * (span / perLane) + lane * 80 + travelled) % span) - TILE_W;
        const angle = ((x + TILE_W / 2) / w) * Math.PI * 2 * wave.freq + (now / 1000) * wave.speed + wave.phase;
        const y = h * LANES[lane] + Math.sin(angle) * h * 0.13 - tile.offsetHeight / 2;
        const tilt = Math.cos(angle) * 6;
        tile.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg)`;
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [flowing]);

  return (
    <ul ref={ref} className={flowing ? "relative h-[340px] overflow-hidden" : "wrap flex flex-wrap justify-center gap-3 py-8"}>
      {stackTiles.map((tile) => (
        <li key={tile} style={{ width: TILE_W }}
          className={`card flex items-center gap-2 !rounded-xl !bg-card/90 px-3 py-4 text-sm backdrop-blur hover:!border-lime ${flowing ? "absolute left-0 top-0 will-change-transform" : ""}`}>
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-lime/10 font-mono text-[10px] text-lime">
            {tile.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate">{tile}</span>
        </li>
      ))}
    </ul>
  );
}
