import { useEffect, useMemo, useRef, useState } from "react";
import { Viewer3D, type Viewer3DHandle } from "../components/Viewer3D";
import { Diagram2D } from "../components/Diagram2D";
import { Icon } from "../components/ui";
import { JOURNEY } from "../data/journey";
import { useNav } from "../store/nav";
import { useProgress } from "../store/progress";
import { cn } from "../utils/cn";

const STEP_DUR = 11;

export default function Journey() {
  const { go } = useNav();
  const { step: markStep, p } = useProgress();
  const ref = useRef<Viewer3DHandle>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const s = JOURNEY[step];

  useEffect(() => {
    markStep(step);
  }, [step, markStep]);
  useEffect(() => {
    setElapsed(0);
  }, [step]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setElapsed((e) => {
        const n = e + 0.1 * speed;
        if (n >= STEP_DUR) {
          if (step < JOURNEY.length - 1) setStep(step + 1);
          else {
            setPlaying(false);
            setDone(true);
          }
          return 0;
        }
        return n;
      });
    }, 100);
    return () => clearInterval(id);
  }, [playing, speed, step]);

  const goto = (i: number) => {
    setStep(Math.max(0, Math.min(JOURNEY.length - 1, i)));
    setDone(false);
    ref.current?.restartStep();
  };
  const callouts = useMemo(() => s.callouts, [s]);
  const options = useMemo(() => ({ showBody: true, bodyOpacity: 0.9, labels: "off" as const, showSkeleton: true, showContext: true }), []);

  return (
    <div className="mx-auto grid max-w-[1800px] gap-3 p-2 sm:p-3 lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_430px]">
      <section className="flex min-h-0 flex-col gap-3">
        <div className="stage-dark relative min-h-[62dvh] flex-1 overflow-hidden rounded-2xl border border-navy-800 shadow-xl lg:min-h-0">
          <Viewer3D
            ref={ref}
            className="absolute inset-0"
            journeyStep={step}
            journeyPlaying={playing}
            journeySpeed={speed}
            callouts={callouts}
            options={options}
            fallback={<Diagram2D dark animateFlow selected={s.organs[0]} className="h-full w-full" />}
          />
          <div className="pointer-events-none absolute left-3 top-3 right-3 flex items-start justify-between gap-3">
            <div className="rounded-2xl bg-navy-950/75 px-4 py-2.5 ring-1 ring-cyan-300/20 backdrop-blur">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-aqua-300">Étape {step + 1} / {JOURNEY.length}</p>
              <p className="font-display text-lg font-extrabold text-white sm:text-xl">{s.title}</p>
            </div>
            <span className="hidden rounded-xl bg-navy-950/70 px-3 py-2 text-[11px] font-semibold text-cyan-100 ring-1 ring-cyan-300/20 backdrop-blur sm:block">{s.where}</span>
          </div>
          <div className="absolute inset-x-3 bottom-3">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-cyan-200/20 bg-navy-950/75 p-2 backdrop-blur">
              <button onClick={() => goto(step - 1)} disabled={step === 0} aria-label="Étape précédente" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"><Icon name="prev" /></button>
              <button onClick={() => { if (done) { goto(0); setPlaying(true); } else setPlaying((v) => !v); }} aria-label={playing ? "Pause" : "Lecture"} className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-aqua-400 to-sky-500 text-navy-950 shadow-lg transition hover:scale-105"><Icon name={playing ? "pause" : done ? "reset" : "play"} /></button>
              <button onClick={() => goto(step + 1)} disabled={step === JOURNEY.length - 1} aria-label="Étape suivante" className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"><Icon name="next" /></button>
              <div className="mx-1 min-w-[90px] flex-1">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gradient-to-r from-aqua-300 to-sky-400" style={{ width: `${(elapsed / STEP_DUR) * 100}%` }} /></div>
              </div>
              <button onClick={() => { ref.current?.restartStep(); setElapsed(0); }} className="hidden items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 sm:flex"><Icon name="repeat" className="h-4 w-4" /> Rejouer</button>
              <div className="flex rounded-xl bg-white/10 p-0.5" role="group" aria-label="Vitesse">
                {[0.5, 1, 1.5].map((v) => (
                  <button key={v} onClick={() => setSpeed(v)} className={cn("rounded-lg px-2.5 py-1.5 text-[11px] font-bold", speed === v ? "bg-white text-navy-900" : "text-cyan-100 hover:text-white")}>{v}×</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <nav aria-label="Étapes" className="thin-scroll flex gap-2 overflow-x-auto pb-1">
          {JOURNEY.map((st, i) => (
            <button key={st.id} onClick={() => goto(i)} className={cn("flex min-w-[150px] flex-1 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition", i === step ? "border-aqua-400 bg-aqua-50 shadow-md" : "border-navy-100 bg-white hover:border-navy-300")}>
              <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold", i === step ? "bg-aqua-500 text-white" : p.steps.includes(i) ? "bg-navy-800 text-aqua-300" : "bg-navy-100 text-navy-600")}>{p.steps.includes(i) && i !== step ? <Icon name="check" className="h-4 w-4" /> : i + 1}</span>
              <span className="min-w-0"><span className="block truncate text-[12px] font-bold text-navy-900">{st.title}</span><span className="block truncate text-[10px] text-navy-500">{st.short}</span></span>
            </button>
          ))}
        </nav>
      </section>

      <aside className="thin-scroll overflow-y-auto rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
        <article key={step} className="animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-navy-800 to-navy-600 font-display text-xl font-extrabold text-aqua-300">{step + 1}</span>
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-navy-900">{s.title}</h2>
              <p className="text-xs font-semibold text-aqua-600">{s.where}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-navy-500"><Icon name="clock" className="h-4 w-4" /> Durée : {s.duration}</p>
          <p className="mt-4 rounded-2xl bg-navy-50 p-4 text-[15px] font-medium leading-relaxed text-navy-800">{s.summary}</p>
          <h3 className="mb-2 mt-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-navy-400">Ce qui se passe</h3>
          <ol className="space-y-2.5">
            {s.details.map((d, i) => (
              <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-navy-800">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-aqua-100 text-[11px] font-extrabold text-aqua-700">{i + 1}</span>{d}
              </li>
            ))}
          </ol>
          <h3 className="mb-2 mt-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-navy-400">Vocabulaire</h3>
          <dl className="space-y-1.5 text-[13px]">
            {s.keyTerms.map((k) => (
              <div key={k.terme}><dt className="inline font-bold text-aqua-700">{k.terme}</dt><dd className="inline text-navy-700"> — {k.def}</dd></div>
            ))}
          </dl>
          <div className="mt-5 rounded-2xl border border-aqua-200 bg-aqua-50 p-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-aqua-700">À retenir</p>
            <p className="mt-1 text-[14px] font-semibold leading-snug text-navy-900">{s.retenir}</p>
          </div>
        </article>
        {done && (
          <div className="mt-5 rounded-2xl bg-gradient-to-br from-navy-800 to-navy-700 p-4 text-white animate-fade-up">
            <p className="font-display text-lg font-bold">Parcours terminé 🎉</p>
            <p className="mt-1 text-sm text-cyan-100/80">Le transit digestif complet dure en général de 24 à 72 heures. Testez vos connaissances !</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => go("quiz")} className="rounded-xl bg-aqua-400 px-3.5 py-2 text-sm font-bold text-navy-950">Passer au quiz</button>
              <button onClick={() => { goto(0); setPlaying(true); }} className="rounded-xl bg-white/10 px-3.5 py-2 text-sm font-semibold">Rejouer</button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
