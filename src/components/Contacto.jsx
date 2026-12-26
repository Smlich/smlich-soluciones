import { useState } from 'react';
import { MessageCircle, RotateCcw } from 'lucide-react';
import { WHATSAPP_DISPLAY } from '../data/site.js';
import {
  CONTACT_GOALS,
  CONTACT_SOLUTIONS,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from '../data/contact.js';

export default function Contacto() {
  const [selectedSolution, setSelectedSolution] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState(null);

  const previewMessage = buildWhatsAppMessage(selectedSolution, selectedGoal);
  const whatsappUrl = buildWhatsAppUrl(selectedSolution, selectedGoal);
  const hasSelection = Boolean(selectedSolution || selectedGoal);

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-title"
      className="reveal-on-scroll relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="glass-card p-6 sm:p-10 lg:p-12">
          <div className="text-center">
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
              Contanos qué necesitás y te respondemos por WhatsApp. Si elegís opciones abajo, te
              armamos el mensaje listo para enviar.
            </p>
          </div>

          <div className="mt-8 space-y-5 rounded-2xl border border-sky/18 bg-abyss/60 p-4 sm:p-6">
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-sky/90 uppercase">
                1. Tipo de solución (opcional)
              </p>
              <div
                role="group"
                aria-label="Elegir tipo de solución"
                className="mt-2.5 flex flex-wrap gap-2"
              >
                {CONTACT_SOLUTIONS.map((item) => {
                  const isActive = selectedSolution === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedSolution(isActive ? null : item.id)}
                      className={
                        isActive
                          ? 'min-h-11 cursor-pointer rounded-full border border-teal bg-teal px-4 py-2 text-xs font-bold text-void transition-colors sm:text-sm'
                          : 'min-h-11 cursor-pointer rounded-full border border-sky/25 bg-surface/55 px-4 py-2 text-xs font-medium text-ice/85 transition-colors hover:border-teal/55 hover:text-ice sm:text-sm'
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-sky/90 uppercase">
                2. Objetivo principal (opcional)
              </p>
              <div
                role="group"
                aria-label="Elegir objetivo principal"
                className="mt-2.5 flex flex-wrap gap-2"
              >
                {CONTACT_GOALS.map((item) => {
                  const isActive = selectedGoal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedGoal(isActive ? null : item.id)}
                      className={
                        isActive
                          ? 'min-h-11 cursor-pointer rounded-full border border-teal bg-teal px-4 py-2 text-xs font-bold text-void transition-colors sm:text-sm'
                          : 'min-h-11 cursor-pointer rounded-full border border-sky/25 bg-surface/55 px-4 py-2 text-xs font-medium text-ice/85 transition-colors hover:border-teal/55 hover:text-ice sm:text-sm'
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-teal/20 bg-void/75 p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] font-medium text-teal uppercase">
                  Vista previa del mensaje
                </p>
                {hasSelection && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSolution(null);
                      setSelectedGoal(null);
                    }}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] font-medium text-sky/85 transition-colors hover:text-teal"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Limpiar selección</span>
                  </button>
                )}
              </div>
              <p
                data-whatsapp-preview
                className="mt-2 font-mono text-xs leading-relaxed text-ice/88 sm:text-[13px]"
              >
                {previewMessage}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 text-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary min-h-12 w-full px-8 py-4 text-base sm:w-auto"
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
