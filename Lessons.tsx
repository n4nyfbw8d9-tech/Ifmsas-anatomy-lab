import { useEffect, useMemo, useState } from "react";
import { Diagram2D } from "../components/Diagram2D";
import { Bar, Icon, Pill } from "../components/ui";
import { GLOSSARY, ROOTS } from "../data/glossary";
import { LESSONS, type Block, type Lesson } from "../data/lessons";
import { ORGANS, type OrganId } from "../data/organs";
import { useNav } from "../store/nav";
import { useProgress } from "../store/progress";
import { cn } from "../utils/cn";

/* ---------- interactive blocks ---------- */
const WALL = [
  { name: "Lumière", color: "#fdf2f0", desc: "Cavité du tube où circulent les aliments, le chyme puis les résidus." },
  { name: "Muqueuse", color: "#f2a7a7", desc: "Épithélium de revêtement (sécrétion, absorption), chorion et fine couche musculaire. Elle porte les villosités dans l’intestin grêle." },
  { name: "Sous-muqueuse", color: "#f7d9b5", desc: "Tissu conjonctif riche en vaisseaux sanguins, lymphatiques et en nerfs (plexus sous-muqueux)." },
  { name: "Musculeuse", color: "#c9625f", desc: "Deux couches de muscle lisse : circulaire interne et longitudinale externe. Entre les deux, le plexus myentérique commande le péristaltisme." },
  { name: "Séreuse (péritoine) / adventice", color: "#f5e6a8", desc: "Enveloppe externe : le péritoine pour les organes intrapéritonéaux ; une adventice (tissu conjonctif) pour l’œsophage et les organes rétropéritonéaux." },
];

function WallBlock() {
  const [i, setI] = useState(1);
  return (
    <div className="my-5 grid gap-4 rounded-2xl border border-navy-100 bg-white p-4 md:grid-cols-[1fr_1.1fr]">
      <svg viewBox="0 0 300 250" className="w-full" role="img" aria-label="Couches de la paroi digestive">
        {WALL.map((w, k) => {
          const y = 10 + k * 46;
          const h = k === 0 ? 40 : k === 3 ? 62 : 40;
          const yy = k <= 3 ? y : y + 22;
          return (
            <g key={w.name} onClick={() => setI(k)} style={{ cursor: "pointer" }} opacity={i === k ? 1 : 0.7}>
              <rect x={10} y={yy} width={280} height={h} rx={8} fill={w.color} stroke={i === k ? "#0d948f" : "#8aaed8"} strokeWidth={i === k ? 3 : 1} />
              {k === 1 && Array.from({ length: 9 }).map((_, v) => <path key={v} d={`M${34 + v * 29} ${yy} q6 -16 12 0`} fill="#f2a7a7" stroke="#d98080" />)}
              {k === 3 && <><line x1={20} x2={280} y1={yy + 20} y2={yy + 20} stroke="#8c3b39" strokeDasharray="2 4" /><text x={150} y={yy + 14} textAnchor="middle" fontSize="9" fill="#fff">circulaire interne</text><text x={150} y={yy + 40} textAnchor="middle" fontSize="9" fill="#fff">longitudinale externe</text></>}
              <text x={150} y={yy + h / 2 + (k === 3 ? 20 : 4)} textAnchor="middle" fontSize="12" fontWeight="700" fill={k === 3 ? "#fff" : "#0d2a50"} opacity={k === 3 ? 0 : 1}>{w.name}</text>
            </g>
          );
        })}
      </svg>
      <div>
        <div className="flex flex-wrap gap-1.5">
          {WALL.map((w, k) => (
            <button key={w.name} onClick={() => setI(k)} className={cn("rounded-full px-3 py-1 text-xs font-bold transition", i === k ? "bg-navy-800 text-white" : "bg-navy-50 text-navy-700 hover:bg-navy-100")}>{w.name}</button>
          ))}
        </div>
        <h4 className="mt-3 font-display text-lg font-bold text-navy-900">{WALL[i].name}</h4>
        <p className="mt-1 text-sm leading-relaxed text-navy-700">{WALL[i].desc}</p>
        <p className="mt-3 text-xs text-navy-500">Cliquez sur une couche pour afficher sa description.</p>
      </div>
    </div>
  );
}

