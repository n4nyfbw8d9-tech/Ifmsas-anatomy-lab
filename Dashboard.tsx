import { useEffect, useMemo, useState } from "react";
import { Bar, Icon, Pill, ProgressRing } from "../components/ui";
import { GLOSSARY } from "../data/glossary";
import { LESSONS } from "../data/lessons";
import { ORGAN_LIST } from "../data/organs";
import { LEVELS } from "../data/quiz";
import { useNav } from "../store/nav";
import { useProgress } from "../store/progress";
import { cn } from "../utils/cn";

interface Card {
  key: string;
  front: string;
  back: string;
  tag: string;
}

const ORGAN_CARDS: Card[] = ORGAN_LIST.map((o) => ({
  key: `o:${o.id}`,
  front: `Quelle est la fonction principale de ${o.article} ?`,
  back: `${o.fonction}\n\nLocalisation : ${o.localisation.split(". ")[0]}.`,
  tag: "Organe",
}));
const TERM_CARDS: Card[] = GLOSSARY.map((g) => ({ key: `g:${g.terme}`, front: `Définissez : ${g.terme}`, back: g.def, tag: g.cat }));

function Revision() {
  const { p, setFlash } = useProgress();
  const [deck, setDeck] = useState<"organes" | "vocabulaire" | "tout" | "revoir">("tout");
  const [seed, setSeed] = useState(0);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);

  const cards = useMemo(() => {
    let all = deck === "organes" ? ORGAN_CARDS : deck === "vocabulaire" ? TERM_CARDS : [...ORGAN_CARDS, ...TERM_CARDS];
    if (deck === "revoir") all = [...ORGAN_CARDS, ...TERM_CARDS].filter((c) => p.flash[c.key] === "review");
    const arr = [...all];
    for (let k = arr.length - 1; k > 0; k--) {
      const j = (Math.floor(Math.sin((k + 1) * 9301 + seed * 49297) * 10000) % (k + 1) + k + 1) % (k + 1);
      [arr[k], arr[j]] = [arr[j], arr[k]];
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, seed]);

  useEffect(() => {
    setI(0);
    setFlip(false);
  }, [deck, seed]);

  const card = cards[i];
  const known = [...ORGAN_CARDS, ...TERM_CARDS].filter((c) => p.flash[c.key] === "known").length;
  const review = [...ORGAN_CARDS, ...TERM_CARDS].filter((c) => p.flash[c.key] === "review").length;
  const mark = (v: "known" | "review") => {
    if (!card) return;
    setFlash(card.key, v);
    setFlip(false);
    setI((x) => Math.min(cards.length - 1, x + 1));
  };

  return (
    <section id="revision" className="rounded-3xl border border-navy-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-navy-900"><Icon name="repeat" className="text-aqua-600" /> Mode révision</h2>
        <div className="ml-auto flex flex-wrap gap-1 rounded-xl bg-navy-100 p-1">
          {([["tout", "Tout"], ["organes", "Organes"], ["vocabulaire", "Vocabulaire"], ["revoir", `À revoir (${review})`]] as const).map(([id, l]) => (
            <button key={id} onClick={() => setDeck(id)} className={cn("rounded-lg px-3 py-1.5 text-xs font-bold", deck === id ? "bg-navy-800 text-white" : "text-navy-600 hover:text-navy-900")}>{l}</button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-navy-500">{known} cartes maîtrisées · {review} à revoir</p>

      {card ? (
        <div className="mx-auto mt-5 max-w-xl">
          <button onClick={() => setFlip((f) => !f)} aria-label="Retourner la carte" className="relative block h-64 w-full [perspective:1200px] focus:outline-none">
            <div className="absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: flip ? "rotateY(180deg)" : "none" }}>
              <div className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 text-left text-white shadow-xl [backface-visibility:hidden]">
                <Pill className="w-fit bg-white/10 text-aqua-200">{card.tag}</Pill>
                <p className="font-display text-2xl font-extrabold leading-snug">{card.front}</p>
                <p className="text-xs text-cyan-100/70">Touchez pour voir la réponse</p>
              </div>
              <div className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-aqua-300 bg-aqua-50 p-6 text-left text-navy-900 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <Pill className="w-fit bg-aqua-200 text-aqua-800">Réponse</Pill>
                <p className="whitespace-pre-line text-[15px] font-medium leading-relaxed">{card.back}</p>
              </div>
            </div>
          </button>
          <div className="mt-4 flex items-center justify-between gap-2">
            <button onClick={() => { setI((x) => Math.max(0, x - 1)); setFlip(false); }} disabled={i === 0} aria-label="Carte précédente" className="grid h-11 w-11 place-items-center rounded-xl bg-navy-100 text-navy-700 hover:bg-navy-200 disabled:opacity-30"><Icon name="prev" /></button>
            <div className="flex flex-1 justify-center gap-2">
              <button onClick={() => mark("review")} className="flex-1 rounded-xl bg-rose-100 px-4 py-3 text-sm font-bold text-rose-800 hover:bg-rose-200 sm:flex-none">À revoir</button>
              <button onClick={() => mark("known")} className="flex-1 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-200 sm:flex-none">Je sais</button>
            </div>
            <button onClick={() => { setI((x) => Math.min(cards.length - 1, x + 1)); setFlip(false); }} disabled={i >= cards.length - 1} aria-label="Carte suivante" className="grid h-11 w-11 place-items-center rounded-xl bg-navy-100 text-navy-700 hover:bg-navy-200 disabled:opacity-30"><Icon name="next" /></button>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-navy-500">
            <span>Carte {i + 1} / {cards.length}</span>
            <button onClick={() => setSeed((s) => s + 1)} className="font-bold text-aqua-700 hover:underline">Mélanger</button>
          </div>
        </div>
      ) : (
        <p className="mt-8 rounded-2xl bg-navy-50 p-6 text-center text-sm text-navy-600">Aucune carte « à revoir » pour le moment. Marquez des cartes avec « À revoir » pour les retrouver ici.</p>
      )}
    </section>
  );
}

export default function Dashboard() {
  const { p, stats, reset } = useProgress();
  const { go, openClassroom } = useNav();
  const results = p.results.slice(-12);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-600">Espace étudiant</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">Tableau de bord</h1>
        <p className="mt-1 text-navy-600">Votre progression est enregistrée sur cet appareil.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="stage-dark flex flex-col items-center rounded-3xl p-6 text-white shadow-xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-300">Progression globale</p>
          <div className="mt-4"><ProgressRing value={stats.overall} size={170} stroke={14} dark label={<><span className="block font-display text-5xl font-extrabold">{stats.overall}%</span><span className="text-xs text-cyan-100/70">de la formation</span></>} /></div>
          <p className="mt-4 text-center text-sm text-cyan-100/80">{stats.overall < 25 ? "Bon départ ! Explorez le laboratoire 3D et les leçons." : stats.overall < 60 ? "Vous progressez bien, continuez !" : stats.overall < 90 ? "Excellent travail, finalisez les derniers modules." : "Maîtrise remarquable du système digestif !"}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: "book", label: "Leçons terminées", v: `${p.lessons.length}/${LESSONS.length}`, pct: stats.lessonsPct * 100 },
            { icon: "cube", label: "Organes explorés", v: `${p.explored.length}/12`, pct: stats.organsPct * 100 },
            { icon: "route", label: "Étapes du parcours", v: `${p.steps.length}/8`, pct: stats.journeyPct * 100 },
            { icon: "trophy", label: "Moyenne meilleurs scores", v: `${Math.round(stats.quizPct * 100)}%`, pct: stats.quizPct * 100 },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-navy-50 text-aqua-600"><Icon name={c.icon} /></span>
              <p className="mt-3 font-display text-2xl font-extrabold text-navy-900">{c.v}</p>
              <p className="text-xs font-semibold text-navy-500">{c.label}</p>
              <Bar value={c.pct} className="mt-2" />
            </div>
          ))}
          <div className="col-span-full rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
            <h2 className="font-display text-base font-bold text-navy-900">Meilleur score par niveau</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {LEVELS.map((l) => (
                <div key={l}>
                  <div className="mb-1 flex justify-between text-xs font-semibold text-navy-600"><span>{l}</span><span>{Math.round((stats.best[l] ?? 0) * 100)}%</span></div>
                  <Bar value={(stats.best[l] ?? 0) * 100} color={l === "Débutant" ? "from-emerald-400 to-teal-500" : l === "Intermédiaire" ? "from-sky-400 to-blue-500" : "from-violet-400 to-fuchsia-500"} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-navy-100 bg-white p-5 shadow-sm">
          <h2 className="font-display text-lg font-extrabold text-navy-900">Scores aux quiz</h2>
          {results.length ? (
            <>
              <div className="mt-4 flex h-44 items-end gap-2 border-b border-navy-100 pb-1">
                {results.map((r) => {
                  const pc = Math.round((r.score / r.total) * 100);
                  return (
                    <div key={r.id} className="group relative flex flex-1 flex-col items-center justify-end" title={`${r.mode} · ${r.level} : ${r.score}/${r.total}`}>
                      <span className="mb-1 text-[10px] font-bold text-navy-500">{pc}</span>
                      <div className={cn("w-full max-w-[34px] rounded-t-lg transition-all", pc >= 60 ? "bg-gradient-to-t from-aqua-500 to-sky-400" : "bg-gradient-to-t from-rose-500 to-orange-400")} style={{ height: `${Math.max(6, pc) * 1.2}px` }} />
                    </div>
                  );
                })}
              </div>
              <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto pr-1 text-sm thin-scroll">
                {[...p.results].reverse().slice(0, 8).map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded-lg bg-navy-50 px-3 py-1.5"><span className="font-semibold text-navy-800">{r.mode} <span className="font-normal text-navy-500">· {r.level}</span></span><span className="font-bold text-navy-900">{r.score}/{r.total}</span></li>
                ))}
              </ul>
            </>
          ) : (
            <div className="mt-4 rounded-2xl bg-navy-50 p-6 text-center text-sm text-navy-600">Aucun quiz effectué pour l’instant.<br /><button onClick={() => go("quiz")} className="mt-3 rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">Faire un quiz</button></div>
          )}
        </section>

        <section className="rounded-3xl border border-navy-100 bg-white p-5 shadow-sm">
          <h2 className="font-display text-lg font-extrabold text-navy-900">Leçons importantes à revoir</h2>
          {stats.review.length ? (
            <ul className="mt-3 space-y-2">
              {stats.review.slice(0, 5).map(({ lesson, reasons }) => (
                <li key={lesson.id}>
                  <button onClick={() => go("lessons", { lesson: lesson.id })} className="flex w-full items-center gap-3 rounded-xl border border-navy-100 p-3 text-left transition hover:border-aqua-300 hover:bg-aqua-50">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-800 font-display font-extrabold text-aqua-300">{lesson.num}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-navy-900">{lesson.title}</span><span className="block text-xs text-amber-700">{reasons.join(" · ")}</span></span>
                    <Icon name="arrowRight" className="h-4 w-4 text-navy-400" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-2xl bg-emerald-50 p-5 text-sm font-semibold text-emerald-800">Bravo : toutes les leçons sont terminées et sans erreur récente !</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => go("lessons")} className="rounded-xl bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-700">Toutes les leçons</button>
            <button onClick={() => document.getElementById("revision")?.scrollIntoView({ behavior: "smooth" })} className="rounded-xl bg-aqua-100 px-4 py-2 text-sm font-semibold text-aqua-800 hover:bg-aqua-200">Mode révision</button>
            <button onClick={() => openClassroom()} className="rounded-xl bg-navy-50 px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-100">Mode classe</button>
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-navy-100 bg-white p-5 shadow-sm">
        <h2 className="font-display text-lg font-extrabold text-navy-900">Leçons</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {LESSONS.map((l) => {
            const done = p.lessons.includes(l.id);
            const miss = stats.missedByLesson[l.id] ?? 0;
            return (
              <li key={l.id}>
                <button onClick={() => go("lessons", { lesson: l.id })} className="flex w-full items-center gap-3 rounded-xl border border-navy-100 px-3 py-2.5 text-left hover:bg-navy-50">
                  <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full", done ? "bg-emerald-500 text-white" : "bg-navy-100 text-navy-500")}>{done ? <Icon name="check" className="h-4 w-4" /> : <span className="text-xs font-bold">{l.num}</span>}</span>
                  <span className="flex-1 truncate text-sm font-semibold text-navy-900">{l.title}</span>
                  {miss > 0 && <Pill className="bg-amber-100 text-amber-800">{miss} err.</Pill>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Revision />

      <div className="flex justify-end">
        <button onClick={() => { if (confirm("Effacer toute votre progression sur cet appareil ?")) reset(); }} className="text-xs font-semibold text-navy-400 underline hover:text-rose-600">Réinitialiser ma progression</button>
      </div>
    </div>
  );
}
