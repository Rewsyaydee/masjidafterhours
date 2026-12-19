import { ImageResponse } from "next/og";
import { site } from "@/content";

export const alt = site.seo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card. Generated at build time — no external image, no runtime cost.
 * Same ink-and-paper language as the site: paper field, one blue, hairline rules.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fcfcfc",
          padding: "64px 72px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#2a2ecd",
            fontSize: 20,
            letterSpacing: 5,
            textTransform: "uppercase",
          }}
        >
          <span>{site.brand.name}</span>
          <span>{site.brand.tagline}</span>
        </div>
        <div style={{ display: "flex", height: 1, background: "rgba(42,46,205,0.24)", width: "100%", marginTop: 26 }} />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#2a2ecd",
              fontSize: 76,
              fontWeight: 300,
              lineHeight: 0.94,
              letterSpacing: -3,
              textTransform: "uppercase",
              display: "flex",
              flexDirection: "column",
              maxWidth: 1000,
            }}
          >
            <span>{site.seo.ogHeadline}</span>
          </div>
          <div style={{ color: "rgba(6,11,24,0.72)", fontSize: 26, marginTop: 24, lineHeight: 1.4 }}>
            {site.seo.description.slice(0, 120)}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            color: "#2a2ecd",
            fontSize: 20,
            letterSpacing: 2,
          }}
        >
          <span>{site.seo.url.replace("https://", "")}</span>
          <span>{site.contact.email}</span>
        </div>
      </div>
    ),
    size,
  );
}
