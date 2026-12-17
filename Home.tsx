import { useMemo, useState } from "react";
import { Viewer3D } from "../components/Viewer3D";
import { Diagram2D } from "../components/Diagram2D";
import { Icon, Logo } from "../components/ui";
import { ORGAN_LIST, type OrganId } from "../data/organs";
import { useNav } from "../store/nav";

const FEATURES = [
  { page: "lab", icon: "cube", title: "Laboratoire 3D", text: "Faites pivoter le corps à 360°, zoomez, masquez ou isolez chaque organe, éclatez la vue et suivez le bol alimentaire." },
  { page: "journey", icon: "route", title: "Parcours de la digestion", text: "Huit étapes animées, de la mastication à l’élimination, avec étiquettes et explications pas à pas." },
  { page: "lessons", icon: "book", title: "7 leçons illustrées", text: "Anatomie, organes, glandes, étapes, enzymes, absorption et vocabulaire médical." },
  { page: "quiz", icon: "quiz", title: "Quiz et examens", text: "QCM, vrai/faux, étiquetage 3D et glisser-déposer, en trois niveaux avec correction immédiate." },
  { page: "classroom", icon: "presentation", title: "Mode classe", text: "Anatomie plein écran, grandes étiquettes, navigation au clavier, idéal pour le projecteur." },
  { page: "dashboard", icon: "chart", title: "Tableau de bord", text: "Progression, scores, mode révision par cartes et leçons importantes à revoir." },
] as const;

export default function Home() {
  const { go, openClassroom } = useNav();
  const [hover, setHover] = useState<OrganId | null>(null);
  const hoverOrgan = useMemo(() => ORGAN_LIST.find((o) => o.id === hover), [hover]);
  const options = useMemo(() => ({ autoRotate: true, labels: "off" as const, showSkeleton: true }), []);

  return (
    <div>
      {/* HERO */}
      <section className="stage-dark relative overflow-hidden text-white">
        <div className="grid-bg absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-16 lg:pt-14">
          <div className="animate-fade-up">
            <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-300/25 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-cyan-100 backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua-400" />
              Opérateur de Stérilisation · 1ʳᵉ année · IFMSAS
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl xl:text-6xl">
              Le système digestif humain,
              <span className="block bg-gradient-to-r from-aqua-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent">en 3D interactive.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cyan-50/80 sm:text-lg">
              Une plateforme d’anatomie médicale pour comprendre les organes, leurs fonctions, les étapes de la digestion et le vocabulaire essentiel — avec un modèle 3D que vous pouvez faire tourner, disséquer et animer.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => go("lab")} className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-aqua-400 to-sky-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-lg shadow-cyan-500/30 transition hover:scale-[1.03]">
                <Icon name="cube" /> Explorer l’anatomie 3D <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-1" />
              </button>
              <button onClick={() => go("journey")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/30 bg-white/5 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/10">
                <Icon name="route" /> Parcours de la digestion
              </button>
              <button onClick={() => openClassroom()} className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/30 bg-white/5 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/10">
                <Icon name="presentation" /> Mode classe
              </button>
            </div>
            <dl className="mt-9 grid max-w-lg grid-cols-4 gap-3">
              {[["12", "organes"], ["8", "étapes"], ["7", "leçons"], ["3", "niveaux"]].map(([n, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-center backdrop-blur">
                  <dt className="font-display text-2xl font-extrabold text-aqua-300">{n}</dt>
                  <dd className="text-[11px] font-medium uppercase tracking-wider text-cyan-100/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative h-[520px] overflow-hidden rounded-3xl border border-cyan-300/15 bg-navy-950/40 shadow-2xl shadow-black/40 sm:h-[620px]">
            <Viewer3D
              className="h-full w-full"
              options={options}
              onSelect={(id) => id && go("lab", { organ: id })}
              onHover={setHover}
              fallback={<Diagram2D dark onSelect={(id) => go("lab", { organ: id })} className="mx-auto h-full max-h-[560px]" />}
            />
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
              {["Faites pivoter", "Zoomez", "Cliquez sur un organe"].map((t) => (
                <span key={t} className="rounded-full bg-navy-950/60 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 ring-1 ring-cyan-300/20 backdrop-blur">{t}</span>
              ))}
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span className="rounded-xl bg-navy-950/70 px-3 py-2 text-xs font-semibold text-white ring-1 ring-cyan-300/20 backdrop-blur">
                {hoverOrgan ? hoverOrgan.name : "Modèle anatomique 3D temps réel"}
              </span>
              <span className="hidden rounded-lg bg-navy-950/60 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-aqua-300 sm:block">WebGL · Three.js</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-600">Votre parcours d’apprentissage</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">Tout pour maîtriser l’appareil digestif</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <button
              key={f.title}
              onClick={() => (f.page === "classroom" ? openClassroom() : go(f.page))}
              className="group relative overflow-hidden rounded-2xl border border-navy-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-aqua-300 hover:shadow-xl hover:shadow-cyan-900/10"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-600 text-aqua-300 transition group-hover:from-aqua-500 group-hover:to-sky-600 group-hover:text-white">
                <Icon name={f.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-navy-900">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{f.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-aqua-600">Ouvrir <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </button>
          ))}
        </div>
      </section>

      {/* ORGANS */}
      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_380px]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-600">Programme</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900">Les 12 structures à connaître</h2>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {ORGAN_LIST.map((o, i) => (
                <button key={o.id} onClick={() => go("lab", { organ: o.id })} onMouseEnter={() => setHover(o.id)} onMouseLeave={() => setHover(null)} className="group flex items-start gap-3 rounded-xl border border-navy-100 bg-navy-50/50 p-3 text-left transition hover:border-aqua-300 hover:bg-white hover:shadow-md">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold text-white" style={{ background: o.color }}>{i + 1}</span>
                  <span>
                    <span className="block font-display text-[15px] font-bold text-navy-900">{o.name}</span>
                    <span className="line-clamp-2 text-xs leading-snug text-navy-600">{o.fonction}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-navy-100 bg-gradient-to-b from-white to-navy-50 p-3 shadow-lg">
            <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-widest text-navy-400">Aperçu 2D · cliquez pour explorer</p>
            <Diagram2D selected={hover} onSelect={(id) => go("lab", { organ: id })} className="h-[520px] w-full" />
          </div>
        </div>
      </section>

      {/* STERILISATION */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-8 text-white sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-aqua-300">Pourquoi cette anatomie ?</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold">Comprendre le corps pour mieux retraiter les dispositifs</h2>
              <p className="mt-4 max-w-2xl text-cyan-50/80">
                Les endoscopes digestifs (gastroscopes, coloscopes, duodénoscopes) et les instruments de chirurgie digestive parcourent les organes étudiés ici. Connaître leur anatomie aide l’opérateur de stérilisation à comprendre les canaux, les zones à risque et la logique du prétraitement, du nettoyage et de la désinfection ou stérilisation.
              </p>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                ["Gastroscope", "bouche → pharynx → œsophage → estomac → duodénum"],
                ["Coloscope", "anus → rectum → côlon → iléon terminal"],
                ["Cœlioscopie", "cholécystectomie, appendicectomie… instruments stérilisés"],
              ].map(([a, b]) => (
                <li key={a} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <Icon name="check" className="mt-0.5 text-aqua-300" />
                  <span><strong className="text-white">{a}</strong> <span className="text-cyan-100/80">— {b}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-navy-100 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-navy-500 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-center">Support pédagogique — Opérateur de Stérilisation, 1ʳᵉ année, IFMSAS. Contenu à visée éducative.</p>
        </div>
      </footer>
    </div>
  );
}
