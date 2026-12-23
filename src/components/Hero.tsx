import type { Profile } from "@/types/portfolio";
import HeroPortrait from "./HeroPortrait";

export default function Hero({ profile }: { profile: Profile }) {
  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden pt-16">
      <div className="bg-grid mask-fade-y absolute inset-0" aria-hidden />
      {/* light bloom behind the portrait */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[38%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,.14), rgba(255,77,45,.06) 40%, transparent 70%)" }}
      />

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-5 md:px-10">
        {/* top meta row */}
        <div className="flex items-start justify-between border-b border-line py-5 animate-fade-up">
          <div>
            <p className="label">Hello, I&apos;m</p>
            <p className="mt-1 font-display text-lg font-semibold">{profile.name}</p>
          </div>
          <div className="hidden text-right md:block">
            <p className="label text-center">Based in</p>
            <p className="mt-1 text-sm text-fg/80">{profile.location}</p>
          </div>
          <div className="text-right">
            <p className="label">Status</p>
            <p className="mt-1 flex items-center justify-end gap-2 text-sm text-fg/80">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse-dot" />
              {profile.copy.statusLabel}
            </p>
          </div>
        </div>

        {/* portrait + headline */}
        <div className="relative flex flex-1 flex-col justify-end">
          <div className="absolute inset-x-0 bottom-[38%] top-2 md:bottom-[12%]">
            <HeroPortrait src={profile.portrait} alt={`Portrait of ${profile.name}`} />
          </div>

          <h1
            className="text-metal pointer-events-none relative z-10 select-none text-center font-display font-black leading-[0.8] tracking-[-0.04em] animate-fade-up"
            style={{ fontSize: "clamp(2.4rem, 11vw, 11rem)", animationDelay: "120ms" }}
          >
            {profile.headline}
          </h1>

          <div className="relative z-10 grid grid-cols-1 gap-6 border-t border-line bg-ink/80 py-6 backdrop-blur-sm md:grid-cols-3 md:items-end md:bg-transparent md:backdrop-blur-none">
            <div className="animate-fade-up" style={{ animationDelay: "240ms" }}>
              <p className="label mb-2">Role</p>
              <p className="font-display text-2xl font-semibold md:text-3xl">
                <span className="text-accent">/</span> {profile.role}
              </p>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted animate-fade-up md:justify-self-center" style={{ animationDelay: "320ms" }}>
              {profile.tagline}
            </p>
            <div className="flex gap-8 animate-fade-up md:justify-self-end" style={{ animationDelay: "400ms" }}>
              {profile.stats.map((s) => (
                <div key={s.label}>
                  <p className="text-metal-soft font-display text-2xl font-bold">{s.value}</p>
                  <p className="label mt-1 !text-[0.62rem]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 right-5 hidden items-center gap-2 font-mono text-[0.68rem] tracking-[0.25em] text-muted transition-colors hover:text-accent md:right-10 lg:flex"
        style={{ writingMode: "vertical-rl" }}
      >
        SCROLL ↓
      </a>
    </section>
  );
}