function VillusBlock() {
  const [mode, setMode] = useState<"tous" | "sucres" | "lipides">("tous");
  const micro = Array.from({ length: 22 }).map((_, k) => 70 + k * 10);
  const sugar = mode !== "lipides";
  const lipid = mode !== "sucres";
  return (
    <div className="my-5 rounded-2xl border border-navy-100 bg-gradient-to-b from-white to-navy-50 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-500">Coupe schématique d’une villosité</p>
        <div className="ml-auto flex rounded-xl bg-navy-100 p-0.5">
          {(["tous", "sucres", "lipides"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={cn("rounded-lg px-3 py-1 text-xs font-bold capitalize", mode === m ? "bg-white text-navy-900 shadow" : "text-navy-500")}>{m === "sucres" ? "Sucres / acides aminés" : m}</button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 660 340" className="mx-auto w-full max-w-3xl" role="img" aria-label="Villosité intestinale">
        <rect x="0" y="0" width="660" height="340" rx="16" fill="#fff7ee" opacity="0.5" />
        <text x="60" y="30" fontSize="12" fontWeight="700" fill="#b07a2a">Lumière intestinale (chyme)</text>
        <path d="M180 300 L180 95 C180 30 300 30 300 95 L300 300 Z" fill="#f4b6b6" stroke="#c76a6a" strokeWidth="5" />
        {micro.map((y) => (
          <g key={y} stroke="#8c3b39" strokeWidth="1.6">
            <line x1="180" y1={y + 10} x2="171" y2={y + 10} />
            <line x1="300" y1={y + 10} x2="309" y2={y + 10} />
          </g>
        ))}
        {Array.from({ length: 9 }).map((_, k) => {
          const a = Math.PI + (k / 8) * Math.PI;
          return <line key={k} x1={240 + Math.cos(a) * 60} y1={95 + Math.sin(a) * 62} x2={240 + Math.cos(a) * 69} y2={95 + Math.sin(a) * 72} stroke="#8c3b39" strokeWidth="1.6" />;
        })}
        <path d="M240 70 L240 300" stroke="#f5d442" strokeWidth="20" strokeLinecap="round" opacity={lipid ? 1 : 0.35} />
        <path d="M205 300 L205 110 Q222 70 240 110" fill="none" stroke="#e5484d" strokeWidth="5" opacity={sugar ? 1 : 0.35} />
        <path d="M275 300 L275 110 Q258 70 240 110" fill="none" stroke="#3b6fd8" strokeWidth="5" opacity={sugar ? 1 : 0.35} />
        {[140, 170, 200, 230].map((y) => <path key={y} d={`M205 ${y} Q240 ${y - 10} 275 ${y}`} fill="none" stroke="#9b6fd8" strokeWidth="2" opacity={sugar ? 0.9 : 0.25} />)}
        <ellipse cx="178" cy="170" rx="7" ry="11" fill="#d7efff" stroke="#6aa6d4" />
        <path d="M150 300 L150 335 M330 300 L330 335" stroke="#c76a6a" strokeWidth="3" />
        {sugar && [0, 1, 2].map((k) => (
          <circle key={`s${k}`} r="5" fill="#22d3ee" stroke="#fff" strokeWidth="1.5">
            <animateMotion dur="3s" begin={`${k}s`} repeatCount="indefinite" path={`M120 ${150 + k * 35} L200 ${160 + k * 35}`} />
          </circle>
        ))}
        {lipid && [0, 1, 2].map((k) => (
          <circle key={`l${k}`} r="5.5" fill="#fbbf24" stroke="#fff" strokeWidth="1.5">
            <animateMotion dur="3.4s" begin={`${k * 1.1}s`} repeatCount="indefinite" path={`M120 ${90 + k * 40} L238 ${120 + k * 40} L240 70`} />
          </circle>
        ))}
        {[
          ["Microvillosités (bordure en brosse)", 312, 120, 360, 100],
          ["Entérocyte", 300, 190, 360, 170],
          ["Capillaires sanguins → veine porte", 275, 250, 340, 245],
          ["Chylifère → lymphe (lipides)", 242, 280, 340, 285],
          ["Cellule caliciforme", 171, 170, 14, 205],
        ].map(([t, x, y, tx, ty]) => (
          <g key={String(t)}>
            <line x1={Number(x)} y1={Number(y)} x2={Number(tx) - 4} y2={Number(ty) - 3} stroke="#0d948f" strokeWidth="1" />
            <circle cx={Number(x)} cy={Number(y)} r="2.5" fill="#0d948f" />
            <text x={Number(tx)} y={Number(ty)} fontSize="11" fontWeight="700" fill="#0d2a50">{String(t)}</text>
          </g>
        ))}
        <text x="20" y="325" fontSize="10" fill="#0d2a50">Cryptes de Lieberkühn à la base</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-navy-700">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-cyan-400" /> glucose, acides aminés</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amber-400" /> lipides (chylomicrons)</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-red-500" /> artériole</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-blue-600" /> veinule</span>
      </div>
    </div>
  );
}

const CHAINS = [
  { name: "Glucides", color: "#2dd4cf", steps: [
    { k: "n", t: "Amidon", d: "Polysaccharide des féculents (pain, riz, pomme de terre)." },
    { k: "e", t: "Amylase salivaire", d: "Bouche : début de l’hydrolyse de l’amidon." },
    { k: "e", t: "Amylase pancréatique", d: "Duodénum : poursuit l’hydrolyse." },
    { k: "n", t: "Maltose et dextrines", d: "Petits sucres (disaccharides et oligosaccharides)." },
    { k: "e", t: "Maltase, saccharase, lactase", d: "Bordure en brosse : coupent les disaccharides." },
    { k: "n", t: "Glucose, fructose, galactose", d: "Monosaccharides : forme absorbable." },
  ] },
  { name: "Protéines", color: "#f472b6", steps: [
    { k: "n", t: "Protéines", d: "Longues chaînes d’acides aminés (viande, œufs, légumineuses)." },
    { k: "e", t: "Pepsine (+ HCl)", d: "Estomac : coupe les protéines en peptides." },
    { k: "n", t: "Gros peptides", d: "Chaînes plus courtes." },
    { k: "e", t: "Trypsine, chymotrypsine", d: "Duodénum : protéases pancréatiques." },
    { k: "e", t: "Carboxypeptidases, peptidases", d: "Pancréas et bordure en brosse." },
    { k: "n", t: "Acides aminés (et di/tripeptides)", d: "Forme absorbable." },
  ] },
  { name: "Lipides", color: "#fbbf24", steps: [
    { k: "n", t: "Triglycérides (grosses gouttes)", d: "Graisses alimentaires, insolubles dans l’eau." },
    { k: "e", t: "Sels biliaires (bile)", d: "Duodénum : émulsification, pas d’enzyme." },
    { k: "n", t: "Fines gouttelettes", d: "Grande surface de contact pour la lipase." },
    { k: "e", t: "Lipase pancréatique + colipase", d: "Hydrolyse des triglycérides." },
    { k: "n", t: "Acides gras + monoglycérides", d: "Forme absorbable, sous forme de micelles." },
  ] },
];

function ChainsBlock() {
  const [c, setC] = useState(0);
  const [active, setActive] = useState(-1);
  const [anim, setAnim] = useState(false);
  const chain = CHAINS[c];
  useEffect(() => {
    if (!anim) return;
    let i = -1;
    const id = setInterval(() => {
      i++;
      if (i >= chain.steps.length) {
        clearInterval(id);
        setAnim(false);
        return;
      }
      setActive(i);
    }, 1300);
    return () => clearInterval(id);
  }, [anim, chain]);
  return (
    <div className="my-5 rounded-2xl border border-navy-100 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        {CHAINS.map((x, i) => (
          <button key={x.name} onClick={() => { setC(i); setActive(-1); setAnim(false); }} className={cn("rounded-full px-4 py-1.5 text-sm font-bold transition", c === i ? "text-navy-950 shadow" : "bg-navy-50 text-navy-600 hover:bg-navy-100")} style={c === i ? { background: x.color } : undefined}>{x.name}</button>
        ))}
        <button onClick={() => { setActive(-1); setAnim(true); }} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-700"><Icon name="play" className="h-3.5 w-3.5" /> Animer</button>
      </div>
      <ol className="mt-4 flex flex-wrap items-stretch gap-2">
        {chain.steps.map((s, i) => (
          <li key={i} className="flex items-center gap-2">
            <button onClick={() => setActive(i)} className={cn("rounded-xl border px-3 py-2 text-left text-[13px] font-bold transition", s.k === "e" ? "border-dashed bg-navy-900 text-aqua-200" : "bg-white text-navy-900", active === i ? "scale-105 ring-4 ring-aqua-300/60" : "", active >= i ? "opacity-100" : active === -1 ? "opacity-100" : "opacity-45")} style={s.k === "n" ? { borderColor: chain.color } : undefined}>
              {s.k === "e" && <span className="mr-1 text-[10px] uppercase tracking-wider text-aqua-300/80">enzyme · </span>}{s.t}
            </button>
            {i < chain.steps.length - 1 && <Icon name="arrowRight" className="h-4 w-4 text-navy-300" />}
          </li>
        ))}
      </ol>
      <p className="mt-3 min-h-[2.5rem] rounded-xl bg-navy-50 px-3 py-2 text-sm text-navy-700">{active >= 0 ? chain.steps[active].d : "Cliquez sur une étape ou lancez l’animation pour suivre la dégradation pas à pas."}</p>
    </div>
  );
}

