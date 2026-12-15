import { site } from "@/content";
import { Logo } from "./logo";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-line bg-white">
      <div className="shell pt-14 lg:pt-20">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8">
          <div>
            <Logo />
            <p className="mt-5 max-w-[24ch] text-sm leading-relaxed text-muted">
              {site.footer.tagline}
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted/70 uppercase">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="link-underline text-sm text-ink/80 hover:text-blue"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted/70 uppercase">
              Say hello
            </p>
            <a
              href={`mailto:${site.contact.email}`}
              className="link-underline mt-4 inline-block text-sm break-all text-ink/80 hover:text-blue"
            >
              {site.contact.email}
            </a>
            <p className="mt-3 text-sm text-muted">{site.contact.location}</p>
            <a
              href="#home"
              className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted hover:text-blue"
            >
              Back to top
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 13V3m0 0L4 7m4-4 4 4"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Oversized editorial wordmark */}
      <div aria-hidden="true" className="mt-14 overflow-hidden select-none lg:mt-20">
        <p className="shell display pb-[0.14em] text-[clamp(2rem,8.4vw,7.8rem)] leading-[1] whitespace-nowrap text-[#eef3ff] uppercase">
          Masjid After Hours
        </p>
      </div>

      <div className="shell flex flex-col gap-3 border-t border-line py-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {site.brand.name}. All rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <p>{site.footer.note}</p>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <a
            href="/admin"
            className="text-muted/60 transition-colors hover:text-blue"
          >
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
}
