import { site } from "@/content";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { ArtBand } from "@/components/sections/art-band";
import { Programmes } from "@/components/sections/programmes";
import { JoinCta } from "@/components/sections/join-cta";
import { Crew } from "@/components/sections/crew";
import { Voices } from "@/components/sections/voices";
import { Updates } from "@/components/sections/updates";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MotionLayer } from "@/components/motion/motion-layer";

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
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-blue focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main id="main">
        <Hero />
        <About />
        <ArtBand
          src="/art/sultan-hassan-plate.jpg"
          position="50% 46%"
          height="h-[clamp(240px,34vw,440px)]"
          caption="The courtyard of Sultan Hassan · lithograph, 1849"
        />
        <Programmes />
        <JoinCta />
        <Crew />
        <Voices />
        <ArtBand
          src="/photos/arch-stair.jpg"
          position="50% 40%"
          height="h-[clamp(240px,34vw,440px)]"
          caption="The stair to the roof, half an hour after Isha"
        />
        <Updates />
      </main>

      <SiteFooter />

      <MotionLayer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