function GlossaryBlock() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Tous");
  const cats = ["Tous", ...Array.from(new Set(GLOSSARY.map((g) => g.cat)))];
  const list = GLOSSARY.filter((g) => (cat === "Tous" || g.cat === cat) && (g.terme + g.def).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="my-5 rounded-2xl border border-navy-100 bg-white p-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Icon name="search" className="absolute left-3 top-2.5 h-4 w-4 text-navy-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un terme…" aria-label="Rechercher un terme" className="w-full rounded-xl border border-navy-100 bg-navy-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-aqua-400 focus:bg-white" />
        </div>
        <div className="flex flex-wrap gap-1">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("rounded-full px-3 py-1.5 text-xs font-bold", cat === c ? "bg-navy-800 text-white" : "bg-navy-50 text-navy-600 hover:bg-navy-100")}>{c}</button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs text-navy-500">{list.length} terme{list.length > 1 ? "s" : ""}</p>
      <dl className="mt-1 grid max-h-[460px] gap-2 overflow-y-auto pr-1 thin-scroll sm:grid-cols-2">
        {list.map((g) => (
          <div key={g.terme} className="rounded-xl border border-navy-100 p-3">
            <dt className="flex items-center justify-between gap-2 font-display text-sm font-bold text-navy-900">{g.terme}<Pill className="bg-aqua-100 text-aqua-700">{g.cat}</Pill></dt>
            <dd className="mt-1 text-[13px] leading-relaxed text-navy-700">{g.def}</dd>
          </div>
        ))}
        {!list.length && <p className="col-span-full py-6 text-center text-sm text-navy-500">Aucun résultat.</p>}
      </dl>
    </div>
  );
}

