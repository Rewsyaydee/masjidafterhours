import { ImageResponse } from "next/og";
import { site } from "@/content";

export const alt = site.seo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card. Generated at build time — no external image, no runtime cost.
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
          background: "#060b18",
          padding: "64px 72px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 900,
            height: 900,
            borderRadius: 900,
            right: -260,
            top: -420,
            background:
              "radial-gradient(circle at center, rgba(51,88,255,0.55), rgba(51,88,255,0) 62%)",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            color: "#ffffff",
            fontSize: 22,
            letterSpacing: 6,
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 52,
              height: 52,
              borderRadius: 16,
              background: "#ffffff",
              color: "#060b18",
              fontSize: 22,
              letterSpacing: 0,
            }}
          >
            {site.brand.initials}
          </span>
          {site.brand.name}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              color: "#ffffff",
              fontSize: 86,
              lineHeight: 0.98,
              letterSpacing: -2,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>The masjid is still</span>
            <span style={{ color: "#9bb6ff" }}>awake. So are we.</span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 26 }}>
            {`${site.brand.tagline} · Volunteer-led · Ages 18–45`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            color: "rgba(255,255,255,0.4)",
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
