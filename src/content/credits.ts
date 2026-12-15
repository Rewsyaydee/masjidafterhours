/**
 * Image credits
 * ----------------------------------------------------------------------------
 * Every photograph and drawing on the site is either public domain or used
 * under a Creative Commons licence that requires attribution. This list is the
 * attribution: it powers /credits and mirrors CREDITS.md.
 *
 * If an image is swapped, update the entry here too.
 */

export type Credit = {
  /** Files in /public this entry covers. */
  files: string[];
  title: string;
  maker: string;
  date: string;
  licence: string;
  licenceUrl?: string;
  source: string;
  sourceUrl: string;
  /** How the image was changed for the site. */
  note?: string;
};

export const credits: Credit[] = [
  {
    files: ["/art/ibn-tulun.jpg"],
    title: "Die Ibn-Ṭūlūn-Moschee in Kairo",
    maker: "Friedrich Maximilian Hessemer",
    date: "3 January 1830",
    licence: "Public domain (PDM)",
    source: "Städel Museum, Frankfurt am Main",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Die_Ibn-%C8%9A%C5%ABl%C5%ABn-Moschee_in_Kairo_(SM_5114z).png",
    note: "Cropped, levels adjusted, recoloured to a single blue ink.",
  },
  {
    files: ["/art/bulaq.jpg"],
    title: "Mosque in Bulaq",
    maker: "Friedrich Maximilian Hessemer",
    date: "7 January 1830",
    licence: "Public domain (PDM)",
    source: "Städel Museum, Frankfurt am Main",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mosque_in_Bulaq_(SM_5119z).png",
    note: "Cropped, levels adjusted, recoloured to a single blue ink.",
  },
  {
    files: ["/art/cairo-panorama.jpg"],
    title: "Mosques near Cairo",
    maker: "Friedrich Maximilian Hessemer",
    date: "1 January 1830",
    licence: "Public domain (PDM)",
    source: "Städel Museum, Frankfurt am Main",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Mosques_near_Cairo_(SM_5112z).png",
    note: "Cropped, levels adjusted, recoloured to a single blue ink.",
  },
  {
    files: ["/art/sultan-hassan-plate.jpg"],
    title: "Mosque of Sultan Hassan, Cairo",
    maker: "David Roberts, lithographed by Louis Haghe",
    date: "1849",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    source: "Wellcome Collection",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Coloured_lithograph_by_Louis_Haghe_after_David_Roberts,_1849_Wellcome_V0049360.jpg",
    note: "Reversed to white ink on blue, cropped and resized.",
  },
  {
    files: ["/photos/dome-symmetry.jpg"],
    title: "Putra Mosque — dome",
    maker: "P. Hughes",
    date: "2024",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Putra_Mosque_-_Dome.gif",
    note: "Duotone conversion to the site's blue.",
  },
  {
    files: ["/photos/dome-lattice.jpg"],
    title: "Putra Mosque architecture",
    maker: "Iamsantanubose",
    date: "10 April 2018",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:PUTRA_MOSQUE_ARCHITECTURE.jpg",
    note: "Cropped and duotoned; the adapted image stays under CC BY-SA 4.0.",
  },
  {
    files: ["/photos/arch-stair.jpg"],
    title: "Federal Territory Mosque, Kuala Lumpur",
    maker: "CEphoto, Uwe Aranas",
    date: "31 October 2014",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Malaysia_Federal-Territory-Mosque-06.jpg",
    note: "Cropped and duotoned; the adapted image stays under CC BY-SA 3.0.",
  },
  {
    files: ["/photos/arcade-pink.jpg", "/photos/entrance-people.jpg"],
    title: "Inside Putra Mosque",
    maker: "Ariyanto",
    date: "27 July 2025",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Inside_Putrajaya_Masjid_Putra_mosque_2025_01.jpg",
    note: "Cropped and duotoned; the adapted images stay under CC BY-SA 4.0.",
  },
  {
    files: ["/photos/mosque-water.jpg"],
    title: "Masjid Putra, Putrajaya",
    maker: "Muhammad Faqih",
    date: "—",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Masjid_Putra,_Putrajaya.jpg",
    note: "Cropped and duotoned; the adapted image stays under CC BY-SA 4.0.",
  },
];
