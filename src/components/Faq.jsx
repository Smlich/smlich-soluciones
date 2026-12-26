import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/faq.js';

export default function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="reveal-on-scroll relative px-4 py-14 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
            Preguntas frecuentes
          </p>
          <h2
            id="faq-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight text-ice sm:text-4xl"
          >
            Dudas habituales antes de empezar
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ice/75">
            Respuestas concretas sobre entregables, propiedad del código y cómo coordinamos cada
            etapa.
          </p>
        </div>

        <div className="mt-8 space-y-3 sm:mt-10">
          {FAQ_ITEMS.map((item) => (
            <details key={item.id} className="faq-item glass-card">
              <summary className="faq-summary flex min-h-12 cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-ice sm:px-6 sm:text-lg">
                <span>{item.question}</span>
                <ChevronDown
                  className="faq-chevron h-5 w-5 shrink-0 text-teal"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-sky/12 px-5 pt-4 pb-5 text-sm leading-relaxed text-ice/80 sm:px-6 sm:text-[15px]">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
