import type { HeaderContent, NavItem, PageSection } from "@/content";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { ArtBand } from "@/components/sections/art-band";
import { Programmes } from "@/components/sections/programmes";
import { JoinCta } from "@/components/sections/join-cta";
import { Crew } from "@/components/sections/crew";
import { Voices } from "@/components/sections/voices";
import { Updates } from "@/components/sections/updates";
import {
  CtaSectionView,
  GallerySectionView,
  ImageSectionView,
  QuoteSectionView,
  TextSectionView,
} from "@/components/sections/prebuilt";

/**
 * Renders an ordered list of page sections. Shared by the public home page and
 * the admin draft preview so both always use the exact same components.
 */
export function SectionRenderer({
  sections,
  header,
  nav,
}: {
  sections: PageSection[];
  header: HeaderContent;
  nav: NavItem[];
}) {
  const visible = sections.filter((section) => !section.hidden);

  return (
    <>
      {visible.map((section, index) => {
        const nextAnchor = visible[index + 1]?.anchor;

        switch (section.type) {
          case "hero":
            return (
              <Hero
                key={section.id}
                anchor={section.anchor}
                data={section.data}
                sections={sections}
                header={header}
                nav={nav}
                scrollTarget={nextAnchor}
              />
            );
          case "about":
            return <About key={section.id} anchor={section.anchor} data={section.data} />;
          case "artBand":
            return <ArtBand key={section.id} anchor={section.anchor} data={section.data} />;
          case "programmes":
            return (
              <Programmes
                key={section.id}
                anchor={section.anchor}
                data={section.data}
                sections={sections}
              />
            );
          case "join":
            return (
              <JoinCta
                key={section.id}
                anchor={section.anchor}
                data={section.data}
                sections={sections}
              />
            );
          case "crew":
            return <Crew key={section.id} anchor={section.anchor} data={section.data} />;
          case "voices":
            return <Voices key={section.id} anchor={section.anchor} data={section.data} />;
          case "updates":
            return (
              <Updates
                key={section.id}
                anchor={section.anchor}
                data={section.data}
                sections={sections}
              />
            );
          case "text":
            return (
              <TextSectionView
                key={section.id}
                anchor={section.anchor}
                data={section.data}
                sections={sections}
              />
            );
          case "image":
            return <ImageSectionView key={section.id} anchor={section.anchor} data={section.data} />;
          case "gallery":
            return (
              <GallerySectionView key={section.id} anchor={section.anchor} data={section.data} />
            );
          case "quote":
            return <QuoteSectionView key={section.id} anchor={section.anchor} data={section.data} />;
          case "cta":
            return (
              <CtaSectionView
                key={section.id}
                anchor={section.anchor}
                data={section.data}
                sections={sections}
              />
            );
        }
      })}
    </>
  );
}
