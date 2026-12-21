import { Check, LayoutTemplate, SearchCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { CAPABILITIES } from '../data/capabilities.js';

const ICONS = {
  LayoutTemplate,
  ShieldCheck,
  SearchCheck,
  Sparkles,
};

export default function Capacidades() {
  return (
    <section
      id="capacidades"
      aria-labelledby="capacidades-title"
      className="reveal-on-scroll relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
            Capacidades
          </p>
          <h2
            id="capacidades-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
          >
            Lo que aplicamos en cada proyecto
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ice/75">
            Cuatro áreas concretas, todas implementadas y verificadas en un producto real en
            producción.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {CAPABILITIES.map((cap) => {
            const Icon = ICONS[cap.icon];
            return (
              <article key={cap.id} className="glass-card glass-card--interactive p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal/30 bg-teal/10 text-teal">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-medium text-sky/75">{cap.tag}</span>
                </div>

                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ice">
                  {cap.title}
                </h3>

                <ul className="mt-4 space-y-2.5">
                  {cap.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ice/80">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
