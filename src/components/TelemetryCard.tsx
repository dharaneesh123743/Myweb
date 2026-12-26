"use client";

import { useCallback, useEffect, useState } from "react";
import { projects } from "@/data/portfolio";

type Ping = { state: "pinging" | "up" | "down"; ms?: number };

/** Times a real request from the visitor's browser. no-cors hides the status code, so this shows reachability only. */
async function ping(url: string): Promise<Ping> {
  const start = performance.now();
  try {
    await fetch(url, { mode: "no-cors", cache: "no-store", signal: AbortSignal.timeout(8000) });
    return { state: "up", ms: Math.round(performance.now() - start) };
  } catch {
    return { state: "down" };
  }
}

export function TelemetryCard() {
  const [active, setActive] = useState(0);
  const [pings, setPings] = useState<Record<string, Ping>>({});
  const project = projects[active];

  const run = useCallback(() => {
    projects.forEach(async (p) => {
      setPings((s) => ({ ...s, [p.slug]: { state: "pinging" } }));
      const result = await ping(p.live);
      setPings((s) => ({ ...s, [p.slug]: result }));
    });
  }, []);
  useEffect(run, [run]);

  const status = pings[project.slug];
  const nodes = [
    { tag: "src", name: "GitHub repository", meta: project.repo.split("/").pop()!, href: project.repo },
    { tag: "stack", name: project.stack.slice(0, 3).join(" · "), meta: "tags" },
    { tag: "live", name: new URL(project.live).host, meta: status?.state === "up" ? `${status.ms} ms` : status?.state === "down" ? "no response" : "pinging…", href: project.live },
  ];

  return (
    <div className="card flex min-w-0 flex-col overflow-hidden shadow-[0_30px_80px_-40px_#c8f53b40]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="label">project pipeline</p>
        <button type="button" onClick={run} className="label min-h-8 rounded-full border border-line px-3 hover:text-paper">↻ re-ping</button>
      </div>
      <div className="flex gap-1 p-3" role="group" aria-label="Choose project">
        {projects.map((p, i) => (
          <button key={p.slug} type="button" aria-pressed={i === active} onClick={() => setActive(i)}
            className={`min-h-10 flex-1 rounded-lg px-2 text-sm transition-colors ${i === active ? "bg-lime font-medium text-ink" : "text-mute hover:text-paper"}`}>
            {p.name}
          </button>
        ))}
      </div>
      <ol className="grid-dots flex flex-1 flex-col justify-center px-4 py-4">
        {nodes.map((node, i) => (
          <li key={node.tag}>
            {i > 0 && <span aria-hidden="true" className="ml-7 block h-5 w-px bg-lime/50" />}
            <div className="flex items-center gap-3 rounded-xl border border-line bg-ink-2 p-3">
              <span className="label w-10 shrink-0 !text-lime">{node.tag}</span>
              {node.href
                ? <a href={node.href} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-sm underline-offset-4 hover:underline">{node.name} ↗</a>
                : <span className="min-w-0 flex-1 truncate text-sm">{node.name}</span>}
              <span className="max-w-[35%] truncate font-mono text-xs text-mute">{node.meta}</span>
            </div>
          </li>
        ))}
      </ol>
      <p className="label border-t border-line px-4 py-3 !normal-case !tracking-normal">
        Response time is measured live from your browser; it is not an uptime guarantee.
      </p>
    </div>
  );
}
