import { useMemo } from "react";
import { DIAGRAM, DIAGRAM_BODY, DIAGRAM_ORDER } from "../data/diagram";
import { ORGANS, type OrganId } from "../data/organs";

export interface BadgeSpec {
  n: number;
  state?: "idle" | "active" | "correct" | "wrong";
}
interface Props {
  selected?: OrganId | null;
  onSelect?: (id: OrganId) => void;
  hidden?: OrganId[];
  labels?: boolean;
  badges?: Partial<Record<OrganId, BadgeSpec>>;
  crop?: OrganId;
  className?: string;
  dark?: boolean;
  animateFlow?: boolean;
}

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

export function Diagram2D({ selected, onSelect, hidden = [], labels = true, badges, crop, className, dark, animateFlow }: Props) {
  const vb = crop ? DIAGRAM[crop].crop : labels ? "-70 0 540 640" : "40 0 320 640";
  const hiddenSet = useMemo(() => new Set(hidden), [hidden]);
  const focus = crop ?? selected ?? null;
  const flowPath =
    "M200 70 L200 150 C200 190 202 225 216 266 C240 280 262 300 266 330 C262 360 230 374 196 358 C170 352 155 380 160 430 C175 448 232 444 248 410 C262 440 272 460 272 476";

  return (
    <svg viewBox={vb} className={className} role="img" aria-label="Diagramme anatomique 2D du système digestif" style={{ touchAction: "manipulation" }}>
      <defs>
        <linearGradient id="bodyfade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dark ? "#12345f" : "#e6f0fa"} />
          <stop offset="0.8" stopColor={dark ? "#0d2a50" : "#f2f7fc"} />
          <stop offset="1" stopColor={dark ? "#081c38" : "#ffffff"} />
        </linearGradient>
        <filter id="glow2d" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path d={DIAGRAM_BODY.torso} fill="url(#bodyfade)" stroke={dark ? "#2dd4cf" : "#8aaed8"} strokeWidth="1.5" strokeOpacity="0.7" />
      <path d={DIAGRAM_BODY.head} fill="url(#bodyfade)" stroke={dark ? "#2dd4cf" : "#8aaed8"} strokeWidth="1.5" strokeOpacity="0.7" />
      <path d={DIAGRAM_BODY.lungL} fill="#9ccfe8" fillOpacity="0.22" stroke="#6fb3d6" strokeDasharray="4 3" strokeOpacity="0.5" />
      <path d={DIAGRAM_BODY.lungR} fill="#9ccfe8" fillOpacity="0.22" stroke="#6fb3d6" strokeDasharray="4 3" strokeOpacity="0.5" />

      {DIAGRAM_ORDER.map((id) => {
        if (hiddenSet.has(id)) return null;
        const o = DIAGRAM[id];
        const org = ORGANS[id];
        const isSel = focus === id;
        const dim = focus !== null && !isSel;
        return (
          <g
            key={id}
            opacity={dim ? 0.22 : 1}
            style={{ cursor: onSelect ? "pointer" : "default", transition: "opacity .3s" }}
            onClick={() => onSelect?.(id)}
            filter={isSel ? "url(#glow2d)" : undefined}
            role={onSelect ? "button" : undefined}
            aria-label={org.name}
          >
            {o.hit && <circle cx={o.anchor[0]} cy={o.anchor[1]} r={o.hit} fill="transparent" />}
            {o.els.map((el, i) => {
              if (el.tube && !el.fill) {
                const w = el.sw ?? 10;
                return (
                  <g key={i}>
                    {!el.stroke && <path d={el.d} fill="none" stroke={shade(org.color, 0.62)} strokeWidth={w + 3} strokeLinecap="round" strokeLinejoin="round" />}
                    <path d={el.d} fill="none" stroke={el.stroke ?? org.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                );
              }
              return (
                <path
                  key={i}
                  d={el.d}
                  fill={el.fill ?? org.color}
                  stroke={el.stroke ?? shade(org.color, 0.6)}
                  strokeWidth={el.sw ?? 1.8}
                  strokeLinejoin="round"
                />
              );
            })}
            {isSel && !crop && (
              <circle cx={o.anchor[0]} cy={o.anchor[1]} r="6" fill="none" stroke="#2dd4cf" strokeWidth="2">
                <animate attributeName="r" values="5;16;5" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0;1" dur="1.8s" repeatCount="indefinite" />
              </circle>
            )}
          </g>
        );
      })}

      {animateFlow && !crop && (
        <path d={flowPath} fill="none" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 18" style={{ animation: "flow-dash 1.2s linear infinite" }} />
      )}

      {labels && !crop && !badges &&
        DIAGRAM_ORDER.map((id) => {
          if (hiddenSet.has(id)) return null;
          const o = DIAGRAM[id];
          const L = o.label;
          const left = L.side === "l";
          const x = left ? -64 : 464;
          const ex = left ? 50 : 350;
          const isSel = selected === id;
          return (
            <g key={`l${id}`} onClick={() => onSelect?.(id)} style={{ cursor: onSelect ? "pointer" : "default" }}>
              <polyline points={`${o.anchor[0]},${o.anchor[1]} ${ex + (left ? 16 : -16)},${L.y} ${ex},${L.y}`} fill="none" stroke={isSel ? "#14b8b0" : dark ? "#67e8f9" : "#5b86bd"} strokeWidth={isSel ? 1.8 : 1} strokeOpacity={isSel ? 1 : 0.65} />
              <circle cx={o.anchor[0]} cy={o.anchor[1]} r="3" fill={isSel ? "#14b8b0" : dark ? "#67e8f9" : "#173a66"} stroke="#fff" strokeWidth="1" />
              <text
                x={x}
                y={L.y + 4}
                textAnchor={left ? "start" : "end"}
                fontSize="12.5"
                fontWeight={isSel ? 700 : 600}
                fill={isSel ? "#0d948f" : dark ? "#d6f6ff" : "#0d2a50"}
                style={{ paintOrder: "stroke", stroke: dark ? "#06142a" : "#fff", strokeWidth: 3 }}
              >
                {ORGANS[id].name}
              </text>
            </g>
          );
        })}

      {crop &&
        DIAGRAM[crop].parts.map((p) => (
          <g key={p.label} pointerEvents="none">
            <polyline points={`${p.x},${p.y} ${p.lx + (p.a === "end" ? 4 : -4)},${p.ly - 3}`} fill="none" stroke="#0d948f" strokeWidth="0.9" />
            <circle cx={p.x} cy={p.y} r="2.4" fill="#fff" stroke="#0d948f" strokeWidth="1.2" />
            <text
              x={p.lx}
              y={p.ly}
              textAnchor={p.a ?? "start"}
              fontSize="10.5"
              fontWeight="700"
              fill="#0d2a50"
              style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 3.2 }}
            >
              {p.label}
            </text>
          </g>
        ))}

      {badges &&
        (Object.keys(badges) as OrganId[]).map((id) => {
          const b = badges[id]!;
          const o = DIAGRAM[id];
          const col = b.state === "correct" ? "#34d399" : b.state === "wrong" ? "#fb7185" : b.state === "active" ? "#fbbf24" : "#0d2a50";
          return (
            <g key={`b${id}`} onClick={() => onSelect?.(id)} style={{ cursor: onSelect ? "pointer" : "default" }}>
              <circle cx={o.anchor[0]} cy={o.anchor[1]} r="11" fill={col} stroke="#fff" strokeWidth="2" />
              <text x={o.anchor[0]} y={o.anchor[1] + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill={b.state === "idle" || !b.state ? "#fff" : "#06142a"}>
                {b.n}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
