"use client";

import type {
  AboutData,
  ArtBandData,
  CrewData,
  CtaSectionData,
  GallerySectionData,
  HeroData,
  ImageSectionData,
  JoinData,
  PageSection,
  ProgrammeCategory,
  ProgrammesData,
  QuoteSectionData,
  TextSectionData,
  UpdatesData,
  VoicesData,
} from "@/content";
import {
  createNewPost,
  createNewProgramme,
  defaultButton,
  emptyGalleryItem,
} from "@/lib/content/defaults";
import { updateSection } from "@/lib/content/mutations";
import { HEIGHT_OPTIONS } from "@/lib/content/page";
import { ButtonEditor } from "./button-editor";
import {
  Field,
  Panel,
  Repeater,
  SelectField,
  StringListEditor,
  TitleLinesEditor,
  Toggle,
} from "./field";
import { ImageField } from "./image-field";
import { useWorkspace } from "./workspace";

function usePatchSection<T>(sectionId: string) {
  const { update } = useWorkspace();
  return (data: T) => {
    update((current) =>
      updateSection(current, sectionId, (section) => ({ ...section, data }) as PageSection),
    );
  };
}

function firstButtonTarget(sections: PageSection[], excludeId?: string): string {
  const candidate = sections.find(
    (section) => section.id !== excludeId && section.id !== "hero" && !section.hidden,
  );
  return candidate?.id ?? sections[0]?.id ?? "hero";
}

/* -------------------------------------------------------------------------- */
/* Core sections                                                              */
/* -------------------------------------------------------------------------- */

function HeroEditor({ sectionId, data }: { sectionId: string; data: HeroData }) {
  const patch = usePatchSection<HeroData>(sectionId);

  return (
    <>
      <Panel title="Main words" description="The first thing a visitor reads.">
        <Field
          label="Small line above the headline"
          value={data.eyebrow}
          onChange={(value) => patch({ ...data, eyebrow: value })}
        />
        <TitleLinesEditor
          lines={data.title}
          onChange={(title) => patch({ ...data, title })}
        />
        <Field
          label="Introduction"
          textarea
          rows={3}
          value={data.lead}
          onChange={(value) => patch({ ...data, lead: value })}
        />
        <StringListEditor
          label="Small facts under the buttons"
          hint="Short points shown in one line. Leave the list empty to hide it."
          items={data.microPoints}
          addLabel="Add a fact"
          onChange={(microPoints) => patch({ ...data, microPoints })}
        />
      </Panel>

      <Panel title="Buttons">
        <ButtonEditor
          title="Main button"
          button={data.primaryCta}
          onChange={(primaryCta) => patch({ ...data, primaryCta })}
        />
        <ButtonEditor
          title="Second button"
          button={data.secondaryCta}
          onChange={(secondaryCta) => patch({ ...data, secondaryCta })}
        />
      </Panel>

      <Panel
        title="Top artwork"
        description="The artwork sits in its own band above the headline. It never sits behind the words, so a colour, dark or light photo all work without blending into the text."
      >
        <ImageField
          label="Hero artwork"
          image={data.art.image}
          onChange={(image) => patch({ ...data, art: { ...data.art, image } })}
          allowDecorative
          previewAspect="aspect-[16/6]"
          seed={1}
        />
        <SelectField
          label="Artwork height"
          value={data.art.height}
          options={HEIGHT_OPTIONS}
          onChange={(height) => patch({ ...data, art: { ...data.art, height } })}
        />
        <Toggle
          label="Soften the bottom edge"
          hint="Adds a gentle fade so the artwork eases into the page."
          checked={data.art.fade}
          onChange={(fade) => patch({ ...data, art: { ...data.art, fade } })}
        />
      </Panel>

      <Panel
        title="Scrolling message bar"
        description="Short notices that scroll in a line under the hero. Leave the list empty to hide the bar."
      >
        <StringListEditor
          label="Messages"
          items={data.ticker.map((item) => item.text)}
          addLabel="Add a message"
          onChange={(texts) => patch({ ...data, ticker: texts.map((text) => ({ text })) })}
        />
      </Panel>

      <Panel title="Accessibility">
        <Field
          label="Scroll-down button label"
          hint="Read aloud by screen readers for the round down-arrow button under the hero."
          value={data.scrollAriaLabel}
          onChange={(scrollAriaLabel) => patch({ ...data, scrollAriaLabel })}
        />
      </Panel>
    </>
  );
}

