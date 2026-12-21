import { MessageCircle } from 'lucide-react';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../data/site.js';

export default function Contacto() {
  return (
    <section
      id="contacto"
      aria-labelledby="contacto-title"
      className="reveal-on-scroll relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="glass-card p-8 text-center sm:p-12">
          <p className="font-mono text-xs font-semibold tracking-widest text-teal uppercase">
            Contacto directo
          </p>
          <h2
            id="contacto-title"
            className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ice sm:text-5xl"
          >
            ¿Tenés un proyecto?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ice/78 sm:text-lg">
            Contanos qué necesitás y te respondemos por WhatsApp.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full px-8 py-4 text-base sm:w-auto"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Escribinos por WhatsApp</span>
            </a>

            <p className="font-mono text-sm font-medium text-sky">{WHATSAPP_DISPLAY}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
