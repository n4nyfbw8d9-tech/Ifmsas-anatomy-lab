import { useCallback, useMemo, useRef, useState } from "react";
import { Viewer3D, type Viewer3DHandle } from "../components/Viewer3D";
import { Diagram2D } from "../components/Diagram2D";
import { OrganInfo } from "../components/OrganInfo";
import { Icon } from "../components/ui";
import { ORGANS, ORGAN_LIST, type OrganId } from "../data/organs";
import type { LabelMode, SceneOptions, ViewName } from "../three/AnatomyScene";
import { useNav } from "../store/nav";
import { useProgress } from "../store/progress";
import { cn } from "../utils/cn";

const VIEW_BTNS: { id: ViewName; label: string }[] = [
  { id: "face", label: "Face" },
  { id: "dos", label: "Dos" },
  { id: "droite", label: "Profil droit" },
  { id: "gauche", label: "Profil gauche" },
  { id: "dessus", label: "Dessus" },
  { id: "dessous", label: "Dessous" },
  { id: "abdomen", label: "Abdomen" },
  { id: "tete", label: "Tête & cou" },
];

function Tb({ icon, label, active, onClick }: { icon: string; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-xl border backdrop-blur transition",
        active ? "border-aqua-300 bg-aqua-500/90 text-white shadow-lg shadow-cyan-500/30" : "border-cyan-200/20 bg-navy-950/65 text-cyan-50 hover:bg-navy-800",
      )}
    >
      <Icon name={icon} />
    </button>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-[13px] font-medium text-navy-800">
      {label}
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("relative h-6 w-11 rounded-full transition", checked ? "bg-aqua-500" : "bg-navy-200")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </label>
  );
}

