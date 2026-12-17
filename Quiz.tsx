import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Viewer3D } from "../components/Viewer3D";
import { Diagram2D, type BadgeSpec } from "../components/Diagram2D";
import { Icon, ProgressRing, Pill } from "../components/ui";
import { ORGANS, type OrganId } from "../data/organs";
import { DRAG_SETS, LABEL_SETS, LEVELS, QCMS, VFS, type Level, type Question } from "../data/quiz";
import { LESSONS } from "../data/lessons";
import type { MarkerSpec } from "../three/AnatomyScene";
import { useNav } from "../store/nav";
import { useProgress } from "../store/progress";
import { cn } from "../utils/cn";

type Mode = "qcm" | "vf" | "label" | "drag" | "exam";
const shuffle = <T,>(a: T[]) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
const MODE_LABEL: Record<Mode, string> = { qcm: "QCM", vf: "Vrai / Faux", label: "Étiquettes 3D", drag: "Glisser-déposer", exam: "Examen final" };

interface Detail {
  label: string;
  ok: boolean;
  correct?: string;
  exp?: string;
}

/* ---------- result screen ---------- */
function Result({ mode, level, score, total, details, onRetry, onMenu }: { mode: Mode; level: Level; score: number; total: number; details: Detail[]; onRetry: () => void; onMenu: () => void }) {
  const { go } = useNav();
  const pct = total ? Math.round((score / total) * 100) : 0;
  const mention = pct >= 90 ? "Excellent" : pct >= 75 ? "Très bien" : pct >= 60 ? "Bien" : pct >= 50 ? "Passable" : "À revoir";
  const wrong = details.filter((d) => !d.ok);
  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 p-7 text-center text-white shadow-xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-300">{MODE_LABEL[mode]} · {level}</p>
        <div className="mt-4 flex justify-center"><ProgressRing value={pct} size={150} stroke={12} dark label={<><span className="block font-display text-4xl font-extrabold">{score}/{total}</span><span className="text-xs text-cyan-100/70">{pct} %</span></>} /></div>
        <p className="mt-4 font-display text-2xl font-extrabold">{mention}</p>
        <p className="mt-1 text-sm text-cyan-100/80">{wrong.length === 0 ? "Aucune erreur : parfait !" : `${wrong.length} réponse${wrong.length > 1 ? "s" : ""} à revoir ci-dessous.`}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button onClick={onRetry} className="rounded-xl bg-aqua-400 px-5 py-2.5 text-sm font-bold text-navy-950 hover:bg-aqua-300">Recommencer</button>
          <button onClick={onMenu} className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/20">Autre épreuve</button>
          <button onClick={() => go("dashboard")} className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/20">Tableau de bord</button>
        </div>
      </div>
      {wrong.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="font-display text-lg font-bold text-navy-900">Corrections</h3>
          {wrong.map((d, i) => (
            <div key={i} className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
              <p className="text-sm font-bold text-navy-900">{d.label}</p>
              {d.correct && <p className="mt-1 text-sm text-emerald-700"><strong>Bonne réponse :</strong> {d.correct}</p>}
              {d.exp && <p className="mt-1 text-[13px] text-navy-700">{d.exp}</p>}
            </div>
          ))}
          <button onClick={() => go("lessons", { lesson: LESSONS[0].id })} className="text-sm font-semibold text-aqua-700 underline">Revoir les leçons</button>
        </div>
      )}
    </div>
  );
}