function RootsBlock() {
  return (
    <div className="my-5 overflow-x-auto rounded-2xl border border-navy-100 bg-white">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-navy-800 text-white"><tr><th className="px-4 py-2.5">Racine / suffixe</th><th className="px-4 py-2.5">Sens</th><th className="px-4 py-2.5">Exemple</th></tr></thead>
        <tbody>
          {ROOTS.map((r, i) => (
            <tr key={r.racine} className={i % 2 ? "bg-navy-50/60" : ""}><td className="px-4 py-2 font-bold text-aqua-700">{r.racine}</td><td className="px-4 py-2">{r.sens}</td><td className="px-4 py-2 text-navy-700">{r.exemple}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DiagramBlock({ organ }: { organ?: OrganId }) {
  const [sel, setSel] = useState<OrganId | null>(organ ?? null);
  return (
    <div className="my-5 grid gap-4 rounded-2xl border border-navy-100 bg-gradient-to-b from-white to-navy-50 p-3 md:grid-cols-[1fr_300px]">
      <Diagram2D crop={organ} selected={organ ? undefined : sel} onSelect={organ ? undefined : setSel} className={organ ? "h-64 w-full" : "h-[460px] w-full"} />
      <div className="self-center rounded-xl bg-white p-4 text-sm shadow-sm">
        {organ ? (
          <><p className="font-display text-base font-bold text-navy-900">{ORGANS[organ].name}</p><p className="mt-1 text-navy-700">{ORGANS[organ].fonction}</p></>
        ) : sel ? (
          <><p className="font-display text-base font-bold text-navy-900">{ORGANS[sel].name}</p><p className="mt-1 text-navy-700">{ORGANS[sel].fonction}</p></>
        ) : (
          <p className="text-navy-600">Cliquez sur un organe du schéma pour lire sa fonction principale.</p>
        )}
      </div>
    </div>
  );
}

function RenderBlock({ b }: { b: Block }) {
  switch (b.t) {
    case "h": return <h3 className="mb-2 mt-7 font-display text-xl font-extrabold text-navy-900">{b.text}</h3>;
    case "p": return <p className="my-3 text-[15px] leading-relaxed text-navy-800">{b.text}</p>;
    case "ul": return <ul className="my-3 space-y-2">{b.items.map((it) => <li key={it} className="flex gap-2.5 text-[15px] leading-relaxed text-navy-800"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-500" />{it}</li>)}</ul>;
    case "table": return (
      <div className="my-4 overflow-x-auto rounded-2xl border border-navy-100 bg-white thin-scroll">
        <table className="w-full min-w-[560px] text-left text-[13.5px]">
          <thead className="bg-navy-800 text-white"><tr>{b.head.map((h) => <th key={h} className="px-4 py-2.5 font-bold">{h}</th>)}</tr></thead>
          <tbody>{b.rows.map((r, i) => <tr key={i} className={i % 2 ? "bg-navy-50/60" : ""}>{r.map((c, j) => <td key={j} className={cn("px-4 py-2.5 align-top", j === 0 && "font-bold text-navy-900")}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
    case "callout": {
      const tone = { info: "border-sky-200 bg-sky-50 text-sky-900", tip: "border-aqua-200 bg-aqua-50 text-teal-900", warn: "border-amber-200 bg-amber-50 text-amber-900" }[b.tone];
      return <div className={cn("my-4 rounded-2xl border p-4", tone)}><p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"><Icon name={b.tone === "warn" ? "alert" : "info"} className="h-4 w-4" />{b.title}</p><p className="mt-1 text-[14px] leading-relaxed">{b.text}</p></div>;
    }
    case "wall": return <WallBlock />;
    case "villus": return <VillusBlock />;
    case "chains": return <ChainsBlock />;
    case "glossary": return <GlossaryBlock />;
    case "roots": return <RootsBlock />;
    case "diagram": return <DiagramBlock organ={b.organ} />;
  }
}

/* ---------- page ---------- */
export default function Lessons() {
  const { params, go } = useNav();
  const { p, toggleLesson, stats } = useProgress();
  const [openId, setOpenId] = useState<string | null>(params.lesson ?? null);
  const lesson: Lesson | undefined = useMemo(() => LESSONS.find((l) => l.id === openId), [openId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [openId]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-600">Modules d’apprentissage</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">Les 7 leçons du système digestif</h1>
        <div className="mt-4 max-w-md">
          <div className="mb-1 flex justify-between text-xs font-semibold text-navy-600"><span>Progression</span><span>{p.lessons.length}/{LESSONS.length} terminées</span></div>
          <Bar value={stats.lessonsPct * 100} />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LESSONS.map((l) => {
            const done = p.lessons.includes(l.id);
            return (
              <button key={l.id} onClick={() => setOpenId(l.id)} className="group relative flex flex-col rounded-2xl border border-navy-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-aqua-300 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-600 font-display text-lg font-extrabold text-aqua-300">{l.num}</span>
                  {done ? <Pill className="bg-emerald-100 text-emerald-700"><Icon name="check" className="h-3.5 w-3.5" /> Terminée</Pill> : <Pill className="bg-navy-50 text-navy-600"><Icon name="clock" className="h-3.5 w-3.5" /> {l.minutes} min</Pill>}
                </div>
                <h2 className="mt-4 font-display text-lg font-bold leading-snug text-navy-900">{l.title}</h2>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-navy-600">{l.subtitle}</p>
                <div className="mt-4 flex items-center justify-between"><Pill className="bg-aqua-100 text-aqua-700">{l.level}</Pill><span className="inline-flex items-center gap-1 text-sm font-semibold text-aqua-600">Ouvrir <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-1" /></span></div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  const next = LESSONS[idx + 1];
  const done = p.lessons.includes(lesson.id);
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <button onClick={() => setOpenId(null)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 hover:text-navy-900"><Icon name="prev" className="h-4 w-4" /> Toutes les leçons</button>
      <header className="stage-dark relative overflow-hidden rounded-3xl p-6 text-white sm:p-9">
        <div className="grid-bg absolute inset-0 opacity-50" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2"><Pill className="bg-white/10 text-cyan-100">Leçon {lesson.num} / {LESSONS.length}</Pill><Pill className="bg-aqua-400/20 text-aqua-200">{lesson.level}</Pill><Pill className="bg-white/10 text-cyan-100"><Icon name="clock" className="h-3.5 w-3.5" />{lesson.minutes} min</Pill></div>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{lesson.title}</h1>
          <p className="mt-2 max-w-2xl text-cyan-50/80">{lesson.subtitle}</p>
          <div className="mt-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-aqua-300">Objectifs</p>
            <ul className="mt-2 space-y-1.5 text-sm text-cyan-50/90">{lesson.objectifs.map((o) => <li key={o} className="flex gap-2"><Icon name="check" className="mt-0.5 h-4 w-4 text-aqua-300" />{o}</li>)}</ul>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={() => go("lab", { organ: lesson.organs[0] })} className="inline-flex items-center gap-2 rounded-xl bg-aqua-400 px-4 py-2.5 text-sm font-bold text-navy-950 hover:bg-aqua-300"><Icon name="cube" className="h-4 w-4" /> Voir en 3D</button>
            <button onClick={() => go("quiz")} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/20"><Icon name="quiz" className="h-4 w-4" /> S’entraîner</button>
          </div>
        </div>
      </header>

      <div className="mt-6">{lesson.blocks.map((b, i) => <RenderBlock key={i} b={b} />)}</div>

      <section className="mt-8 rounded-3xl border-2 border-aqua-300 bg-aqua-50 p-5">
        <h3 className="flex items-center gap-2 font-display text-lg font-extrabold text-teal-900"><Icon name="star" /> À retenir</h3>
        <ul className="mt-2 space-y-2">{lesson.retenir.map((r) => <li key={r} className="flex gap-2.5 text-[15px] font-medium text-navy-900"><Icon name="check" className="mt-0.5 h-4 w-4 text-aqua-600" />{r}</li>)}</ul>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => toggleLesson(lesson.id)} className={cn("inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition", done ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" : "bg-navy-800 text-white hover:bg-navy-700")}>
          <Icon name="check" /> {done ? "Leçon terminée (annuler)" : "Marquer comme terminée"}
        </button>
        {next && <button onClick={() => { toggleLesson(lesson.id, true); setOpenId(next.id); }} className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-5 py-3 text-sm font-bold text-navy-800 hover:bg-navy-50">Leçon suivante : {next.title} <Icon name="arrowRight" className="h-4 w-4" /></button>}
      </div>
    </div>
  );
}
