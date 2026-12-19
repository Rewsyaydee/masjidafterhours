/**
 * Published site content.
 *
 * The canonical data lives in `site.json` so the developer hand-off script can
 * write it cleanly. This module gives every consumer a typed `site` object.
 * The admin console edits a draft of the same shape in the browser; nothing
 * here is changed until a developer applies a hand-off package.
 */
import raw from "./site.json";
import type { SiteContent } from "./types";

export const site = raw as unknown as SiteContent;