/* ---------- QCM / VF / exam runner ---------- */
function QuestionRunner({ mode, level, onDone, onMenu }: { mode: Mode; level: Level; onDone: (score: number, total: number, details: Detail[], keys: { miss: string[]; ok: string[] }) => void; onMenu: () => void }) {
  const questions = useMemo<Question[]>(() => {
    const lv = LEVELS.indexOf(level);
    const pool = (list: Question[]) => list.filter((q) => (mode === "exam" ? LEVELS.indexOf(q.level) <= lv : q.level === level));
    const prep = (q: Question): Question => {
      if (q.kind !== "qcm") return q;
      const idx = shuffle(q.options.map((_, i) => i));
      return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
    };
    if (mode === "qcm") return shuffle(pool(QCMS)).map(prep);
    if (mode === "vf") return shuffle(pool(VFS)).map(prep);
    return shuffle([...shuffle(pool(QCMS)).slice(0, 6), ...shuffle(pool(VFS)).slice(0, 4)]).map(prep);
  }, [mode, level]);

  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | boolean | null>(null);
  const [res, setRes] = useState<{ q: Question; ok: boolean; given: string }[]>([]);
  const q = questions[i];
  const answered = picked !== null;
  const isOk = q.kind === "qcm" ? picked === q.answer : picked === q.answer;

  const choose = useCallback(
    (v: number | boolean) => {
      if (picked !== null) return;
      setPicked(v);
    },
    [picked],
  );
  const next = useCallback(() => {
    if (picked === null) return;
    const ok = q.kind === "qcm" ? picked === q.answer : picked === q.answer;
    const given = q.kind === "qcm" ? q.options[picked as number] : picked ? "Vrai" : "Faux";
    const nr = [...res, { q, ok, given }];
    if (i + 1 >= questions.length) {
      const details: Detail[] = nr.map((r) => ({
        label: r.q.q,
        ok: r.ok,
        correct: r.q.kind === "qcm" ? r.q.options[r.q.answer] : r.q.answer ? "Vrai" : "Faux",
        exp: r.q.exp,
      }));
      onDone(nr.filter((r) => r.ok).length, nr.length, details, { miss: nr.filter((r) => !r.ok).map((r) => `q:${r.q.id}`), ok: nr.filter((r) => r.ok).map((r) => `q:${r.q.id}`) });
    } else {
      setRes(nr);
      setI(i + 1);
      setPicked(null);
    }
  }, [picked, q, res, i, questions.length, onDone]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Enter" && answered) next();
      if (q.kind === "qcm" && ["1", "2", "3", "4"].includes(e.key)) choose(+e.key - 1);
      if (q.kind === "vf" && (e.key === "v" || e.key === "V")) choose(true);
      if (q.kind === "vf" && (e.key === "f" || e.key === "F")) choose(false);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [answered, next, choose, q]);

  const score = res.filter((r) => r.ok).length;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between text-sm">
        <button onClick={onMenu} className="inline-flex items-center gap-1 font-semibold text-navy-600 hover:text-navy-900"><Icon name="prev" className="h-4 w-4" /> Quitter</button>
        <div className="flex items-center gap-2"><Pill className="bg-navy-100 text-navy-700">{MODE_LABEL[mode]} · {level}</Pill><Pill className="bg-emerald-100 text-emerald-700">Score {score}</Pill></div>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-navy-100"><div className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-sky-500 transition-all duration-500" style={{ width: `${((i + (answered ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <div key={q.id} className="animate-fade-up rounded-3xl border border-navy-100 bg-white p-5 shadow-lg sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-aqua-600">Question {i + 1} / {questions.length}</p>
        <h2 className="mt-2 font-display text-xl font-extrabold leading-snug text-navy-900 sm:text-2xl">{q.q}</h2>
        <div className="mt-6 grid gap-3">
          {q.kind === "qcm"
            ? q.options.map((o, k) => {
                const right = answered && k === q.answer;
                const bad = answered && picked === k && k !== q.answer;
                return (
                  <button key={k} onClick={() => choose(k)} disabled={answered} className={cn("flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-semibold transition", !answered && "border-navy-100 bg-white hover:border-aqua-400 hover:bg-aqua-50", right && "border-emerald-400 bg-emerald-50 text-emerald-900", bad && "border-rose-400 bg-rose-50 text-rose-900", answered && !right && !bad && "border-navy-100 opacity-60")}>
                    <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-extrabold", right ? "bg-emerald-500 text-white" : bad ? "bg-rose-500 text-white" : "bg-navy-100 text-navy-700")}>{right ? <Icon name="check" className="h-4 w-4" /> : bad ? <Icon name="x" className="h-4 w-4" /> : "ABCD"[k]}</span>
                    {o}
                  </button>
                );
              })
            : [true, false].map((v) => {
                const right = answered && v === q.answer;
                const bad = answered && picked === v && v !== q.answer;
                return (
                  <button key={String(v)} onClick={() => choose(v)} disabled={answered} className={cn("flex items-center justify-center gap-3 rounded-2xl border-2 px-4 py-4 text-lg font-extrabold transition", !answered && "border-navy-100 hover:border-aqua-400 hover:bg-aqua-50", right && "border-emerald-400 bg-emerald-50 text-emerald-900", bad && "border-rose-400 bg-rose-50 text-rose-900", answered && !right && !bad && "opacity-50 border-navy-100")}>
                    <Icon name={v ? "check" : "x"} />{v ? "Vrai" : "Faux"}
                  </button>
                );
              })}
        </div>
        {answered && (
          <div className={cn("mt-5 animate-fade-up rounded-2xl border p-4", isOk ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50")}>
            <p className={cn("flex items-center gap-2 font-display text-base font-extrabold", isOk ? "text-emerald-800" : "text-rose-800")}><Icon name={isOk ? "check" : "x"} />{isOk ? "Bonne réponse !" : "Réponse incorrecte"}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-navy-800">{q.exp}</p>
          </div>
        )}
        <div className="mt-6 flex items-center justify-between">
          <p className="hidden text-xs text-navy-400 sm:block">{q.kind === "qcm" ? "Astuce : touches 1 à 4, Entrée pour continuer" : "Astuce : touches V / F, Entrée pour continuer"}</p>
          <button onClick={next} disabled={!answered} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-navy-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-700 disabled:opacity-30">{i + 1 >= questions.length ? "Voir le résultat" : "Suivant"} <Icon name="arrowRight" className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3D labelling ---------- */
function Label3D({ level, onDone, onMenu }: { level: Level; onDone: (score: number, total: number, details: Detail[], keys: { miss: string[]; ok: string[] }) => void; onMenu: () => void }) {
  const organs = useMemo(() => shuffle(LABEL_SETS[level]), [level]);
  const names = useMemo(() => shuffle(organs), [organs]);
  const [state, setState] = useState<Partial<Record<OrganId, "correct" | "wrong">>>({});
  const [active, setActive] = useState<OrganId | null>(null);
  const [fb, setFb] = useState<{ ok: boolean; text: string } | null>(null);
  const [given, setGiven] = useState<Partial<Record<OrganId, OrganId>>>({});
  const done = Object.keys(state).length;
  const used = new Set(Object.keys(state) as OrganId[]);

  const pickMarker = useCallback((id: OrganId) => {
    if (!organs.includes(id)) return;
    setState((s) => {
      if (s[id]) return s;
      setActive(id);
      setFb(null);
      return s;
    });
  }, [organs]);

  const answer = (name: OrganId) => {
    if (!active) {
      setFb({ ok: false, text: "Sélectionnez d’abord un repère numéroté sur le modèle 3D (ou cliquez directement sur l’organe)." });
      return;
    }
    const ok = name === active;
    setState((s) => ({ ...s, [active]: ok ? "correct" : "wrong" }));
    setGiven((g) => ({ ...g, [active]: name }));
    const o = ORGANS[active];
    setFb({ ok, text: ok ? `Exact : ${o.name}. ${o.fonction}` : `Non. Le repère ${organs.indexOf(active) + 1} est ${o.name}. ${o.fonction}` });
    setActive(null);
  };

  useEffect(() => {
    if (done === organs.length) {
      const t = setTimeout(() => {
        const details: Detail[] = organs.map((id) => ({ label: `Repère ${organs.indexOf(id) + 1}`, ok: state[id] === "correct", correct: ORGANS[id].name, exp: state[id] === "wrong" ? `Vous avez répondu : ${ORGANS[given[id]!].name}. ${ORGANS[id].fonction}` : undefined }));
        onDone(details.filter((d) => d.ok).length, organs.length, details, { miss: organs.filter((o) => state[o] === "wrong").map((o) => `o:${o}`), ok: organs.filter((o) => state[o] === "correct").map((o) => `o:${o}`) });
      }, 1600);
      return () => clearTimeout(t);
    }
  }, [done, organs, state, given, onDone]);

  const markers = useMemo<MarkerSpec[]>(() => organs.map((id, i) => ({ id, num: i + 1, state: state[id] ?? (active === id ? "active" : "idle") })), [organs, state, active]);
  const badges = useMemo(() => {
    const b: Partial<Record<OrganId, BadgeSpec>> = {};
    markers.forEach((m) => (b[m.id] = { n: m.num, state: m.state }));
    return b;
  }, [markers]);
  const options = useMemo(() => ({ explode: 0.7, labels: "off" as const, showSkeleton: false, showContext: false, bodyOpacity: 0.45 }), []);

  return (
    <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="lg:col-span-2 flex items-center justify-between text-sm">
        <button onClick={onMenu} className="inline-flex items-center gap-1 font-semibold text-navy-600 hover:text-navy-900"><Icon name="prev" className="h-4 w-4" /> Quitter</button>
        <div className="flex gap-2"><Pill className="bg-navy-100 text-navy-700">Étiquettes 3D · {level}</Pill><Pill className="bg-emerald-100 text-emerald-700">{done}/{organs.length}</Pill></div>
      </div>
      <div className="stage-dark relative h-[56dvh] min-h-[360px] overflow-hidden rounded-3xl border border-navy-800 shadow-xl lg:h-[640px]">
        <Viewer3D className="absolute inset-0" options={options} markers={markers} onMarkerClick={pickMarker} selected={null} onSelect={(id) => id && pickMarker(id)} fallback={<Diagram2D dark badges={badges} onSelect={pickMarker} className="h-full w-full" />} />
        <p className="pointer-events-none absolute left-3 top-3 rounded-xl bg-navy-950/70 px-3 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-300/20 backdrop-blur">Faites tourner le modèle, puis cliquez sur un repère</p>
      </div>
      <div className="rounded-3xl border border-navy-100 bg-white p-4 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-navy-900">Nommez l’organe</h2>
        <p className="mt-1 text-sm text-navy-600">{active ? <>Repère <strong className="text-amber-600">n° {organs.indexOf(active) + 1}</strong> sélectionné : choisissez son nom.</> : "Cliquez sur un repère numéroté du modèle 3D."}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {names.map((n) => {
            const isUsed = used.has(n);
            return <button key={n} disabled={isUsed} onClick={() => answer(n)} className={cn("rounded-xl border-2 px-3 py-2 text-[13px] font-bold transition", isUsed ? "border-navy-100 bg-navy-50 text-navy-300 line-through" : "border-navy-200 bg-white text-navy-900 hover:border-aqua-400 hover:bg-aqua-50")}>{ORGANS[n].name}</button>;
          })}
        </div>
        {fb && <div className={cn("mt-4 animate-fade-up rounded-2xl border p-3 text-[13px] leading-relaxed", fb.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900")}>{fb.text}</div>}
      </div>
    </div>
  );
}

/* ---------- drag & drop ---------- */
function DragDrop({ level, onDone, onMenu }: { level: Level; onDone: (score: number, total: number, details: Detail[], keys: { miss: string[]; ok: string[] }) => void; onMenu: () => void }) {
  const zones = useMemo(() => shuffle(DRAG_SETS[level]), [level]);
  const pool0 = useMemo(() => shuffle(zones), [zones]);
  const [placed, setPlaced] = useState<Partial<Record<OrganId, OrganId>>>({});
  const [errors, setErrors] = useState<Partial<Record<OrganId, number>>>({});
  const [flash, setFlash] = useState<OrganId | null>(null);
  const [picked, setPicked] = useState<OrganId | null>(null);
  const [drag, setDrag] = useState<{ name: OrganId; x: number; y: number } | null>(null);
  const [fb, setFb] = useState<string | null>(null);
  const finished = useRef(false);
  const remaining = pool0.filter((n) => !Object.values(placed).includes(n));

  const drop = useCallback((zone: OrganId, name: OrganId) => {
    setPlaced((pl) => {
      if (pl[zone]) return pl;
      if (zone === name) {
        setFb(`✔ ${ORGANS[name].name} : ${ORGANS[name].fonction}`);
        return { ...pl, [zone]: name };
      }
      setErrors((e) => ({ ...e, [zone]: (e[zone] ?? 0) + 1 }));
      setFlash(zone);
      setTimeout(() => setFlash(null), 700);
      setFb(`✘ « ${ORGANS[name].name} » ne correspond pas au numéro ${zones.indexOf(zone) + 1}. Réessayez.`);
      return pl;
    });
    setPicked(null);
  }, [zones]);

  const chipDown = (e: React.PointerEvent, name: OrganId) => {
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    let moved = false;
    setDrag({ name, x: sx, y: sy });
    const move = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) moved = true;
      setDrag({ name, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (moved) {
        const z = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-zone]");
        if (z) drop(z.getAttribute("data-zone") as OrganId, name);
      } else setPicked((p) => (p === name ? null : name));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const count = Object.keys(placed).length;
  useEffect(() => {
    if (count === zones.length && !finished.current) {
      finished.current = true;
      const t = setTimeout(() => {
        const details: Detail[] = zones.map((z, i) => ({ label: `Numéro ${i + 1}`, ok: !errors[z], correct: ORGANS[z].name, exp: errors[z] ? `${errors[z]} erreur(s) avant la bonne réponse. ${ORGANS[z].fonction}` : undefined }));
        onDone(details.filter((d) => d.ok).length, zones.length, details, { miss: zones.filter((z) => errors[z]).map((z) => `o:${z}`), ok: zones.filter((z) => !errors[z]).map((z) => `o:${z}`) });
      }, 1500);
      return () => {
        clearTimeout(t);
        finished.current = false;
      };
    }
  }, [count, zones, errors, onDone]);

  const badges = useMemo(() => {
    const b: Partial<Record<OrganId, BadgeSpec>> = {};
    zones.forEach((z, i) => (b[z] = { n: i + 1, state: placed[z] ? "correct" : flash === z ? "wrong" : "idle" }));
    return b;
  }, [zones, placed, flash]);

  return (
    <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="lg:col-span-2 flex items-center justify-between text-sm">
        <button onClick={onMenu} className="inline-flex items-center gap-1 font-semibold text-navy-600 hover:text-navy-900"><Icon name="prev" className="h-4 w-4" /> Quitter</button>
        <div className="flex gap-2"><Pill className="bg-navy-100 text-navy-700">Glisser-déposer · {level}</Pill><Pill className="bg-emerald-100 text-emerald-700">{count}/{zones.length}</Pill></div>
      </div>
      <div className="rounded-3xl border border-navy-100 bg-gradient-to-b from-white to-navy-50 p-3 shadow-sm">
        <Diagram2D labels={false} badges={badges} className="mx-auto h-[540px] w-full" />
      </div>
      <div className="rounded-3xl border border-navy-100 bg-white p-4 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-navy-900">Placez chaque nom sur son numéro</h2>
        <p className="mt-1 text-xs text-navy-500">Glissez un nom vers un emplacement — ou touchez le nom puis l’emplacement.</p>
        <ul className="mt-3 grid gap-2">
          {zones.map((z, i) => (
            <li key={z}>
              <button data-zone={z} onClick={() => picked && drop(z, picked)} className={cn("flex w-full items-center gap-3 rounded-xl border-2 border-dashed px-3 py-2 text-left transition", placed[z] ? "border-emerald-300 bg-emerald-50" : flash === z ? "animate-pulse border-rose-400 bg-rose-50" : picked ? "border-aqua-400 bg-aqua-50 hover:bg-aqua-100" : "border-navy-200 bg-navy-50/50")}>
                <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold", placed[z] ? "bg-emerald-500 text-white" : "bg-navy-800 text-white")}>{i + 1}</span>
                <span className={cn("text-sm font-bold", placed[z] ? "text-emerald-900" : "text-navy-300")}>{placed[z] ? ORGANS[z].name : "Déposez le nom ici"}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mb-2 mt-4 text-[11px] font-extrabold uppercase tracking-widest text-navy-400">Noms à placer</p>
        <div className="flex flex-wrap gap-2">
          {remaining.map((n) => (
            <div key={n} onPointerDown={(e) => chipDown(e, n)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setPicked(n)} className={cn("cursor-grab touch-none select-none rounded-xl border-2 bg-white px-3 py-2 text-[13px] font-bold text-navy-900 shadow-sm transition active:cursor-grabbing", picked === n ? "border-amber-400 ring-4 ring-amber-200" : "border-navy-200 hover:border-aqua-400", drag?.name === n && "opacity-30")}>{ORGANS[n].name}</div>
          ))}
          {!remaining.length && <p className="text-sm font-semibold text-emerald-700">Tout est placé ! Calcul du score…</p>}
        </div>
        {fb && <div className="mt-4 rounded-2xl bg-navy-50 p-3 text-[13px] leading-relaxed text-navy-800">{fb}</div>}
      </div>
      {drag && <div className="pointer-events-none fixed z-[200] -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-aqua-400 bg-white px-3 py-2 text-[13px] font-bold text-navy-900 shadow-2xl" style={{ left: drag.x, top: drag.y }}>{ORGANS[drag.name].name}</div>}
    </div>
  );
}

/* ---------- page ---------- */
export default function Quiz() {
  const { p, addResult } = useProgress();
  const [level, setLevel] = useState<Level>("Débutant");
  const [mode, setMode] = useState<Mode | null>(null);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<{ score: number; total: number; details: Detail[]; mode: Mode; level: Level } | null>(null);

  const finish = useCallback(
    (m: Mode, l: Level) => (score: number, total: number, details: Detail[], keys: { miss: string[]; ok: string[] }) => {
      addResult({ mode: MODE_LABEL[m], level: l, score, total }, keys.miss, keys.ok);
      setResult({ score, total, details, mode: m, level: l });
    },
    [addResult],
  );
  const menu = () => { setMode(null); setResult(null); };

  if (result) {
    return <div className="px-4 py-8"><Result {...result} onRetry={() => { setResult(null); setRun((r) => r + 1); }} onMenu={menu} /></div>;
  }
  if (mode) {
    const done = finish(mode, level);
    return (
      <div className="px-3 py-6 sm:px-6" key={`${mode}-${level}-${run}`}>
        {(mode === "qcm" || mode === "vf" || mode === "exam") && <QuestionRunner mode={mode} level={level} onDone={done} onMenu={menu} />}
        {mode === "label" && <Label3D level={level} onDone={done} onMenu={menu} />}
        {mode === "drag" && <DragDrop level={level} onDone={done} onMenu={menu} />}
      </div>
    );
  }

  const modes: { id: Mode; icon: string; title: string; text: string }[] = [
    { id: "qcm", icon: "quiz", title: "QCM", text: "8 questions à 4 réponses possibles, correction immédiate." },
    { id: "vf", icon: "check", title: "Vrai ou faux", text: "6 affirmations à valider, avec explication." },
    { id: "label", icon: "cube", title: "Étiqueter le modèle 3D", text: "Repères numérotés sur le corps éclaté : nommez chaque organe." },
    { id: "drag", icon: "drag", title: "Glisser-déposer", text: "Placez les noms des organes sur le schéma numéroté." },
    { id: "exam", icon: "trophy", title: "Examen final", text: "10 questions mixtes, note finale et mention." },
  ];
  const last = [...p.results].reverse().slice(0, 4);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-600">Évaluation</p>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">Quiz et examens</h1>
      <p className="mt-2 max-w-2xl text-navy-600">Choisissez un niveau puis une épreuve. Chaque réponse est corrigée instantanément avec une explication ; vos scores alimentent votre tableau de bord.</p>

      <div className="mt-6 inline-flex rounded-2xl bg-navy-100 p-1" role="radiogroup" aria-label="Niveau de difficulté">
        {LEVELS.map((l) => (
          <button key={l} role="radio" aria-checked={level === l} onClick={() => setLevel(l)} className={cn("rounded-xl px-4 py-2.5 text-sm font-bold transition sm:px-6", level === l ? "bg-navy-800 text-white shadow" : "text-navy-600 hover:text-navy-900")}>{l}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modes.map((m) => (
          <button key={m.id} onClick={() => { setRun((r) => r + 1); setMode(m.id); }} className="group rounded-2xl border border-navy-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-aqua-300 hover:shadow-xl">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-600 text-aqua-300 transition group-hover:from-aqua-500 group-hover:to-sky-600 group-hover:text-white"><Icon name={m.icon} className="h-6 w-6" /></span>
            <h2 className="mt-4 font-display text-lg font-bold text-navy-900">{m.title}</h2>
            <p className="mt-1 text-sm text-navy-600">{m.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-aqua-600">Commencer · {level} <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </button>
        ))}
      </div>

      {last.length > 0 && (
        <div className="mt-10">
          <h3 className="font-display text-lg font-bold text-navy-900">Derniers résultats</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {last.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-navy-100 bg-white px-4 py-3 text-sm">
                <span><strong>{r.mode}</strong> <span className="text-navy-500">· {r.level}</span></span>
                <span className={cn("font-display font-extrabold", r.score / r.total >= 0.6 ? "text-emerald-600" : "text-rose-600")}>{r.score}/{r.total}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
