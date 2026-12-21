import { ArrowUpRight, CheckCircle2, Shield } from 'lucide-react';
import { CASE_STUDY } from '../data/case-study.js';

export default function CasoReal() {
  return (
    <section
      id="caso"
      aria-labelledby="caso-title"
      className="reveal-on-scroll relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="glass-card overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-6">
              <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
                En producción
              </p>
              <h2
                id="caso-title"
                className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
              >
                {CASE_STUDY.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ice/78">
                {CASE_STUDY.description}
              </p>

              <div className="mt-6">
                <a
                  href={CASE_STUDY.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full sm:w-auto"
                >
                  <span>Visitar el sitio</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {CASE_STUDY.screenshot && (
              <div className="min-w-0 lg:col-span-6">
                <figure className="overflow-hidden rounded-xl border border-sky/25 bg-abyss shadow-2xl">
                  <img
                    src={CASE_STUDY.screenshot.src}
                    width={CASE_STUDY.screenshot.width}
                    height={CASE_STUDY.screenshot.height}
                    alt={CASE_STUDY.screenshot.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full object-cover"
                  />
                </figure>
              </div>
            )}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(0,1.6fr)_minmax(0,0.85fr)_minmax(0,0.85fr)]">
            {CASE_STUDY.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-sky/20 bg-abyss/70 p-4"
              >
                <p className="whitespace-nowrap font-mono text-xl font-semibold text-teal sm:text-lg lg:text-[1.15rem] xl:text-xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-xs leading-snug text-ice/72">{metric.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-12">
            <div className="rounded-xl border border-sky/18 bg-abyss/55 p-5 sm:p-6 md:col-span-7">
              <h3 className="font-display text-lg font-bold text-ice">Funcionalidades</h3>
              <ul className="mt-4 space-y-2.5">
                {CASE_STUDY.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm leading-relaxed text-ice/80">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-teal/25 bg-surface/55 p-5 sm:p-6 md:col-span-5">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-ice">Seguridad por defecto</h3>
              </div>
              <ul className="mt-4 space-y-2.5">
                {CASE_STUDY.security.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ice/80">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
