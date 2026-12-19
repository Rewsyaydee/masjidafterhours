/**
 * Central site configuration for replaceable hero assets.
 *
 * Logo:
 * - Drop a replacement image at `public/assets/client-logo.png` (same path),
 *   or change `logo.src` to any public path such as `/assets/logo.svg`.
 * - `maxHeight` bounds the visible height; width stays proportional, capped
 *   at 180px in the navbar. If the image is missing or fails to load, the
 *   navbar shows a text wordmark built from `logo.alt` instead.
 */
export type SiteLogoConfig = {
  src: string;
  alt: string;
  /** Optional visible height cap in pixels. Defaults to 40. */
  maxHeight?: number;
};

export type SiteConfig = {
  logo: SiteLogoConfig;
  heroArtwork: {
    topCanopy: string;
    leftMosque: string;
    rightScene: string;
  };
};

export const siteConfig: SiteConfig = {
  logo: {
    src: "/assets/client-logo.png",
    alt: "Masjid After Hours",
    maxHeight: 40,
  },
  heroArtwork: {
    topCanopy: "/assets/top-canopy.png",
    leftMosque: "/assets/left-mosque.png",
    rightScene: "/assets/right-scene.png",
  },
};
