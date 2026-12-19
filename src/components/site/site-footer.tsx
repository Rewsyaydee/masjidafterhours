import Link from "next/link";
import type { Brand, Contact, FooterContent, NavItem, PageSection } from "@/content";
import { Plate } from "@/components/site/plate";
import { Wordmark } from "@/components/site/wordmark";
import { focalToPosition } from "@/lib/content/media";
import { resolveNavHref } from "@/lib/content/page";

/**
 * Footer — the second blue field. Wordmark left, contact and links right,
 * then a strip of artwork along the very bottom edge.
 */
export function SiteFooter({
  brand,
  contact,
  footer,
  nav,
  sections,
}: {
  brand: Brand;
  contact: Contact;
  footer: FooterContent;
  nav: NavItem[];
  sections: PageSection[];
}) {
  const links = nav
    .map((item) => ({ item, href: resolveNavHref(item, sections) }))
    .filter((entry): entry is { item: NavItem; href: string } => Boolean(entry.href));

  return (
    <footer className="edge pt-[clamp(2.5rem,5vw,4rem)]">
      <div className="bg-blue text-white">
        <div className="grid grid-cols-12 gap-x-0 gap-y-10 p-[clamp(1.5rem,4.5vw,4rem)] md:gap-x-8">
          <div className="col-span-12 md:col-span-5">
            <Wordmark brand={brand} size="lg" />
            <p className="mt-6 max-w-[22rem] text-[0.95rem] leading-[1.5] text-white/80">
              {footer.tagline}
            </p>
          </div>

          <div className="col-span-6 md:col-span-2 md:col-start-7">
            <p className="text-[0.6875rem] tracking-[0.16em] text-white/80 uppercase">
              {footer.goToLabel}
            </p>
            <ul className="mt-4 space-y-2 text-[0.95rem]">
              {links.map(({ item, href }) => (
                <li key={item.id}>
                  <a
                    href={href}
                    {...(href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="transition-colors duration-300 hover:text-white/75"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div id="contact" className="col-span-6 scroll-mt-24 md:col-span-3 md:col-start-10">
            <p className="text-[0.6875rem] tracking-[0.16em] text-white/80 uppercase">
              {footer.contactLabel}
            </p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-4 block break-words text-[0.95rem] underline decoration-white/40 underline-offset-4 transition-colors duration-300 hover:text-white/75"
            >
              {contact.email}
            </a>
            <p className="mt-4 text-[0.9rem] leading-[1.5] text-white/80">{contact.location}</p>
            <p className="mt-1 text-[0.9rem] leading-[1.5] text-white/80">{contact.note}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/25 px-[clamp(1.5rem,4.5vw,4rem)] py-5 text-[0.75rem] tracking-[0.08em] text-white/80 uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>{footer.legal}</p>
          <p>{footer.note}</p>
          <Link href="/credits" className="transition-colors duration-300 hover:text-white">
            {footer.creditsLabel}
          </Link>
        </div>
      </div>

      {footer.art.src ? (
        <Plate
          image={footer.art}
          position={focalToPosition(footer.art.focal, "50% 26%")}
          className="mt-3 h-[clamp(56px,7vw,96px)] w-full opacity-70"
          sizes="100vw"
          motion="plate"
          seed={7}
        />
      ) : null}
    </footer>
  );
}