export default function Lab() {
  const { params, go, openClassroom } = useNav();
  const { explore, p } = useProgress();
  const ref = useRef<Viewer3DHandle>(null);
  const [selected, setSelected] = useState<OrganId | null>((params.organ as OrganId) ?? null);
  const [hidden, setHidden] = useState<OrganId[]>([]);
  const [hover, setHover] = useState<OrganId | null>(null);
  const [mode2d, setMode2d] = useState(false);
  const [opts, setOpts] = useState<Partial<SceneOptions>>({
    showBody: true, bodyOpacity: 1, showSkeleton: true, showContext: true, labels: "selected", xray: false, explode: 0, autoRotate: false, flow: false, flowSpeed: 1,
  });
  const o = useMemo(() => ({ ...opts }), [opts]);
  const set = (patch: Partial<SceneOptions>) => setOpts((s) => ({ ...s, ...patch }));

  const select = useCallback(
    (id: OrganId | null) => {
      setSelected(id);
      if (id) {
        explore(id);
        setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : h));
      }
    },
    [explore],
  );
  const toggleHidden = (id: OrganId) => {
    setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));
    if (selected === id && !hidden.includes(id)) setSelected(null);
  };
  const isolate = () => {
    if (!selected) return;
    setHidden(ORGAN_LIST.map((x) => x.id).filter((x) => x !== selected));
  };

  const labelModes: { id: LabelMode; label: string }[] = [
    { id: "off", label: "Aucune" },
    { id: "selected", label: "Sélection" },
    { id: "all", label: "Toutes" },
  ];

  return (
    <div className="mx-auto grid max-w-[1800px] gap-3 p-2 sm:p-3 lg:h-[calc(100dvh-4rem)] lg:grid-cols-[272px_minmax(0,1fr)_400px]">
      {/* LEFT : organs & options */}
      <aside className="thin-scroll order-2 overflow-y-auto rounded-2xl border border-navy-100 bg-white p-3.5 shadow-sm lg:order-1">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold text-navy-900">Organes</h2>
          <span className="rounded-full bg-aqua-100 px-2 py-0.5 text-[11px] font-bold text-aqua-700">{p.explored.length}/12 explorés</span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <button onClick={() => setHidden([])} className="rounded-lg bg-navy-50 px-2 py-1.5 text-[11px] font-bold text-navy-700 hover:bg-navy-100">Tout afficher</button>
          <button onClick={() => { setHidden(ORGAN_LIST.map((x) => x.id)); setSelected(null); }} className="rounded-lg bg-navy-50 px-2 py-1.5 text-[11px] font-bold text-navy-700 hover:bg-navy-100">Tout masquer</button>
          <button onClick={isolate} disabled={!selected} className="rounded-lg bg-navy-800 px-2 py-1.5 text-[11px] font-bold text-white hover:bg-navy-700 disabled:opacity-40">Isoler</button>
        </div>
        <ul className="mt-2.5 space-y-1">
          {ORGAN_LIST.map((og, i) => {
            const hid = hidden.includes(og.id);
            const sel = selected === og.id;
            return (
              <li key={og.id} className={cn("flex items-center gap-1 rounded-xl border pr-1 transition", sel ? "border-aqua-400 bg-aqua-50" : "border-transparent hover:bg-navy-50")}>
                <button onClick={() => { select(og.id); if (!mode2d) ref.current?.focusOrgan(og.id); }} className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-2 text-left">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[11px] font-extrabold text-white" style={{ background: og.color, opacity: hid ? 0.35 : 1 }}>{i + 1}</span>
                  <span className={cn("truncate text-[13px] font-semibold", hid ? "text-navy-300 line-through" : "text-navy-900")}>{og.name}</span>
                  {p.explored.includes(og.id) && <Icon name="check" className="ml-auto h-3.5 w-3.5 text-aqua-600" />}
                </button>
                <button onClick={() => toggleHidden(og.id)} aria-label={hid ? `Afficher ${og.name}` : `Masquer ${og.name}`} title={hid ? "Afficher" : "Masquer"} className="grid h-8 w-8 place-items-center rounded-lg text-navy-500 hover:bg-white hover:text-navy-900">
                  <Icon name={hid ? "eyeOff" : "eye"} className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>

        <h3 className="mb-1 mt-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-navy-400">Affichage</h3>
        <div className="divide-y divide-navy-50">
          <Switch label="Corps transparent" checked={!!opts.showBody} onChange={(v) => set({ showBody: v })} />
          {opts.showBody && (
            <div className="py-2">
              <label className="flex items-center justify-between text-[12px] text-navy-600">Opacité du corps <span>{Math.round((opts.bodyOpacity ?? 1) * 100)}%</span></label>
              <input type="range" min={0.2} max={1.5} step={0.05} value={opts.bodyOpacity} onChange={(e) => set({ bodyOpacity: +e.target.value })} className="range-aqua w-full" aria-label="Opacité du corps" />
            </div>
          )}
          <Switch label="Squelette (repères osseux)" checked={!!opts.showSkeleton} onChange={(v) => set({ showSkeleton: v })} />
          <Switch label="Trachée et diaphragme" checked={!!opts.showContext} onChange={(v) => set({ showContext: v })} />
          <Switch label="Vision rayons X (organes translucides)" checked={!!opts.xray} onChange={(v) => set({ xray: v })} />
          <div className="py-2">
            <p className="mb-1.5 text-[13px] font-medium text-navy-800">Étiquettes</p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-navy-50 p-1">
              {labelModes.map((m) => (
                <button key={m.id} onClick={() => set({ labels: m.id })} className={cn("rounded-lg px-2 py-1.5 text-[12px] font-bold transition", opts.labels === m.id ? "bg-white text-navy-900 shadow" : "text-navy-500 hover:text-navy-800")}>{m.label}</button>
              ))}
            </div>
          </div>
          <div className="py-2">
            <label className="flex items-center justify-between text-[13px] font-medium text-navy-800">Vue éclatée <span className="text-[12px] text-navy-500">{Math.round((opts.explode ?? 0) * 100)}%</span></label>
            <input type="range" min={0} max={1} step={0.05} value={opts.explode} onChange={(e) => set({ explode: +e.target.value })} className="range-aqua w-full" aria-label="Vue éclatée" />
          </div>
        </div>
      </aside>

      {/* CENTER : viewer */}
      <section className="stage-dark relative order-1 min-h-[68dvh] overflow-hidden rounded-2xl border border-navy-800 shadow-xl lg:order-2 lg:min-h-0">
        {mode2d ? (
          <div className="absolute inset-0 grid place-items-center p-3">
            <Diagram2D dark selected={selected} hidden={hidden} onSelect={select} animateFlow={!!opts.flow} className="h-full max-h-full w-full" />
          </div>
        ) : (
          <Viewer3D
            ref={ref}
            className="absolute inset-0"
            selected={selected}
            hidden={hidden}
            options={o}
            onSelect={select}
            onHover={setHover}
            fallback={<Diagram2D dark selected={selected} hidden={hidden} onSelect={select} className="h-full w-full" />}
          />
        )}

        <div className="pointer-events-none absolute left-3 top-3 max-w-[60%]">
          <div className="rounded-xl bg-navy-950/70 px-3 py-2 text-xs font-semibold text-white ring-1 ring-cyan-300/20 backdrop-blur">
            {hover ? ORGANS[hover].name : selected ? ORGANS[selected].name : "Cliquez sur un organe pour le sélectionner"}
          </div>
        </div>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {!mode2d && (
            <>
              <Tb icon="plus" label="Zoom avant" onClick={() => ref.current?.zoomBy(0.75)} />
              <Tb icon="minus" label="Zoom arrière" onClick={() => ref.current?.zoomBy(1.33)} />
              <Tb icon="rotate" label="Tourner de 45°" onClick={() => ref.current?.rotateBy(45)} />
              <Tb icon="reset" label="Réinitialiser la vue" onClick={() => ref.current?.reset()} />
              <Tb icon="route" label="Rotation automatique" active={!!opts.autoRotate} onClick={() => set({ autoRotate: !opts.autoRotate })} />
            </>
          )}
          <Tb icon={mode2d ? "cube" : "grid"} label={mode2d ? "Passer en 3D" : "Diagramme 2D"} active={mode2d} onClick={() => setMode2d((v) => !v)} />
          <Tb icon="presentation" label="Mode classe" onClick={() => openClassroom(selected ?? undefined)} />
        </div>

        {!mode2d && (
          <div className="thin-scroll absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
            <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-cyan-200/20 bg-navy-950/70 p-2 pr-3 backdrop-blur">
              <button onClick={() => set({ flow: !opts.flow })} className={cn("flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition", opts.flow ? "bg-amber-400 text-navy-950" : "bg-white/10 text-white hover:bg-white/20")}>
                <Icon name={opts.flow ? "pause" : "play"} className="h-4 w-4" /> Bol alimentaire
              </button>
              {opts.flow && (
                <label className="hidden items-center gap-1.5 text-[11px] font-semibold text-cyan-100 sm:flex">
                  Vitesse
                  <input type="range" min={0.5} max={3} step={0.25} value={opts.flowSpeed} onChange={(e) => set({ flowSpeed: +e.target.value })} className="range-aqua w-20" aria-label="Vitesse du flux" />
                </label>
              )}
            </div>
            <div className="thin-scroll flex max-w-[62%] gap-1.5 overflow-x-auto rounded-2xl border border-cyan-200/20 bg-navy-950/70 p-1.5 backdrop-blur">
              {VIEW_BTNS.map((v) => (
                <button key={v.id} onClick={() => ref.current?.setView(v.id)} className="shrink-0 rounded-xl px-3 py-2 text-[11px] font-bold text-cyan-50 transition hover:bg-white/15">{v.label}</button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* RIGHT : info */}
      <aside className="thin-scroll order-3 overflow-y-auto rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
        {selected ? (
          <OrganInfo id={selected} onLesson={(l) => go("lessons", { lesson: l })} onClassroom={() => openClassroom(selected)} />
        ) : (
          <div className="animate-fade-up">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-aqua-400 to-sky-600 text-white shadow-lg shadow-cyan-500/30"><Icon name="cube" className="h-7 w-7" /></div>
            <h2 className="mt-4 font-display text-2xl font-extrabold text-navy-900">Laboratoire d’anatomie 3D</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-600">Cliquez sur un organe du modèle, ou choisissez-le dans la liste, pour afficher sa fiche complète : localisation, description, fonction, rôle dans la digestion, sécrétions et vocabulaire.</p>
            <ul className="mt-4 space-y-2.5 text-sm text-navy-700">
              {[
                ["rotate", "Glissez pour tourner à 360°, molette ou pincement pour zoomer, clic droit ou deux doigts pour déplacer."],
                ["eye", "Masquez ou isolez les organes avec l’icône œil de la liste."],
                ["explode", "Utilisez la vue éclatée pour écarter les organes."],
                ["play", "Lancez « Bol alimentaire » pour suivre le trajet des aliments."],
              ].map(([ic, t]) => (
                <li key={t} className="flex gap-3 rounded-xl bg-navy-50 p-3"><Icon name={ic} className="mt-0.5 text-aqua-600" /><span>{t}</span></li>
              ))}
            </ul>
            <button onClick={() => select("estomac")} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-700">Commencer par l’estomac <Icon name="arrowRight" className="h-4 w-4" /></button>
          </div>
        )}
      </aside>
    </div>
  );
}
