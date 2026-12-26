import { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckSquare,
  Database,
  Gamepad2,
  MessageSquareText,
  SearchCheck,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { SOLUTION_CATEGORIES, SOLUTIONS } from '../data/solutions.js';

const ICONS = {
  Activity,
  Bot,
  CheckSquare,
  Database,
  Gamepad2,
  MessageSquareText,
  SearchCheck,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
};

export default function Soluciones() {
  const [activeCategory, setActiveCategory] = useState('Todas');

  const visibleSolutions =
    activeCategory === 'Todas'
      ? SOLUTIONS
      : SOLUTIONS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="soluciones"
      aria-labelledby="soluciones-title"
      className="reveal-on-scroll relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
              Soluciones para clientes
            </p>
            <h2
              id="soluciones-title"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
            >
              Qué podés sumar a tu proyecto
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ice/75">
              Filtrá por área para ver cada función explicada con un ejemplo concreto, para qué
              sirve al negocio y qué información útil aporta.
            </p>
          </div>

          <p className="font-mono text-xs text-sky/80">
            Mostrando {visibleSolutions.length} de {SOLUTIONS.length}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar soluciones por categoría"
          className="mt-8 flex flex-wrap gap-2"
        >
          {SOLUTION_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category)}
                className={
                  isActive
                    ? 'min-h-11 min-w-11 cursor-pointer rounded-full border border-teal bg-teal px-4 py-2.5 text-xs font-bold text-void shadow-[0_0_24px_-6px_rgba(86,224,204,0.7)] transition-colors sm:min-h-0 sm:min-w-0 sm:py-2 sm:text-sm'
                    : 'min-h-11 min-w-11 cursor-pointer rounded-full border border-sky/25 bg-surface/55 px-4 py-2.5 text-xs font-medium text-ice/80 transition-colors hover:border-teal/55 hover:text-ice sm:min-h-0 sm:min-w-0 sm:py-2 sm:text-sm'
                }
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleSolutions.map((solution) => {
            const Icon = ICONS[solution.icon] || Smartphone;
            return (
              <article
                key={solution.id}
                className="glass-card glass-card--interactive flex h-full flex-col p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal/40 bg-void/80 text-teal">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-sky/30 bg-void/80 px-3 py-1 font-mono text-[11px] font-medium text-sky">
                      {solution.category}
                    </span>
                  </div>

                  {solution.exampleLink && (
                    <a
                      href={solution.exampleLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-sky/25 bg-abyss/70 px-2.5 py-1 text-xs font-semibold text-teal transition-colors hover:border-teal/65 hover:text-ice"
                    >
                      <span>{solution.exampleLink.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-ice sm:text-xl">
                  {solution.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ice/75">
                  {solution.subtitle}
                </p>

                <dl className="mt-5 flex flex-1 flex-col gap-3.5">
                  <div className="rounded-xl border border-sky/15 bg-abyss/60 p-3.5">
                    <dt className="font-mono text-[11px] font-semibold tracking-wider text-teal uppercase">
                      Ejemplo concreto
                    </dt>
                    <dd className="mt-1.5 space-y-2.5 text-sm leading-relaxed text-ice/85">
                      <p>{solution.concreteExample}</p>
                      {solution.genericExample && (
                        <p className="rounded-lg border border-sky/22 bg-surface/55 px-3 py-2 text-xs leading-relaxed text-ice/85">
                          <span className="font-mono font-semibold text-sky">
                            Escenario ilustrativo genérico:
                          </span>{' '}
                          {solution.genericExample}
                        </p>
                      )}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-sky/15 bg-abyss/60 p-3.5">
                    <dt className="font-mono text-[11px] font-semibold tracking-wider text-sky uppercase">
                      Para qué sirve al negocio
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-ice/85">
                      {solution.businessValue}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-teal/20 bg-surface/45 p-3.5">
                    <dt className="font-mono text-[11px] font-semibold tracking-wider text-lime uppercase">
                      Qué información útil aporta
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-ice/85">
                      {solution.usefulInfo}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
