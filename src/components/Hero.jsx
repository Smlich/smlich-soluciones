import { ArrowDownRight, MessageCircle, Terminal } from 'lucide-react';
import { BRAND_NAME, LOCATION, TERMINAL_CHECKS, WHATSAPP_URL } from '../data/site.js';

export default function Hero() {
  return (
    <section id="inicio" className="relative px-4 pt-10 pb-14 sm:px-6 sm:pt-18 sm:pb-24 lg:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-6">
          <p className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-sky/25 bg-surface/65 px-3 py-1.5 font-mono text-[11px] leading-snug font-medium tracking-wide text-sky backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:text-xs">
            <span className="status-beacon" aria-hidden="true" />
            <span>
              {BRAND_NAME} · {LOCATION}
            </span>
          </p>

          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-tight text-ice sm:text-5xl lg:text-[3.35rem]">
            Ingeniería web full-stack,{' '}
            <span className="text-gradient">SEO técnico e IA aplicada.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ice/78 sm:mt-6 sm:text-lg">
            Diseñamos y desarrollamos sitios y tiendas web rápidos, seguros y medibles. Cada
            tecnología que mostramos acá ya está funcionando en producción.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary min-h-12 w-full sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hablemos por WhatsApp</span>
            </a>

            <a href="#caso" className="btn-secondary min-h-12 w-full sm:w-auto">
              <span>Ver caso real</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <div className="glass-card terminal-shell overflow-hidden">
            {/* Visual futurista LCP con prioridad alta */}
            <div className="relative aspect-video w-full overflow-hidden border-b border-sky/15 bg-void">
              <img
                src="/images/hero/smlich-architecture.webp"
                width="1200"
                height="675"
                alt="Arquitectura modular futurista de paneles de cristal oscuro e iluminación cian y turquesa"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div className="hero-media-overlay" aria-hidden="true" />
            </div>

            <div className="relative">
              <div className="terminal-scanline" aria-hidden="true" />

              <div className="flex items-center justify-between gap-2 border-b border-sky/15 bg-abyss/80 px-3.5 py-2.5 sm:gap-3 sm:px-4">
                <div className="flex min-w-0 items-center gap-2">
                  <Terminal className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  <span className="font-mono text-[11px] leading-snug font-medium text-ice/80 sm:text-xs">
                    carnivoras-tucuman — verificación
                  </span>
                </div>
                <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-ice/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-sky/45" />
                  <span className="h-2.5 w-2.5 rounded-full bg-teal/80" />
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 p-4 font-mono text-xs leading-relaxed sm:grid-cols-2 sm:gap-x-4 sm:gap-y-3 sm:p-5">
                {TERMINAL_CHECKS.map((entry) => (
                  <div
                    key={entry.cmd}
                    className={`terminal-line ${entry.delayClass} rounded-lg border border-sky/12 bg-abyss/55 px-3 py-2.5 ${
                      entry.highlight ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <p className="text-sky/90">{entry.cmd}</p>
                    <p
                      className={
                        entry.highlight
                          ? 'mt-1 font-semibold text-lime'
                          : 'mt-1 text-teal'
                      }
                    >
                      {entry.result}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
