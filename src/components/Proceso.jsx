import { Compass, Layers, Rocket, ShieldCheck } from 'lucide-react';
import { PROCESS_STEPS } from '../data/process.js';

const ICONS = {
  Compass,
  Layers,
  ShieldCheck,
  Rocket,
};

export default function Proceso() {
  return (
    <section
      id="proceso"
      aria-labelledby="proceso-title"
      className="reveal-on-scroll relative px-4 py-14 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
            Cómo trabajamos
          </p>
          <h2
            id="proceso-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
          >
            Un proceso claro, de la idea a producción
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ice/75">
            Cuatro etapas ordenadas para que sepas qué se construye, qué entregable recibís y cómo
            se verifica antes de publicar.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <li
                key={item.step}
                className="glass-card glass-card--interactive flex h-full flex-col p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal/35 bg-teal/10 text-teal">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-sky/85">
                    {item.step}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-ice">
                  {item.title}
                </h3>

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ice/78">
                  {item.description}
                </p>

                <p className="mt-4 border-t border-sky/12 pt-3 font-mono text-[11px] leading-snug text-teal/90">
                  Entregable: {item.deliverable}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
