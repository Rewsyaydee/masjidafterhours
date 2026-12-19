import type { Metadata } from "next";
import { site } from "@/content";
import { SectionRenderer } from "@/components/page/section-renderer";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MotionLayer } from "@/components/motion/motion-layer";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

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
        {site.header.skipToContentLabel || "Skip to content"}
      </a>

      <SiteHeader
        brand={site.brand}
        header={site.header}
        nav={site.nav}
        sections={site.sections}
      />

      <main id="main">
        <SectionRenderer sections={site.sections} />
      </main>

      <SiteFooter
        brand={site.brand}
        contact={site.contact}
        footer={site.footer}
        nav={site.nav}
        sections={site.sections}
      />

      <MotionLayer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
