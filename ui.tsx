import type { ReactNode } from "react";
import { cn } from "../utils/cn";

const P: Record<string, string> = {
  cube: "M12 2l9 5v10l-9 5-9-5V7z M12 12l9-5 M12 12v10 M12 12L3 7",
  home: "M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6",
  route: "M6 19a2 2 0 100-4 2 2 0 000 4z M18 9a2 2 0 100-4 2 2 0 000 4z M8 17h6a3 3 0 000-6h-4a3 3 0 010-6h6",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z M4 19V5 M8 7h7",
  quiz: "M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 14l2 2 4-4",
  chart: "M4 20V4 M4 20h16 M8 16v-5 M12 16V8 M16 16v-3",
  presentation: "M3 4h18v12H3z M12 16v4 M8 20h8",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 100-6 3 3 0 000 6z",
  eyeOff: "M3 3l18 18 M10.6 6.1A9.8 9.8 0 0112 6c6 0 10 6 10 6a17 17 0 01-3.2 3.9 M6.6 6.6A17 17 0 002 12s4 7 10 7a9.7 9.7 0 004.4-1",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  rotate: "M21 12a9 9 0 11-3-6.7 M21 4v5h-5",
  reset: "M3 12a9 9 0 109-9 M3 4v5h5",
  play: "M7 4l13 8-13 8z",
  pause: "M7 4h3v16H7z M14 4h3v16h-3z",
  next: "M9 6l6 6-6 6",
  prev: "M15 6l-6 6 6 6",
  check: "M5 12l5 5 9-10",
  x: "M6 6l12 12 M18 6L6 18",
  layers: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5",
  tag: "M3 12V3h9l9 9-9 9z M7.5 7.5h.01",
  fullscreen: "M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  info: "M12 22a10 10 0 100-20 10 10 0 000 20z M12 11v6 M12 7.5h.01",
  search: "M11 19a8 8 0 100-16 8 8 0 000 16z M21 21l-4.3-4.3",
  explode: "M12 3v4 M12 17v4 M3 12h4 M17 12h4 M5.6 5.6l2.8 2.8 M15.6 15.6l2.8 2.8 M18.4 5.6l-2.8 2.8 M8.4 15.6l-2.8 2.8",
  skull: "M12 3a7 7 0 00-4 12.7V19h8v-3.3A7 7 0 0012 3z M10 19v2 M14 19v2 M9.5 10h.01 M14.5 10h.01",
  body: "M12 8a3 3 0 100-6 3 3 0 000 6z M6 21v-6a6 6 0 0112 0v6",
  xray: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  repeat: "M17 2l4 4-4 4 M3 11V9a3 3 0 013-3h15 M7 22l-4-4 4-4 M21 13v2a3 3 0 01-3 3H3",
  keyboard: "M3 6h18v12H3z M7 10h.01 M11 10h.01 M15 10h.01 M7 14h10",
  sun: "M12 17a5 5 0 100-10 5 5 0 000 10z M12 1v3 M12 20v3 M4.2 4.2l2.1 2.1 M17.7 17.7l2.1 2.1 M1 12h3 M20 12h3 M4.2 19.8l2.1-2.1 M17.7 6.3l2.1-2.1",
  moon: "M21 13A9 9 0 1111 3a7 7 0 0010 10z",
  grid: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  clock: "M12 22a10 10 0 100-20 10 10 0 000 20z M12 6v6l4 2",
  trophy: "M8 21h8 M12 17v4 M7 4h10v5a5 5 0 01-10 0z M7 6H4v2a3 3 0 003 3 M17 6h3v2a3 3 0 01-3 3",
  drag: "M9 5h.01 M15 5h.01 M9 12h.01 M15 12h.01 M9 19h.01 M15 19h.01",
  flip: "M4 4v6h6 M20 20v-6h-6 M20 10A8 8 0 006 6.3L4 10 M4 14a8 8 0 0014 3.7l2-3.7",
  alert: "M12 3l10 18H2z M12 10v5 M12 18h.01",
  arrowRight: "M5 12h14 M13 6l6 6-6 6",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
};

export function Icon({ name, className, strokeWidth = 1.8 }: { name: keyof typeof P | string; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={cn("h-5 w-5 shrink-0", className)} aria-hidden="true">
      {(P[name] ?? "").split(" M").map((d, i) => (
        <path key={i} d={(i ? "M" : "") + d} />
      ))}
    </svg>
  );
}

export function ProgressRing({ value, size = 120, stroke = 10, label, dark }: { value: number; size?: number; stroke?: number; label?: ReactNode; dark?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? "rgba(255,255,255,0.12)" : "#dbe7f5"} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringg)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value / 100))} style={{ transition: "stroke-dashoffset .8s ease" }} />
        <defs>
          <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2dd4cf" />
            <stop offset="1" stopColor="#3a8bd8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">{label ?? <span className="font-display text-2xl font-extrabold">{value}%</span>}</div>
    </div>
  );
}

export function Bar({ value, className, color = "from-aqua-400 to-sky-500" }: { value: number; className?: string; color?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-navy-100", className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", className)}>{children}</span>;
}

export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-aqua-400 to-sky-600 shadow-lg shadow-cyan-500/30">
        <svg viewBox="0 0 32 32" className="h-6 w-6 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 4v6c0 3-3 3-3 6s4 3 4 6-3 3-3 6" />
          <path d="M10 14c-3 0-4 3-3 6s4 3 6 2" opacity=".8" />
          <path d="M22 12c3 0 4 3 3 6s-4 3-6 2" opacity=".8" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={cn("font-display text-[15px] font-extrabold tracking-tight", dark ? "text-white" : "text-navy-900")}>
          IFMSAS <span className="text-aqua-500">ANATOMY LAB</span>
        </div>
        <div className={cn("text-[11px] font-medium tracking-wide", dark ? "text-cyan-200/80" : "text-navy-500")}>Plateforme pédagogique interactive · IFMSAS</div>
      </div>
    </div>
  );
}