function AboutEditor({ sectionId, data }: { sectionId: string; data: AboutData }) {
  const patch = usePatchSection<AboutData>(sectionId);

  return (
    <>
      <Panel title="Photo">
        <ImageField
          label="About photo"
          hint="Shown in the tall arch frame beside the story."
          image={data.image}
          onChange={(image) => patch({ ...data, image })}
          allowDecorative={false}
          seed={2}
        />
        <Field
          label="Photo caption"
          hint="Small line under the photo. Leave empty to hide it."
          value={data.imageCaption}
          onChange={(imageCaption) => patch({ ...data, imageCaption })}
        />
      </Panel>

      <Panel title="Words">
        <Field
          label="Small line above the heading"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Heading"
          value={data.title}
          onChange={(title) => patch({ ...data, title })}
        />
        <Field
          label="Opening line"
          textarea
          rows={2}
          value={data.lead}
          onChange={(lead) => patch({ ...data, lead })}
        />
        <StringListEditor
          label="Story paragraphs"
          items={data.body}
          textarea
          rows={3}
          addLabel="Add a paragraph"
          onChange={(body) => patch({ ...data, body })}
        />
      </Panel>

      <Panel
        title="Mission, vision and purpose"
        description="The short statements under the story. Rename, edit, reorder or remove them."
      >
        <Repeater
          items={data.tenets}
          onChange={(tenets) => patch({ ...data, tenets })}
          create={() => ({ label: "New heading", body: "" })}
          itemTitle={(_item, index) => `Point ${index + 1}`}
          addLabel="Add a point"
          confirmRemove={() => "Remove this point from the About section?"}
          renderItem={(item, onChange) => (
            <>
              <Field
                label="Label"
                value={item.label}
                onChange={(label) => onChange({ ...item, label })}
              />
              <Field
                label="Text"
                textarea
                rows={2}
                value={item.body}
                onChange={(body) => onChange({ ...item, body })}
              />
            </>
          )}
        />
      </Panel>
    </>
  );
}

function ArtBandEditor({ sectionId, data }: { sectionId: string; data: ArtBandData }) {
  const patch = usePatchSection<ArtBandData>(sectionId);

  return (
    <Panel
      title="Art band"
      description="A full-width strip of artwork or photography. It stays on its own, separate from headlines and body text."
    >
      <ImageField
        label="Artwork"
        image={data.image}
        onChange={(image) => patch({ ...data, image })}
        allowDecorative
        previewAspect="aspect-[16/6]"
        seed={5}
      />
      <SelectField
        label="Band height"
        value={data.height}
        options={HEIGHT_OPTIONS}
        onChange={(height) => patch({ ...data, height })}
      />
      <Toggle
        label="Soften the bottom edge"
        hint="Adds a gentle fade so the artwork eases into the page."
        checked={data.fade}
        onChange={(fade) => patch({ ...data, fade })}
      />
      <Field
        label="Caption"
        hint="Small line under the band. Leave empty to hide it."
        value={data.caption}
        onChange={(caption) => patch({ ...data, caption })}
      />
    </Panel>
  );
}

const CATEGORY_FALLBACK: Record<ProgrammeCategory, string> = {
  circles: "Circles",
  service: "Service",
  community: "Community",
  ramadan: "Ramadan",
};

