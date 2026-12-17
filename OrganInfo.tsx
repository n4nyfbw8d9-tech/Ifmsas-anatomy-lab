import type { ReactNode } from "react";
import { Diagram2D } from "./Diagram2D";
import { Icon } from "./ui";
import { ORGANS, type OrganId } from "../data/organs";

function Sec({ title, icon, children, tone = "navy" }: { title: string; icon: string; children: ReactNode; tone?: "navy" | "aqua" }) {
  return (
    <section className="mt-5">
      <h4 className={`mb-1.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] ${tone === "aqua" ? "text-aqua-600" : "text-navy-500"}`}>
        <Icon name={icon} className="h-4 w-4" /> {title}
      </h4>
      <div className="text-[14px] leading-relaxed text-navy-800">{children}</div>
    </section>
  );
}

export function OrganInfo({ id, onLesson, onClassroom }: { id: OrganId; onLesson?: (lesson: string) => void; onClassroom?: () => void }) {
  const o = ORGANS[id];
  return (
    <article key={id} className="animate-fade-up">
      <header className="flex items-start gap-3">
        <span className="mt-1 h-10 w-1.5 rounded-full" style={{ background: o.color }} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-2xl font-extrabold leading-tight text-navy-900">{o.name}</h3>
          <p className="text-xs italic text-navy-500">{o.latin}</p>
          <span className="mt-1.5 inline-block rounded-full bg-aqua-100 px-2.5 py-0.5 text-[11px] font-bold text-aqua-700">{o.type}</span>
        </div>
      </header>

      <div className="mt-4 overflow-hidden rounded-2xl border border-navy-100 bg-gradient-to-b from-white to-navy-50 p-2">
        <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-widest text-navy-400">Illustration · schéma annoté</p>
        <Diagram2D crop={id} className="h-44 w-full sm:h-52" />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        {o.chiffres.map((c) => (
          <div key={c.label} className="rounded-xl bg-navy-50 px-3 py-2">
            <dt className="text-[10px] font-bold uppercase tracking-wider text-navy-400">{c.label}</dt>
            <dd className="font-display text-sm font-bold text-navy-800">{c.valeur}</dd>
          </div>
        ))}
      </dl>

      <Sec title="Localisation anatomique" icon="tag">{o.localisation}</Sec>
      <Sec title="Description" icon="info">{o.description}</Sec>
      <Sec title="Fonction principale" icon="star" tone="aqua"><strong className="text-navy-900">{o.fonction}</strong></Sec>
      <Sec title="Rôle dans la digestion" icon="route">{o.role}</Sec>

      <Sec title="Sécrétions et enzymes" icon="bolt">
        <ul className="space-y-2">
          {o.secretions.map((s) => (
            <li key={s.nom} className="rounded-xl border border-navy-100 bg-white px-3 py-2">
              <span className="font-bold text-navy-900">{s.nom}</span>
              <span className="block text-[13px] text-navy-600">{s.detail}</span>
            </li>
          ))}
        </ul>
      </Sec>

      <Sec title="Vocabulaire médical important" icon="book">
        <dl className="space-y-1.5">
          {o.vocabulaire.map((v) => (
            <div key={v.terme} className="text-[13px]">
              <dt className="inline font-bold text-aqua-700">{v.terme}</dt>
              <dd className="inline text-navy-700"> — {v.definition}</dd>
            </div>
          ))}
        </dl>
      </Sec>

      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[13px] leading-relaxed text-amber-900">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
          <Icon name="alert" className="h-4 w-4" /> Pour l’opérateur de stérilisation
        </p>
        {o.sterilisation}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {onLesson && (
          <button onClick={() => onLesson(o.lesson)} className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-navy-700">
            <Icon name="book" className="h-4 w-4" /> Leçon associée
          </button>
        )}
        {onClassroom && (
          <button onClick={onClassroom} className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-white px-3.5 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-50">
            <Icon name="presentation" className="h-4 w-4" /> Présenter en classe
          </button>
        )}
      </div>
    </article>
  );
}
