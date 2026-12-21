import { ArrowUpRight, CheckCircle2, Shield } from 'lucide-react';
import { CASE_STUDY } from '../data/case-study.js';
import Carousel from './Carousel.jsx';

export default function CasoReal() {
  const slides = CASE_STUDY.slides.map((slide) => ({
    id: slide.id,
    title: slide.title,
    content: (
      <figure className="flex h-full flex-col overflow-hidden rounded-2xl border border-sky/22 bg-abyss/85 shadow-2xl">
        {slide.layout === 'mobile-pair' ? (
          <div className="relative flex aspect-[16/10] w-full items-center justify-center gap-3 overflow-hidden border-b border-sky/15 bg-void px-3 py-4 sm:gap-6 sm:px-8 sm:py-5">
            <div className="mobile-showcase-glow" aria-hidden="true" />
            {slide.images.map((img) => (
              <div key={img.src} className="phone-frame relative z-10 flex h-full flex-col items-center">
                <div className="phone-frame__screen h-full">
                  <img
                    src={img.src}
                    width={img.width}
                    height={img.height}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-auto object-cover object-top"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-sky/15 bg-void">
            <img
              src={slide.image.src}
              width={slide.image.width}
              height={slide.image.height}
              alt={slide.image.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          </div>
        )}

        <figcaption className="flex flex-1 flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <span className="inline-flex rounded-full border border-teal/35 bg-teal/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-teal">
              {slide.badge}
            </span>
            <h3 className="mt-2 font-display text-base font-bold text-ice sm:text-lg">
              {slide.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-ice/75 sm:text-sm">
              {slide.summary}
            </p>
          </div>

          <a
            href={slide.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sky/30 bg-surface/65 px-4 py-2 text-xs font-semibold text-ice transition-colors hover:border-teal/65 hover:text-teal sm:text-sm"
          >
            <span>{slide.linkLabel}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </figcaption>
      </figure>
    ),
  }));

  return (
    <section
      id="caso"
      aria-labelledby="caso-title"
      className="reveal-on-scroll relative px-4 py-14 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="glass-card overflow-hidden p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
                En producción
              </p>
              <h2
                id="caso-title"
                className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
              >
                {CASE_STUDY.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ice/78">
                {CASE_STUDY.description}
              </p>
            </div>

            <a
              href={CASE_STUDY.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary min-h-12 w-full shrink-0 sm:w-auto"
            >
              <span>Visitar el sitio</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Carrusel interactivo con 6 capturas reales de producción */}
          <div className="mt-8">
            <Carousel
              label="Capturas reales de Carnívoras Tucumán"
              slides={slides}
              variant="full"
            />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(0,1.6fr)_minmax(0,0.85fr)_minmax(0,0.85fr)]">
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

          <div className="mt-8 grid gap-6 md:grid-cols-12 lg:mt-10">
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