const FILTER_FIELD_LABELS: Record<string, string> = {
  all: "“All” filter text",
  circles: "Circles category name",
  service: "Service category name",
  community: "Community category name",
  ramadan: "Ramadan category name",
};

function ProgrammesEditor({ sectionId, data }: { sectionId: string; data: ProgrammesData }) {
  const patch = usePatchSection<ProgrammesData>(sectionId);
  const categoryOptions = (Object.keys(CATEGORY_FALLBACK) as ProgrammeCategory[]).map((id) => ({
    value: id,
    label: data.filters.find((filter) => filter.id === id)?.label || CATEGORY_FALLBACK[id],
  }));

  return (
    <>
      <Panel title="Heading">
        <Field
          label="Small line above the heading"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Heading"
          value={data.title}
          onChange={(title) => patch({ ...data, title })}
        />
        <Field
          label="Introduction"
          textarea
          rows={2}
          value={data.lead}
          onChange={(lead) => patch({ ...data, lead })}
        />
      </Panel>

      <Panel
        title="Filter button names"
        description="These are the filter buttons above the list. The four categories stay the same; you can rename how they appear."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {data.filters.map((filter) => (
            <Field
              key={filter.id}
              label={FILTER_FIELD_LABELS[filter.id] ?? filter.id}
              value={filter.label}
              onChange={(label) =>
                patch({
                  ...data,
                  filters: data.filters.map((item) =>
                    item.id === filter.id ? { ...item, label } : item,
                  ),
                })
              }
            />
          ))}
        </div>
      </Panel>

      <Panel title="Programmes" description="The list of programmes shown on the page.">
        <Repeater
          items={data.items}
          onChange={(items) => patch({ ...data, items })}
          create={() => createNewProgramme(data.items)}
          itemTitle={(item, index) => item.title.trim() || `Programme ${index + 1}`}
          addLabel="Add a programme"
          getKey={(item) => item.id}
          confirmRemove={(item) =>
            `Remove “${item.title.trim() || "this programme"}” from the list?`
          }
          renderItem={(item, onChange, index) => (
            <>
              <Field
                label="Name"
                value={item.title}
                onChange={(title) => onChange({ ...item, title })}
              />
              <SelectField
                label="Category"
                value={item.category}
                options={categoryOptions}
                onChange={(category) => onChange({ ...item, category })}
              />
              <Field
                label="Short summary"
                hint="One or two lines shown in the list."
                textarea
                rows={2}
                value={item.summary}
                onChange={(summary) => onChange({ ...item, summary })}
              />
              <Field
                label="Full details"
                hint="Shown when someone opens this programme."
                textarea
                rows={3}
                value={item.detail}
                onChange={(detail) => onChange({ ...item, detail })}
              />
              <Field
                label="Status line"
                hint="An honest status, like “Recap coming soon”."
                value={item.status}
                onChange={(status) => onChange({ ...item, status })}
              />
              <ImageField
                label="Programme photo"
                image={item.image}
                onChange={(image) => onChange({ ...item, image })}
                allowDecorative={false}
                seed={index + 6}
              />
            </>
          )}
        />
      </Panel>

      <Panel title="Pop-up sheet wording">
        <ButtonEditor
          title="Button inside the pop-up"
          description="Shown at the bottom of each programme's pop-up sheet."
          button={data.registerCta}
          onChange={(registerCta) => patch({ ...data, registerCta })}
        />
        <Field
          label="Close button text"
          value={data.closeLabel}
          onChange={(closeLabel) => patch({ ...data, closeLabel })}
        />
        <Field
          label="Screen-reader label for the filter buttons"
          hint="Not visible on the page; read aloud by screen readers."
          value={data.filterAriaLabel}
          onChange={(filterAriaLabel) => patch({ ...data, filterAriaLabel })}
        />
      </Panel>
    </>
  );
}

