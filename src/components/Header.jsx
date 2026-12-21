import { MessageCircle } from 'lucide-react';
import { BRAND_NAME, NAV_LINKS, WHATSAPP_URL } from '../data/site.js';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-sky/15 bg-void/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <a
          href="#inicio"
          className="flex min-w-0 items-center gap-2.5 rounded-lg text-ice transition-opacity hover:opacity-90"
        >
          <img
            src="/images/brand/smlich-soluciones.svg"
            alt=""
            width="36"
            height="36"
            className="h-9 w-9 shrink-0"
          />
          <span className="truncate font-display text-base font-bold tracking-tight sm:text-lg">
            {BRAND_NAME}
          </span>
        </a>

        <nav aria-label="Navegación principal" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md text-sm font-medium text-ice/75 transition-colors hover:text-teal"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-teal/40 bg-teal/12 px-3.5 py-2 text-sm font-semibold text-teal transition-colors hover:border-teal/80 hover:bg-teal/20"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Barra móvil de acceso rápido (scroll horizontal nativo con touch-action) */}
      <nav
        aria-label="Accesos rápidos móviles"
        className="mobile-nav-strip border-t border-sky/12 bg-abyss/70 md:hidden"
      >
        <div className="flex items-center gap-2 px-4 py-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-sky/22 bg-surface/60 px-3.5 py-1.5 text-xs font-semibold text-ice/90 transition-colors hover:border-teal/60 hover:text-teal"
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
