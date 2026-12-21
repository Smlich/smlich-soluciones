import { useState } from 'react';
import { STACK_CATEGORIES, STACK_ITEMS } from '../data/stack.js';

export default function Stack() {
  const [activeCategory, setActiveCategory] = useState('Todos');

  const visibleItems =
    activeCategory === 'Todos'
      ? STACK_ITEMS
      : STACK_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="reveal-on-scroll relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
              Stack técnico
            </p>
            <h2
              id="stack-title"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
            >
              Tecnologías verificadas en producción
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ice/75">
              Filtrá por categoría para revisar las herramientas que usamos de forma consistente.
            </p>
          </div>

          <p className="font-mono text-xs text-sky/80">
            Mostrando {visibleItems.length} de {STACK_ITEMS.length}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrar tecnologías por categoría"
          className="mt-8 flex flex-wrap gap-2"
        >
          {STACK_CATEGORIES.map((category) => {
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

        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <li
              key={`${item.category}-${item.name}`}
              className="glass-card glass-card--interactive flex min-w-0 items-center justify-between gap-3 px-4 py-3.5"
            >
              <span className="truncate font-display text-sm font-semibold text-ice sm:text-[15px]">
                {item.name}
              </span>
              <span className="shrink-0 rounded-md border border-sky/20 bg-abyss/75 px-2.5 py-1 font-mono text-[11px] font-medium text-sky/90">
                {item.category}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