function JoinEditor({ sectionId, data }: { sectionId: string; data: JoinData }) {
  const patch = usePatchSection<JoinData>(sectionId);

  return (
    <>
      <Panel title="Main words">
        <Field
          label="Small line above the headline"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Small badge beside the small line"
          value={data.badge}
          onChange={(badge) => patch({ ...data, badge })}
        />
        <TitleLinesEditor
          lines={data.title}
          onChange={(title) => patch({ ...data, title })}
        />
        <Field
          label="Introduction"
          textarea
          rows={3}
          value={data.lead}
          onChange={(lead) => patch({ ...data, lead })}
        />
      </Panel>

      <Panel title="Buttons">
        <ButtonEditor
          title="Main button"
          showNote
          button={data.primaryCta}
          onChange={(primaryCta) => patch({ ...data, primaryCta })}
        />
        <ButtonEditor
          title="Second button"
          button={data.secondaryCta}
          onChange={(secondaryCta) => patch({ ...data, secondaryCta })}
        />
      </Panel>

      <Panel title="How joining works">
        <Repeater
          items={data.steps}
          onChange={(steps) => patch({ ...data, steps })}
          create={() => ({ title: "New step", body: "" })}
          itemTitle={(_item, index) => `Step ${index + 1}`}
          addLabel="Add a step"
          confirmRemove={() => "Remove this step?"}
          renderItem={(item, onChange) => (
            <>
              <Field
                label="Step title"
                value={item.title}
                onChange={(title) => onChange({ ...item, title })}
              />
              <Field
                label="Step text"
                textarea
                rows={2}
                value={item.body}
                onChange={(body) => onChange({ ...item, body })}
              />
            </>
          )}
        />
        <Field
          label="Small note under the steps"
          textarea
          rows={3}
          value={data.formNote}
          onChange={(formNote) => patch({ ...data, formNote })}
        />
      </Panel>

      <Panel title="Background photo">
        <ImageField
          label="Join us background photo"
          hint="This photo sits faintly behind the blue panel. Pick something calm that still looks good when it is mostly covered by blue."
          image={data.image}
          onChange={(image) => patch({ ...data, image })}
          allowDecorative
          seed={4}
        />
      </Panel>
    </>
  );
}

function CrewEditor({ sectionId, data }: { sectionId: string; data: CrewData }) {
  const patch = usePatchSection<CrewData>(sectionId);
  return (
    <>
      <Panel title="Heading">
        <Field
          label="Small line above the heading"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Heading"
          value={data.title}
          onChange={(title) => patch({ ...data, title })}
        />
        <Field
          label="Introduction"
          textarea
          rows={2}
          value={data.lead}
          onChange={(lead) => patch({ ...data, lead })}
        />
      </Panel>
      <Panel title="People" description="Names and what each person helps with.">
        <Repeater
          items={data.items}
          onChange={(items) => patch({ ...data, items })}
          create={() => ({ name: "New crew member", role: "" })}
          itemTitle={(item, index) => item.name.trim() || `Person ${index + 1}`}
          addLabel="Add a person"
          confirmRemove={(item) => `Remove ${item.name.trim() || "this person"} from the crew list?`}
          renderItem={(item, onChange) => (
            <>
              <Field
                label="Name"
                value={item.name}
                onChange={(name) => onChange({ ...item, name })}
              />
              <Field
                label="What they do"
                textarea
                rows={2}
                value={item.role}
                onChange={(role) => onChange({ ...item, role })}
              />
            </>
          )}
        />
      </Panel>
    </>
  );
}

