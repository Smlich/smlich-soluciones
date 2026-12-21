import { Check, LayoutTemplate, SearchCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { CAPABILITIES } from '../data/capabilities.js';
import Carousel from './Carousel.jsx';

const ICONS = {
  LayoutTemplate,
  ShieldCheck,
  SearchCheck,
  Sparkles,
};

export default function Capacidades() {
  const slides = CAPABILITIES.map((cap) => {
    const Icon = ICONS[cap.icon];
    return {
      id: cap.id,
      title: cap.title,
      content: (
        <article className="glass-card glass-card--interactive flex h-full flex-col overflow-hidden">
          <div className="relative aspect-video w-full overflow-hidden border-b border-sky/15 bg-void">
            <img
              src={cap.image.src}
              width={cap.image.width}
              height={cap.image.height}
              alt={cap.image.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-105"
            />
            <div className="card-media-overlay" aria-hidden="true" />
            <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal/40 bg-void/80 text-teal backdrop-blur-md">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="rounded-full border border-sky/30 bg-void/80 px-3 py-1 font-mono text-[11px] font-medium text-sky backdrop-blur-md">
                {cap.tag}
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold tracking-tight text-ice sm:text-xl">
              {cap.title}
            </h3>

            <ul className="mt-4 space-y-2.5">
              {cap.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ice/80"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ),
    };
  });

  return (
    <section
      id="capacidades"
      aria-labelledby="capacidades-title"
      className="reveal-on-scroll relative px-4 py-14 sm:px-6 sm:py-24 lg:px-8"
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
            producción. En móvil podés deslizar las tarjetas.
          </p>
        </div>

        <div className="mt-8 sm:mt-10">
          <Carousel
            label="Capacidades técnicas"
            slides={slides}
            variant="peek-mobile-grid-desktop"
          />
        </div>
      </div>
    </section>
  );
}
