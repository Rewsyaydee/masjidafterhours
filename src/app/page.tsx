import { site } from "@/content";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Programmes } from "@/components/sections/programmes";
import { Updates } from "@/components/sections/updates";
import { Join } from "@/components/sections/join";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.brand.name,
    alternateName: site.brand.shortName,
    description: site.seo.description,
    url: site.seo.url,
    email: site.contact.email,
    areaServed: site.contact.location,
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main id="main">
        <Hero />
        <About />
        <Programmes />
        <Updates />
        <Join />
      </main>

      <SiteFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
