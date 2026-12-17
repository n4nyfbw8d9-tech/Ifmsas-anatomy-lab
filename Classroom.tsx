import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Viewer3D, type Viewer3DHandle } from "../components/Viewer3D";
import { Diagram2D } from "../components/Diagram2D";
import { Icon } from "../components/ui";
import { ORGANS, ORGAN_ORDER, type OrganId } from "../data/organs";
import type { LabelMode, SceneOptions } from "../three/AnatomyScene";
import { useNav } from "../store/nav";
import { useProgress } from "../store/progress";
import { cn } from "../utils/cn";

const ITEMS: (OrganId | null)[] = [null, ...ORGAN_ORDER];
const SHORTCUTS: [string, string][] = [
  ["← / →", "Organe précédent / suivant"],
  ["Espace", "Visite guidée automatique"],
  ["+ / −", "Zoom avant / arrière"],
  ["1 2 3 4", "Face · Dos · Profil droit · Profil gauche"],
  ["L", "Étiquettes : sélection / toutes / aucune"],
  ["A", "Animation du bol alimentaire"],
  ["X", "Vue éclatée"],
  ["B / S", "Corps / squelette"],
  ["T", "Thème sombre / clair (projecteur)"],
  ["H", "Masquer / afficher le texte"],
  ["R", "Réinitialiser la vue"],
  ["F", "Plein écran"],
  ["?", "Afficher cette aide"],
  ["Échap", "Quitter le mode classe"],
];

