import { useState } from "react";
import { Icon, Logo } from "./components/ui";
import Classroom from "./pages/Classroom";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Journey from "./pages/Journey";
import Lab from "./pages/Lab";
import Lessons from "./pages/Lessons";
import Quiz from "./pages/Quiz";
import { NavProvider, useNav, type Page } from "./store/nav";
import { ProgressProvider, useProgress } from "./store/progress";
import { cn } from "./utils/cn";

const LINKS: { id: Page; label: string; icon: string }[] = [
  { id: "home", label: "Accueil", icon: "home" },
  { id: "lab", label: "Laboratoire 3D", icon: "cube" },
  { id: "journey", label: "Parcours", icon: "route" },
  { id: "lessons", label: "Leçons", icon: "book" },
  { id: "quiz", label: "Quiz & examens", icon: "quiz" },
  { id: "dashboard", label: "Tableau de bord", icon: "chart" },
];

function Shell() {
  const { page, go, classroom, openClassroom } = useNav();
  const { stats } = useProgress();
  const [open, setOpen] = useState(false);

  if (classroom) return <Classroom />;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-50 h-16 border-b border-cyan-300/10 bg-navy-950/95 text-white backdrop-blur-xl no-print">
        <div className="mx-auto flex h-full max-w-[1800px] items-center gap-3 px-3 sm:px-5">
          <button onClick={() => go("home")} aria-label="Accueil" className="shrink-0"><Logo dark /></button>
          <nav className="ml-4 hidden flex-1 items-center gap-1 xl:flex" aria-label="Navigation principale">
            {LINKS.map((l) => (
              <button key={l.id} onClick={() => go(l.id)} aria-current={page === l.id ? "page" : undefined} className={cn("flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition", page === l.id ? "bg-white/12 text-aqua-300" : "text-cyan-50/75 hover:bg-white/8 hover:text-white")}>
                <Icon name={l.icon} className="hidden h-4 w-4 2xl:block" />{l.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => go("dashboard")} className="hidden items-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-xs font-bold text-cyan-100 hover:bg-white/15 2xl:flex" title="Progression globale">
              <span className="relative h-2 w-16 overflow-hidden rounded-full bg-white/15"><span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-aqua-400 to-sky-400" style={{ width: `${stats.overall}%` }} /></span>{stats.overall}%
            </button>
            <button onClick={() => openClassroom()} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-aqua-400 to-sky-500 px-3.5 py-2 text-sm font-bold text-navy-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.03]">
              <Icon name="presentation" className="h-4 w-4" /><span className="hidden sm:inline">Mode classe</span>
            </button>
            <button onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 xl:hidden"><Icon name={open ? "x" : "menu"} /></button>
          </div>
        </div>
        {open && (
          <nav className="absolute inset-x-0 top-16 animate-fade-up border-b border-cyan-300/10 bg-navy-950/98 p-3 shadow-2xl xl:hidden" aria-label="Navigation mobile">
            <div className="mx-auto grid max-w-lg gap-1 sm:grid-cols-2">
              {LINKS.map((l) => (
                <button key={l.id} onClick={() => { go(l.id); setOpen(false); }} className={cn("flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold", page === l.id ? "bg-white/12 text-aqua-300" : "text-cyan-50/80 hover:bg-white/8")}>
                  <Icon name={l.icon} />{l.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>
      <main key={page} className="flex-1 animate-fade-up">
        {page === "home" && <Home />}
        {page === "lab" && <Lab />}
        {page === "journey" && <Journey />}
        {page === "lessons" && <Lessons />}
        {page === "quiz" && <Quiz />}
        {page === "dashboard" && <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <NavProvider>
        <Shell />
      </NavProvider>
    </ProgressProvider>
  );
}
