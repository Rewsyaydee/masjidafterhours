"use client";

import type { NavItem, TitleLine } from "@/content";
import { createNewCredit, newId } from "@/lib/content/defaults";
import {
  findSection,
  navTargetWarning,
  sectionOptions,
} from "@/lib/content/page";
import { ButtonEditor } from "./button-editor";
import {
  Field,
  Panel,
  Repeater,
  SelectField,
  StringListEditor,
  TitleLinesEditor,
} from "./field";
import { ImageField } from "./image-field";
import { useWorkspace } from "./workspace";

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

export function HeaderEditor() {
  const { draft, update } = useWorkspace();
  const { header, nav, sections } = draft;

  function patchHeader(next: Partial<typeof header>) {
    update((current) => ({ ...current, header: { ...current.header, ...next } }));
  }

  function addNavItem(): NavItem {
    return {
      id: newId("nav"),
      label: "New link",
      action: "section",
      target: sections.find((section) => !section.hidden)?.id ?? sections[0]?.id ?? "hero",
    };
  }

  return (
    <>
      <Panel title="Header button" description="The small pill button on the right side of the header.">
        <ButtonEditor
          title="Header button"
          button={header.cta}
          onChange={(cta) => patchHeader({ cta })}
        />
      </Panel>

      <Panel
        title="Menu links"
        description="Links shown in the top menu and the footer. Each link can jump to a section on the page or open a web address."
      >
        <Repeater
          items={nav}
          onChange={(nextNav) => update((current) => ({ ...current, nav: nextNav }))}
          create={addNavItem}
          itemTitle={(item, index) => item.label.trim() || `Link ${index + 1}`}
          addLabel="Add a menu link"
          getKey={(item) => item.id}
          renderItem={(item, onChange) => {
            const warning = navTargetWarning(item, sections);
            const options = sectionOptions(sections);
            if (item.action === "section" && !findSection(sections, item.target)) {
              options.unshift({ value: item.target, label: "Missing section" });
            }
            return (
              <>
                <Field
                  label="Link text"
                  value={item.label}
                  onChange={(label) => onChange({ ...item, label })}
                />
                <SelectField
                  label="Where should it go?"
                  value={item.action}
                  options={[
                    { value: "section", label: "Jumps to a section on the page" },
                    { value: "url", label: "Opens a web link" },
                  ]}
                  onChange={(action) =>
                    onChange({
                      ...item,
                      action,
                      target:
                        action === "section"
                          ? sections.find((section) => !section.hidden)?.id ?? sections[0]?.id ?? "hero"
                          : "",
                    })
                  }
                />
                {item.action === "section" ? (
                  <SelectField
                    label="Section"
                    value={item.target}
                    options={options}
                    onChange={(target) => onChange({ ...item, target })}
                  />
                ) : (
                  <Field
                    label="Web address"
                    hint="Paste a full link such as https://…"
                    value={item.target}
                    onChange={(target) => onChange({ ...item, target })}
                  />
                )}
                {warning ? (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                    {warning}
                  </p>
                ) : null}
              </>
            );
          }}
        />
      </Panel>

      <Panel
        title="Hero navbar logo"
        description="The centred logo in the hero navbar comes from src/config/siteConfig.ts. Replace public/assets/client-logo.png or update the logo path, alt text and height there; a text wordmark is shown automatically if the image is missing."
      >
        <p className="text-[12.5px] leading-relaxed text-muted">
          This is separate from the footer and Credits logo in Site details.
        </p>
      </Panel>

      <Panel
        title="Menu wording for screen readers"
        description="These short labels are not shown on the page; they are read aloud by screen readers."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Desktop menu label"
            value={header.primaryNavLabel}
            onChange={(primaryNavLabel) => patchHeader({ primaryNavLabel })}
          />
          <Field
            label="Mobile menu label"
            value={header.mobileNavLabel}
            onChange={(mobileNavLabel) => patchHeader({ mobileNavLabel })}
          />
          <Field
            label="Open menu button label"
            value={header.openMenuLabel}
            onChange={(openMenuLabel) => patchHeader({ openMenuLabel })}
          />
          <Field
            label="Close menu button label"
            value={header.closeMenuLabel}
            onChange={(closeMenuLabel) => patchHeader({ closeMenuLabel })}
          />
          <div className="sm:col-span-2">
            <Field
              label="Skip-to-content link"
              hint="The first link keyboard visitors reach; it jumps straight to the page content."
              value={header.skipToContentLabel}
              onChange={(skipToContentLabel) => patchHeader({ skipToContentLabel })}
            />
          </div>
        </div>
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Footer                                                                     */
/* -------------------------------------------------------------------------- */

export function FooterEditor() {
  const { draft, update } = useWorkspace();
  const { footer } = draft;

  function patchFooter(next: Partial<typeof footer>) {
    update((current) => ({ ...current, footer: { ...current.footer, ...next } }));
  }

  return (
    <>
      <Panel title="Footer words">
        <Field
          label="Tagline under the logo"
          value={footer.tagline}
          onChange={(tagline) => patchFooter({ tagline })}
        />
        <Field
          label="Small note on the bottom strip"
          value={footer.note}
          onChange={(note) => patchFooter({ note })}
        />
        <Field
          label="Copyright line"
          value={footer.legal}
          onChange={(legal) => patchFooter({ legal })}
        />
      </Panel>

      <Panel title="Section headings">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            label="Links heading"
            hint="Above the page links."
            value={footer.goToLabel}
            onChange={(goToLabel) => patchFooter({ goToLabel })}
          />
          <Field
            label="Contact heading"
            hint="Above the email and location."
            value={footer.contactLabel}
            onChange={(contactLabel) => patchFooter({ contactLabel })}
          />
          <Field
            label="Credits link text"
            value={footer.creditsLabel}
            onChange={(creditsLabel) => patchFooter({ creditsLabel })}
          />
        </div>
      </Panel>

      <Panel title="Bottom artwork">
        <ImageField
          label="Footer artwork"
          hint="The thin strip of artwork at the very bottom of the footer."
          image={footer.art}
          onChange={(art) => patchFooter({ art })}
          allowDecorative
          previewAspect="aspect-[16/5]"
          seed={7}
        />
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Site details                                                               */
/* -------------------------------------------------------------------------- */

export function SiteDetailsEditor() {
  const { draft, update } = useWorkspace();
  const { brand, seo, contact } = draft;

  function patchBrand(next: Partial<typeof brand>) {
    update((current) => ({ ...current, brand: { ...current.brand, ...next } }));
  }

  function patchSeo(next: Partial<typeof seo>) {
    update((current) => ({ ...current, seo: { ...current.seo, ...next } }));
  }

  function patchContact(next: Partial<typeof contact>) {
    update((current) => ({ ...current, contact: { ...current.contact, ...next } }));
  }

  return (
    <>
      <Panel title="Brand" description="The name, tagline and logo used across the site.">
        <Field
          label="Site name"
          value={brand.name}
          onChange={(name) => patchBrand({ name })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Short name"
            hint="Used in small spaces and search results."
            value={brand.shortName}
            onChange={(shortName) => patchBrand({ shortName })}
          />
          <Field
            label="Initials"
            hint="Two or three letters."
            value={brand.initials}
            onChange={(initials) => patchBrand({ initials })}
          />
        </div>
        <Field
          label="Tagline"
          value={brand.tagline}
          onChange={(tagline) => patchBrand({ tagline })}
        />
        <StringListEditor
          label="Logo text lines"
          hint="Stacked lines of text used as the logo when no logo image is added."
          items={brand.wordmarkLines}
          addLabel="Add a line"
          onChange={(wordmarkLines) => patchBrand({ wordmarkLines })}
        />
        <ImageField
          label="Logo image (optional)"
          hint="If you add a logo, it replaces the text logo in the header, footer and other pages."
          image={brand.logo}
          allowDecorative={false}
          showCrop={false}
          fit="contain"
          previewAspect="aspect-[16/6]"
          onChange={(logo) =>
            patchBrand({
              logo:
                logo.src && !logo.alt.trim() && !logo.decorative
                  ? { ...logo, alt: brand.name }
                  : logo,
            })
          }
        />
      </Panel>

      <Panel
        title="Browser tab and search results"
        description="What people see in the browser tab, in Google results and when the site is shared."
      >
        <Field
          label="Browser tab title"
          value={seo.title}
          onChange={(title) => patchSeo({ title })}
        />
        <Field
          label="Google description"
          hint="One or two clear sentences about the site."
          textarea
          rows={3}
          value={seo.description}
          onChange={(description) => patchSeo({ description })}
        />
        <Field
          label="Social share headline"
          hint="The big heading on the preview card when someone shares the site."
          value={seo.ogHeadline}
          onChange={(ogHeadline) => patchSeo({ ogHeadline })}
        />
        <StringListEditor
          label="Search keywords"
          hint="A few words that describe the site."
          items={seo.keywords}
          addLabel="Add a keyword"
          onChange={(keywords) => patchSeo({ keywords })}
        />
        <Field
          label="Website address"
          hint="The full address of the live site, starting with https://"
          value={seo.url}
          onChange={(url) => patchSeo({ url })}
        />
      </Panel>

      <Panel title="Contact details" description="Used in the footer and in the site's contact information.">
        <Field
          label="Email address"
          type="email"
          value={contact.email}
          onChange={(email) => patchContact({ email })}
        />
        <Field
          label="Location"
          value={contact.location}
          onChange={(location) => patchContact({ location })}
        />
        <Field
          label="Short contact note"
          textarea
          rows={2}
          value={contact.note}
          onChange={(note) => patchContact({ note })}
        />
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Credits page                                                               */
/* -------------------------------------------------------------------------- */

export function CreditsPageEditor() {
  const { draft, update } = useWorkspace();
  const page = draft.creditsPage;

  function patchPage(next: Partial<typeof page>) {
    update((current) => ({
      ...current,
      creditsPage: { ...current.creditsPage, ...next },
    }));
  }

  return (
    <>
      <Panel title="Page heading" description="The words at the top of the Credits page.">
        <Field
          label="Browser tab title"
          value={page.metaTitle}
          onChange={(metaTitle) => patchPage({ metaTitle })}
        />
        <Field
          label="Google description"
          textarea
          rows={2}
          value={page.metaDescription}
          onChange={(metaDescription) => patchPage({ metaDescription })}
        />
        <Field
          label="Small line above the heading"
          value={page.eyebrow}
          onChange={(eyebrow) => patchPage({ eyebrow })}
        />
        <Field
          label="Heading"
          value={page.title}
          onChange={(title) => patchPage({ title })}
        />
        <Field
          label="Introduction"
          textarea
          rows={4}
          value={page.intro}
          onChange={(intro) => patchPage({ intro })}
        />
        <Field
          label="Top button text"
          value={page.backLabel}
          onChange={(backLabel) => patchPage({ backLabel })}
        />
        <Field
          label="Word for the licence link"
          hint="Shown after each licence name when a licence link exists."
          value={page.licenceLinkLabel}
          onChange={(licenceLinkLabel) => patchPage({ licenceLinkLabel })}
        />
        <Field
          label="Colophon at the bottom"
          hint="The small paragraph about typefaces and tools."
          textarea
          rows={2}
          value={page.colophon}
          onChange={(colophon) => patchPage({ colophon })}
        />
      </Panel>

      <Panel
        title="Credits list"
        description="Attribution lines for the drawings, photographs and other assets shown on the site."
      >
        <Repeater
          items={page.entries}
          onChange={(entries) => patchPage({ entries })}
          create={() => createNewCredit(page.entries)}
          itemTitle={(entry, index) => entry.title.trim() || `Credit ${index + 1}`}
          addLabel="Add a credit"
          getKey={(entry) => entry.id}
          confirmRemove={(entry) => `Remove “${entry.title.trim() || "this credit"}”?`}
          renderItem={(entry, onChange) => (
            <>
              <Field
                label="Title"
                value={entry.title}
                onChange={(title) => onChange({ ...entry, title })}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Creator or maker"
                  value={entry.maker}
                  onChange={(maker) => onChange({ ...entry, maker })}
                />
                <Field
                  label="Date"
                  value={entry.date}
                  onChange={(date) => onChange({ ...entry, date })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Licence"
                  value={entry.licence}
                  onChange={(licence) => onChange({ ...entry, licence })}
                />
                <Field
                  label="Licence link (optional)"
                  value={entry.licenceUrl ?? ""}
                  onChange={(licenceUrl) => onChange({ ...entry, licenceUrl })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Source name"
                  value={entry.source}
                  onChange={(source) => onChange({ ...entry, source })}
                />
                <Field
                  label="Source link"
                  value={entry.sourceUrl}
                  onChange={(sourceUrl) => onChange({ ...entry, sourceUrl })}
                />
              </div>
              <Field
                label="Note (optional)"
                hint="For example, how the image was cropped or changed."
                textarea
                rows={2}
                value={entry.note ?? ""}
                onChange={(note) => onChange({ ...entry, note })}
              />
            </>
          )}
        />
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 404 page                                                                   */
/* -------------------------------------------------------------------------- */

export function NotFoundEditor() {
  const { draft, update } = useWorkspace();
  const page = draft.notFoundPage;

  function patchPage(next: Partial<typeof page>) {
    update((current) => ({
      ...current,
      notFoundPage: { ...current.notFoundPage, ...next },
    }));
  }

  return (
    <Panel title="404 page" description="Shown when someone visits a web address that does not exist.">
      <Field
        label="Small line above the heading"
        value={page.eyebrow}
        onChange={(eyebrow) => patchPage({ eyebrow })}
      />
      <TitleLinesEditor
        label="Main heading"
        hint="Use the Aa button to make part of the heading italic."
        lines={page.title}
        onChange={(title: TitleLine[]) => patchPage({ title })}
      />
      <Field
        label="Text underneath"
        textarea
        rows={2}
        value={page.body}
        onChange={(body) => patchPage({ body })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Home link text"
          value={page.homeCtaLabel}
          onChange={(homeCtaLabel) => patchPage({ homeCtaLabel })}
        />
        <Field
          label="Top button text"
          value={page.pillLabel}
          onChange={(pillLabel) => patchPage({ pillLabel })}
        />
      </div>
    </Panel>
  );
}