export default function Classroom() {
  const { classroomOrgan, closeClassroom } = useNav();
  const { visitClassroom, explore } = useProgress();
  const ref = useRef<Viewer3DHandle>(null);
  const start = classroomOrgan ? Math.max(0, ITEMS.indexOf(classroomOrgan as OrganId)) : 0;
  const [idx, setIdx] = useState(start);
  const [light, setLight] = useState(false);
  const [panel, setPanel] = useState(true);
  const [tour, setTour] = useState(false);
  const [help, setHelp] = useState(false);
  const [labels, setLabels] = useState<LabelMode>("selected");
  const [flow, setFlow] = useState(false);
  const [explode, setExplode] = useState(0);
  const [body, setBody] = useState(true);
  const [skel, setSkel] = useState(true);
  const [auto, setAuto] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const id = ITEMS[idx];
  const organ = id ? ORGANS[id] : null;

  useEffect(() => {
    visitClassroom();
    rootRef.current?.focus();
  }, [visitClassroom]);
  useEffect(() => {
    if (id) explore(id);
  }, [id, explore]);

  const go = useCallback((d: number) => setIdx((i) => (i + d + ITEMS.length) % ITEMS.length), []);
  useEffect(() => {
    if (!tour) return;
    const t = setInterval(() => go(1), 14000);
    return () => clearInterval(t);
  }, [tour, go]);

  const fullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else rootRef.current?.requestFullscreen?.().catch(() => undefined);
  }, []);

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); go(1); }
      else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(-1); }
      else if (k === " ") { e.preventDefault(); setTour((t) => !t); }
      else if (k === "+" || k === "=" || k === "ArrowUp") ref.current?.zoomBy(0.75);
      else if (k === "-" || k === "_" || k === "ArrowDown") ref.current?.zoomBy(1.33);
      else if (k === "1") ref.current?.setView("face");
      else if (k === "2") ref.current?.setView("dos");
      else if (k === "3") ref.current?.setView("droite");
      else if (k === "4") ref.current?.setView("gauche");
      else if (k === "l" || k === "L") setLabels((l) => (l === "selected" ? "all" : l === "all" ? "off" : "selected"));
      else if (k === "a" || k === "A") setFlow((v) => !v);
      else if (k === "x" || k === "X") setExplode((v) => (v > 0 ? 0 : 0.8));
      else if (k === "b" || k === "B") setBody((v) => !v);
      else if (k === "s" || k === "S") setSkel((v) => !v);
      else if (k === "t" || k === "T") setLight((v) => !v);
      else if (k === "h" || k === "H") setPanel((v) => !v);
      else if (k === "r" || k === "R") { ref.current?.reset(); if (id) ref.current?.focusOrgan(id); }
      else if (k === "f" || k === "F") fullscreen();
      else if (k === "?" || k === "/") setHelp((v) => !v);
      else if (k === "Escape") { if (help) setHelp(false); else closeClassroom(); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [go, fullscreen, closeClassroom, help, id]);

  const options = useMemo<Partial<SceneOptions>>(
    () => ({ theme: light ? "light" : "dark", labels: id ? labels : labels === "off" ? "off" : "all", flow, explode, showBody: body, showSkeleton: skel, showContext: true, autoRotate: auto, bodyOpacity: light ? 1.2 : 1 }),
    [light, labels, flow, explode, body, skel, auto, id],
  );

  const Btn = ({ icon, label, on, onClick }: { icon: string; label: string; on?: boolean; onClick: () => void }) => (
    <button onClick={onClick} aria-pressed={on} title={label} className={cn("flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition", on ? "border-aqua-400 bg-aqua-500 text-white" : light ? "border-navy-200 bg-white text-navy-800 hover:bg-navy-50" : "border-cyan-200/20 bg-white/10 text-white hover:bg-white/20")}>
      <Icon name={icon} className="h-5 w-5" /><span className="hidden min-[1800px]:inline">{label}</span>
    </button>
  );

  return (
    <div ref={rootRef} tabIndex={-1} className={cn("fixed inset-0 z-[100] flex flex-col outline-none", light ? "theme-light stage-light text-navy-900" : "stage-dark text-white")} role="dialog" aria-label="Mode classe">
      <header className="relative z-10 flex flex-wrap items-center gap-3 px-4 py-3">
        <button onClick={closeClassroom} className={cn("flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold", light ? "bg-navy-900 text-white" : "bg-white/15 text-white hover:bg-white/25")}><Icon name="x" className="h-5 w-5" /> Quitter <kbd className="rounded bg-black/20 px-1.5 text-[11px]">Échap</kbd></button>
        <div className="min-w-[240px] flex-1">
          <p className={cn("whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.2em]", light ? "text-aqua-700" : "text-aqua-300")}>Mode classe · {idx + 1} / {ITEMS.length}</p>
          <h1 className="truncate font-display text-3xl font-extrabold sm:text-4xl lg:text-5xl">{organ ? organ.name : "Vue d’ensemble du système digestif"}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Btn icon={tour ? "pause" : "play"} label="Visite guidée" on={tour} onClick={() => setTour((t) => !t)} />
          <Btn icon="tag" label="Étiquettes" on={labels !== "off"} onClick={() => setLabels((l) => (l === "selected" ? "all" : l === "all" ? "off" : "selected"))} />
          <Btn icon="route" label="Bol alimentaire" on={flow} onClick={() => setFlow((v) => !v)} />
          <Btn icon="explode" label="Éclater" on={explode > 0} onClick={() => setExplode((v) => (v > 0 ? 0 : 0.8))} />
          <Btn icon="rotate" label="Rotation" on={auto} onClick={() => setAuto((v) => !v)} />
          <Btn icon={light ? "moon" : "sun"} label={light ? "Thème sombre" : "Thème clair"} onClick={() => setLight((v) => !v)} />
          <Btn icon="fullscreen" label="Plein écran" onClick={fullscreen} />
          <Btn icon="keyboard" label="Raccourcis" on={help} onClick={() => setHelp((v) => !v)} />
        </div>
      </header>

      <main className="relative flex min-h-0 flex-1">
        <div className={cn("relative min-w-0 flex-1", "big-labels")}>
          <Viewer3D
            ref={ref}
            className="absolute inset-0"
            selected={id}
            options={options}
            onSelect={(o) => { if (o) setIdx(ITEMS.indexOf(o)); }}
            fallback={<Diagram2D dark={!light} selected={id} onSelect={(o) => setIdx(ITEMS.indexOf(o))} className="h-full w-full" />}
          />
          <div className="absolute inset-y-0 left-2 flex items-center">
            <button onClick={() => go(-1)} aria-label="Organe précédent" className={cn("grid h-16 w-16 place-items-center rounded-2xl shadow-xl backdrop-blur transition hover:scale-105", light ? "bg-white/90 text-navy-900" : "bg-navy-950/70 text-white ring-1 ring-cyan-300/30")}><Icon name="prev" className="h-9 w-9" strokeWidth={2.4} /></button>
          </div>
          <div className={cn("absolute inset-y-0 flex items-center", panel ? "right-2 lg:right-2" : "right-2")}>
            <button onClick={() => go(1)} aria-label="Organe suivant" className={cn("grid h-16 w-16 place-items-center rounded-2xl shadow-xl backdrop-blur transition hover:scale-105", light ? "bg-white/90 text-navy-900" : "bg-navy-950/70 text-white ring-1 ring-cyan-300/30")}><Icon name="next" className="h-9 w-9" strokeWidth={2.4} /></button>
          </div>
        </div>

        {panel && (
          <aside key={idx} className={cn("thin-scroll z-10 hidden w-[36%] min-w-[380px] max-w-[640px] animate-fade-up overflow-y-auto p-6 lg:block", light ? "bg-white/85 text-navy-900" : "glass-dark text-white")}>
            {organ ? (
              <>
                <span className="inline-block rounded-full px-4 py-1.5 text-base font-bold text-white" style={{ background: organ.color }}>{organ.type}</span>
                <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight">{organ.name}</h2>
                <p className={cn("mt-4 text-xl leading-relaxed", light ? "text-navy-700" : "text-cyan-50/90")}><strong className={light ? "text-navy-900" : "text-aqua-300"}>Où ?</strong> {organ.localisation.split(". ")[0]}.</p>
                <p className={cn("mt-4 text-2xl font-bold leading-snug", light ? "text-navy-900" : "text-white")}><span className="text-aqua-500">Fonction :</span> {organ.fonction}</p>
                <ul className="mt-5 space-y-3">
                  {organ.guide.map((g) => (
                    <li key={g} className="flex gap-3 text-2xl leading-snug"><span className="mt-2.5 h-3 w-3 shrink-0 rounded-full bg-aqua-400" />{g}</li>
                  ))}
                </ul>
                <div className={cn("mt-6 rounded-2xl p-4 text-lg", light ? "bg-aqua-50 text-navy-800" : "bg-white/10 text-cyan-50")}>
                  <p className="text-sm font-extrabold uppercase tracking-widest text-aqua-500">À retenir</p>
                  {organ.vocabulaire.slice(0, 2).map((v) => <p key={v.terme} className="mt-1.5"><strong>{v.terme}</strong> — {v.definition}</p>)}
                </div>
              </>
            ) : (
              <>
                <h2 className="font-display text-4xl font-extrabold leading-tight">Le système digestif</h2>
                <p className={cn("mt-4 text-2xl leading-snug", light ? "text-navy-700" : "text-cyan-50/90")}>Un tube d’environ 8 à 9 mètres et des glandes annexes qui transforment les aliments en nutriments.</p>
                <ul className="mt-5 space-y-3">
                  {["Bouche → pharynx → œsophage → estomac", "Intestin grêle → gros intestin → rectum → anus", "Glandes annexes : salivaires, foie, vésicule, pancréas", "Appuyez sur → pour explorer organe par organe"].map((g) => (
                    <li key={g} className="flex gap-3 text-2xl leading-snug"><span className="mt-2.5 h-3 w-3 shrink-0 rounded-full bg-aqua-400" />{g}</li>
                  ))}
                </ul>
              </>
            )}
          </aside>
        )}
      </main>

      {/* mobile caption */}
      {panel && organ && (
        <div className={cn("max-h-[34dvh] overflow-y-auto px-4 py-3 lg:hidden", light ? "bg-white/90" : "glass-dark")}>
          <p className="text-lg font-bold">{organ.fonction}</p>
        </div>
      )}

      <footer className="relative z-10 flex items-center justify-center gap-1.5 px-4 py-3">
        {ITEMS.map((it, i) => (
          <button key={i} onClick={() => setIdx(i)} aria-label={it ? ORGANS[it].name : "Vue d’ensemble"} title={it ? ORGANS[it].name : "Vue d’ensemble"} className={cn("h-3 rounded-full transition-all", i === idx ? "w-10 bg-aqua-400" : light ? "w-3 bg-navy-300 hover:bg-navy-500" : "w-3 bg-white/30 hover:bg-white/60")} />
        ))}
        {tour && <span className="ml-3 rounded-full bg-aqua-500 px-3 py-1 text-xs font-bold text-white">Visite guidée active</span>}
      </footer>

      {help && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/60 p-4" onClick={() => setHelp(false)}>
          <div className="w-full max-w-xl rounded-3xl bg-navy-950 p-6 text-white shadow-2xl ring-1 ring-cyan-300/30" onClick={(e) => e.stopPropagation()}>
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold"><Icon name="keyboard" /> Raccourcis clavier</h2>
            <dl className="mt-4 grid gap-2">
              {SHORTCUTS.map(([k, d]) => (
                <div key={k} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-4 py-2.5"><dt><kbd className="rounded-md bg-white/15 px-2 py-1 font-mono text-sm font-bold text-aqua-300">{k}</kbd></dt><dd className="text-right text-sm text-cyan-50/90">{d}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-center text-xs text-cyan-100/60">Appuyez sur ? ou Échap pour fermer</p>
          </div>
        </div>
      )}
    </div>
  );
}
