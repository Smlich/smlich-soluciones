import { BRAND_NAME, LOCATION } from '../data/site.js';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-sky/15 bg-abyss/70 px-4 py-10 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <img
            src="/images/brand/smlich-soluciones.svg"
            alt=""
            width="32"
            height="32"
            loading="lazy"
            decoding="async"
            className="h-8 w-8 shrink-0"
          />
          <p className="text-sm text-ice/80">
            © {year} {BRAND_NAME} · {LOCATION}
          </p>
        </div>

        <p className="font-mono text-xs leading-relaxed text-sky/75">
          Este sitio: Vite + React + Tailwind CSS, prerenderizado y con CSP estricta.
        </p>
      </div>
    </footer>
  );
}