function VoicesEditor({ sectionId, data }: { sectionId: string; data: VoicesData }) {
  const patch = usePatchSection<VoicesData>(sectionId);
  return (
    <>
      <Panel title="Heading">
        <Field
          label="Small heading"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Introduction"
          textarea
          rows={2}
          value={data.lead}
          onChange={(lead) => patch({ ...data, lead })}
        />
      </Panel>
      <Panel title="Quotes">
        <Repeater
          items={data.items}
          onChange={(items) => patch({ ...data, items })}
          create={() => ({ quote: "", name: "", detail: "" })}
          itemTitle={(item, index) => item.name.trim() || `Voice ${index + 1}`}
          addLabel="Add a quote"
          confirmRemove={(item) => `Remove ${item.name.trim() ? `${item.name.trim()}'s quote` : "this quote"}?`}
          renderItem={(item, onChange) => (
            <>
              <Field
                label="Quote"
                textarea
                rows={2}
                value={item.quote}
                onChange={(quote) => onChange({ ...item, quote })}
              />
              <Field
                label="Name"
                value={item.name}
                onChange={(name) => onChange({ ...item, name })}
              />
              <Field
                label="Small detail"
                hint="Optional. For example: “First-timer, 2025”."
                value={item.detail}
                onChange={(detail) => onChange({ ...item, detail })}
              />
            </>
          )}
        />
      </Panel>
    </>
  );
}

function UpdatesEditor({ sectionId, data }: { sectionId: string; data: UpdatesData }) {
  const patch = usePatchSection<UpdatesData>(sectionId);
  return (
    <>
      <Panel title="Heading">
        <Field
          label="Small line above the heading"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Heading"
          value={data.title}
          onChange={(title) => patch({ ...data, title })}
        />
        <Field
          label="Introduction"
          textarea
          rows={2}
          value={data.lead}
          onChange={(lead) => patch({ ...data, lead })}
        />
      </Panel>

      <Panel title="Updates list" description="Dated notes shown in the register.">
        <Repeater
          items={data.items}
          onChange={(items) => patch({ ...data, items })}
          create={() => createNewPost(data.items)}
          itemTitle={(item, index) => item.title.trim() || `Update ${index + 1}`}
          addLabel="Add an update"
          getKey={(item) => item.id}
          confirmRemove={(item) => `Remove “${item.title.trim() || "this update"}”?`}
          renderItem={(item, onChange, index) => (
            <>
              <Field
                label="Title"
                value={item.title}
                onChange={(title) => onChange({ ...item, title })}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Type"
                  hint="For example: Essay, Notes, Reflection."
                  value={item.kind}
                  onChange={(kind) => onChange({ ...item, kind })}
                />
                <Field
                  label="Date"
                  type="date"
                  value={item.date}
                  onChange={(date) => onChange({ ...item, date })}
                />
              </div>
              <Field
                label="Short note"
                hint="Shown when someone opens this update."
                textarea
                rows={3}
                value={item.excerpt}
                onChange={(excerpt) => onChange({ ...item, excerpt })}
              />
              <ImageField
                label="Cover photo"
                image={item.image}
                onChange={(image) => onChange({ ...item, image })}
                allowDecorative={false}
                seed={index + 4}
              />
              <Toggle
                label="Mark as a sample note"
                hint="Shows a small reminder in the pop-up that this is sample text."
                checked={Boolean(item.sample)}
                onChange={(checked) => onChange({ ...item, sample: checked ? true : undefined })}
              />
            </>
          )}
        />
      </Panel>

      <Panel title="Button and pop-up wording">
        <ButtonEditor
          title="Button below the list"
          button={data.cta}
          onChange={(cta) => patch({ ...data, cta })}
        />
        <Field
          label="Sample note text"
          hint="Shown inside the pop-up when “Mark as a sample note” is ticked."
          value={data.sampleNote}
          onChange={(sampleNote) => patch({ ...data, sampleNote })}
        />
        <Field
          label="Close button text"
          value={data.closeLabel}
          onChange={(closeLabel) => patch({ ...data, closeLabel })}
        />
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Prebuilt sections                                                          */
/* -------------------------------------------------------------------------- */

function TextEditor({ sectionId, data }: { sectionId: string; data: TextSectionData }) {
  const patch = usePatchSection<TextSectionData>(sectionId);
  const { draft } = useWorkspace();

  return (
    <>
      <Panel title="Text">
        <Field
          label="Small line above the heading (optional)"
          value={data.eyebrow}
          onChange={(eyebrow) => patch({ ...data, eyebrow })}
        />
        <Field
          label="Heading"
          value={data.heading}
          onChange={(heading) => patch({ ...data, heading })}
        />
        <StringListEditor
          label="Paragraphs"
          items={data.paragraphs}
          textarea
          rows={3}
          addLabel="Add a paragraph"
          onChange={(paragraphs) => patch({ ...data, paragraphs })}
        />
      </Panel>
      <Panel title="Button">
        <Toggle
          label="Show a button under this text"
          checked={Boolean(data.cta)}
          onChange={(checked) =>
            patch({
              ...data,
              cta: checked
                ? defaultButton({ target: firstButtonTarget(draft.sections, sectionId) })
                : null,
            })
          }
        />
        {data.cta ? (
          <ButtonEditor
            title="Button"
            button={data.cta}
            onChange={(cta) => patch({ ...data, cta })}
          />
        ) : null}
      </Panel>
    </>
  );
}

function ImageEditor({ sectionId, data }: { sectionId: string; data: ImageSectionData }) {
  const patch = usePatchSection<ImageSectionData>(sectionId);
  return (
    <Panel title="Image">
      <ImageField
        label="Image"
        hint="Choose a photo for this section."
        image={data.image}
        onChange={(image) => patch({ ...data, image })}
        allowDecorative
        previewAspect="aspect-[16/9]"
        seed={8}
      />
      <Field
        label="Caption"
        hint="Shown underneath the image. Leave empty to hide it."
        value={data.caption}
        onChange={(caption) => patch({ ...data, caption })}
      />
      <SelectField
        label="Layout"
        value={data.layout}
        options={[
          { value: "framed", label: "Framed in the page" },
          { value: "band", label: "Full-width band" },
        ]}
        onChange={(layout) => patch({ ...data, layout })}
      />
      {data.layout === "band" ? (
        <>
          <SelectField
            label="Band height"
            value={data.height}
            options={HEIGHT_OPTIONS}
            onChange={(height) => patch({ ...data, height })}
          />
          <Toggle
            label="Soften the bottom edge"
            hint="Adds a gentle fade so the image eases into the page."
            checked={data.fade}
            onChange={(fade) => patch({ ...data, fade })}
          />
        </>
      ) : null}
    </Panel>
  );
}

function GalleryEditor({ sectionId, data }: { sectionId: string; data: GallerySectionData }) {
  const patch = usePatchSection<GallerySectionData>(sectionId);
  return (
    <>
      <Panel title="Heading">
        <Field
          label="Heading (optional)"
          value={data.heading}
          onChange={(heading) => patch({ ...data, heading })}
        />
        <Field
          label="Introduction (optional)"
          textarea
          rows={2}
          value={data.intro}
          onChange={(intro) => patch({ ...data, intro })}
        />
        <SelectField
          label="Number of columns"
          hint="Three columns works well for wider photos; use two for bigger pictures."
          value={data.columns}
          options={[
            { value: 2, label: "2 columns" },
            { value: 3, label: "3 columns" },
          ]}
          onChange={(columns) => patch({ ...data, columns: columns === 2 ? 2 : 3 })}
        />
      </Panel>
      <Panel title="Photos">
        <Repeater
          items={data.items}
          onChange={(items) => patch({ ...data, items })}
          create={() => emptyGalleryItem()}
          itemTitle={(_item, index) => `Photo ${index + 1}`}
          addLabel="Add a photo"
          getKey={(item) => item.id}
          confirmRemove={() => "Remove this photo from the gallery?"}
          renderItem={(item, onChange, index) => (
            <>
              <ImageField
                label="Photo"
                image={item.image}
                onChange={(image) => onChange({ ...item, image })}
                allowDecorative={false}
                seed={index + 10}
              />
              <Field
                label="Caption (optional)"
                value={item.caption}
                onChange={(caption) => onChange({ ...item, caption })}
              />
            </>
          )}
        />
      </Panel>
    </>
  );
}

function QuoteEditor({ sectionId, data }: { sectionId: string; data: QuoteSectionData }) {
  const patch = usePatchSection<QuoteSectionData>(sectionId);
  return (
    <Panel title="Quote">
      <Field
        label="Quote"
        textarea
        rows={4}
        value={data.quote}
        onChange={(quote) => patch({ ...data, quote })}
      />
      <Field
        label="Name"
        value={data.name}
        onChange={(name) => patch({ ...data, name })}
      />
      <Field
        label="Small detail (optional)"
        hint="For example: “Volunteer since 2024”."
        value={data.detail}
        onChange={(detail) => patch({ ...data, detail })}
      />
    </Panel>
  );
}

function CtaEditor({ sectionId, data }: { sectionId: string; data: CtaSectionData }) {
  const patch = usePatchSection<CtaSectionData>(sectionId);
  const { draft } = useWorkspace();
  return (
    <>
      <Panel title="Words and style">
        <Field
          label="Heading"
          value={data.heading}
          onChange={(heading) => patch({ ...data, heading })}
        />
        <Field
          label="Text"
          textarea
          rows={3}
          value={data.body}
          onChange={(body) => patch({ ...data, body })}
        />
        <SelectField
          label="Style"
          value={data.tone}
          options={[
            { value: "paper", label: "Light paper background" },
            { value: "blue", label: "Blue panel" },
          ]}
          onChange={(tone) => patch({ ...data, tone: tone === "blue" ? "blue" : "paper" })}
        />
      </Panel>
      <Panel title="Buttons">
        <ButtonEditor
          title="Main button"
          showNote
          button={data.primaryCta}
          onChange={(primaryCta) => patch({ ...data, primaryCta })}
        />
        <Toggle
          label="Show a second button"
          checked={Boolean(data.secondaryCta)}
          onChange={(checked) =>
            patch({
              ...data,
              secondaryCta: checked
                ? defaultButton({
                    label: "Find out more",
                    target: firstButtonTarget(draft.sections, sectionId),
                  })
                : null,
            })
          }
        />
        {data.secondaryCta ? (
          <ButtonEditor
            title="Second button"
            button={data.secondaryCta}
            onChange={(secondaryCta) => patch({ ...data, secondaryCta })}
          />
        ) : null}
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Dispatcher                                                                 */
/* -------------------------------------------------------------------------- */

export function SectionEditor({ section }: { section: PageSection }) {
  switch (section.type) {
    case "hero":
      return <HeroEditor sectionId={section.id} data={section.data} />;
    case "about":
      return <AboutEditor sectionId={section.id} data={section.data} />;
    case "artBand":
      return <ArtBandEditor sectionId={section.id} data={section.data} />;
    case "programmes":
      return <ProgrammesEditor sectionId={section.id} data={section.data} />;
    case "join":
      return <JoinEditor sectionId={section.id} data={section.data} />;
    case "crew":
      return <CrewEditor sectionId={section.id} data={section.data} />;
    case "voices":
      return <VoicesEditor sectionId={section.id} data={section.data} />;
    case "updates":
      return <UpdatesEditor sectionId={section.id} data={section.data} />;
    case "text":
      return <TextEditor sectionId={section.id} data={section.data} />;
    case "image":
      return <ImageEditor sectionId={section.id} data={section.data} />;
    case "gallery":
      return <GalleryEditor sectionId={section.id} data={section.data} />;
    case "quote":
      return <QuoteEditor sectionId={section.id} data={section.data} />;
    case "cta":
      return <CtaEditor sectionId={section.id} data={section.data} />;
  }
}
