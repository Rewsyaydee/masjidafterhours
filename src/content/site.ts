/**
 * Site copy
 * ----------------------------------------------------------------------------
 * This is the single place to edit the words on the website.
 * Change a string here, save, and the site updates. No component edits needed.
 *
 * Copy marked PLACEHOLDER is intentional — it is written to be replaced by the
 * client without any layout work.
 */
import type { SiteContent } from "./types";

export const site: SiteContent = {
  brand: {
    name: "Masjid After Hours Crew",
    shortName: "MAH Crew",
    initials: "MH",
    tagline: "The hours after everyone leaves.",
    // PLACEHOLDER LOGO — the real mark is being designed.
    // When it arrives: drop the file in /public/images/logo.svg and uncomment:
    // logoSrc: "/images/logo.svg",
  },

  seo: {
    title: "Masjid After Hours Crew — Still here, after hours",
    description:
      "A volunteer crew keeping the masjid alive after the last prayer. Late circles, quiet service and company for anyone still awake. Ages 18–45.",
    url: "https://masjid-after-hours.vercel.app",
  },

  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Programmes", href: "#programmes" },
    { label: "Updates", href: "#updates" },
    { label: "Join us", href: "#join" },
  ],

  hero: {
    eyebrow: "Volunteer-led · After hours",
    title: [
      { text: "The masjid is still" },
      { text: "awake.", accent: true },
      { text: "So are we." },
    ],
    lead: "Masjid After Hours Crew is a volunteer collective keeping the masjid warm after the last prayer — late circles, quiet service, and company for anyone still awake.",
    primaryCta: {
      label: "Become a volunteer",
      href: "https://tally.so/r/VLd5WJ",
      tally: true,
    },
    secondaryCta: { label: "See our programmes", href: "#programmes" },
    microPoints: ["Ages 18–45", "No experience needed", "Just show up"],
    chips: ["Late-night circles", "Service days", "Quiet company"],
    image: {
      src: "/photos/dome-symmetry.jpg",
      alt: "The dome above a prayer hall, photographed from directly below",
      focal: "center",
    },
    caption: "The prayer hall, a few minutes after Isha",
  },

  about: {
    eyebrow: "01 — About us",
    title: "A small crew with one habit: showing up.",
    lead: "We started because the masjid felt quiet after Isha. Not empty — quiet. There is a difference, and we wanted to close it.",
    body: [
      "Masjid After Hours Crew is a volunteer-run collective of students, fresh graduates and young professionals who spend their evenings at the masjid. Not always praying. Sometimes just being there — setting up chairs, brewing too much tea, running circles that go on longer than planned, making sure nobody leaves without knowing someone's name.",
      "We are not an organisation with a big office or a big budget. We are a group chat that keeps its promises. Everything we run is built by people with classes in the morning who still show up at night.",
    ],
    pillars: [
      {
        title: "No gatekeeping",
        body: "Student, graduate, unsure about all of it — the door does not check.",
      },
      {
        title: "No hierarchy",
        body: "We take turns. Nobody is the boss of the mop.",
      },
      {
        title: "No fluff",
        body: "If it does not help someone at the masjid, we do not do it.",
      },
    ],
    mission:
      "To make the masjid feel like the easiest place in the world to walk into — at any hour, in any state.",
    vision: "A generation that treats the masjid as a second home, not a formality.",
    purpose:
      "To turn quiet hours into shared ones, through service, company and consistency.",
    values: [
      "Service",
      "Company",
      "Consistency",
      "Quiet work",
      "Second home",
      "Open doors",
    ],
    image: {
      src: "/art/bulaq.jpg",
      alt: "Pencil study of a mosque in Bulaq, drawn in the 19th century",
      focal: "center",
    },
  },

  programmes: {
    eyebrow: "02 — Programmes",
    title: "What the crew gets up to.",
    lead: "The handful of things we keep coming back to. Photographs and recaps are on their way — for now, here is the shape of each one.",
    filters: [
      { id: "all", label: "All" },
      { id: "circles", label: "Circles" },
      { id: "service", label: "Service" },
      { id: "community", label: "Community" },
      { id: "ramadan", label: "Ramadan" },
    ],
    items: [
      {
        id: "after-isha-circles",
        title: "After Isha Circles",
        category: "circles",
        summary:
          "Tea, a mat, and a conversation that outlives the adhan. Small groups, no microphone, no pressure to speak.",
        detail:
          "A short reminder, then the floor opens. Usually someone stays back long after everyone else has gone home — that is the whole point.",
        image: {
          src: "/photos/dome-lattice.jpg",
      alt: "The underside of a mosque dome, its latticework lit from below",
          focal: "center",
        },
        status: "Recap coming soon",
        featured: true,
      },
      {
        id: "masjid-clean-up-days",
        title: "Masjid Clean-Up Days",
        category: "service",
        summary:
          "Sweeping, wiping, sorting, stacking. The unglamorous work that keeps a masjid welcoming.",
        detail:
          "We show up with gloves and too many brooms. Nobody takes a photo of the mop, and that is fine.",
        image: {
          src: "/photos/arcade-pink.jpg",
      alt: "A run of pointed arches along a mosque arcade",
          focal: "center",
        },
        status: "Recap coming soon",
      },
      {
        id: "ramadan-nights",
        title: "Ramadan Nights",
        category: "ramadan",
        summary:
          "Ifthar prep, tahajjud company and a kitchen that never really closes.",
        detail:
          "Cooking, serving, washing up, sitting with whoever is still there at 3am. The most tired and most alive we get all year.",
        image: {
          src: "/photos/arch-stair.jpg",
      alt: "A stairway climbing through a marble arch",
          focal: "center",
        },
        status: "Recap coming soon",
      },
      {
        id: "newcomer-welcome-nights",
        title: "Newcomer Welcome Nights",
        category: "community",
        summary:
          "For anyone who has ever stood at the door unsure whether to come in. Someone meets you at the entrance.",
        detail:
          "No introductions to the room, no being asked to share. Just a name, a cup of tea, and someone to sit next to.",
        image: {
          src: "/photos/entrance-people.jpg",
      alt: "People arriving at a mosque entrance in the late afternoon",
          focal: "center",
        },
        status: "Recap coming soon",
      },
      {
        id: "youth-qiyam",
        title: "Youth Qiyam",
        category: "circles",
        summary:
          "An overnight stay for students: short reminders, long conversations, and breakfast at six.",
        detail:
          "Mats out, shoes in a pile, someone always forgets a phone charger. Ends with roti canai and a lot of yawning.",
        image: {
          src: "/photos/mosque-water.jpg",
      alt: "A mosque reflected in still water at dusk",
          focal: "center",
        },
        status: "Recap coming soon",
      },
      {
        id: "food-and-company",
        title: "Food & Company",
        category: "community",
        summary:
          "We cook too much on purpose. Whatever is left goes to whoever needs it.",
        detail:
          "A pot of something, a table that keeps growing, and containers going out the door at the end of the night.",
        image: {
          src: "/photos/dome-symmetry.jpg",
      alt: "The dome above a prayer hall, photographed from directly below",
          focal: "center",
        },
        status: "Recap coming soon",
      },
    ],
  },

  updates: {
    eyebrow: "03 — Updates",
    title: "Notes from the crew.",
    lead: "Essays, quiet reflections and behind-the-scenes notes. These are sample posts for now — the real ones are being written.",
    items: [
      {
        id: "why-we-started-staying-back",
        title: "Why we started staying back after Isha",
        kind: "Essay",
        date: "2026-11-12",
        excerpt:
          "It was never a plan. A few of us just kept not leaving, and eventually the masjid noticed.",
        image: {
          src: "/photos/entrance-people.jpg",
      alt: "People arriving at a mosque entrance in the late afternoon",
          focal: "center",
        },
        sample: true,
      },
      {
        id: "what-a-clean-up-day-looks-like",
        title: "What a clean-up day actually looks like",
        kind: "Notes",
        date: "2026-10-28",
        excerpt:
          "Six brooms, one broken vacuum, and a storeroom nobody had opened in years. A short field report.",
        image: {
          src: "/photos/arcade-pink.jpg",
      alt: "A run of pointed arches along a mosque arcade",
          focal: "center",
        },
        sample: true,
      },
      {
        id: "the-person-at-the-door",
        title: "The person at the door",
        kind: "Reflection",
        date: "2026-10-09",
        excerpt:
          "On the ten seconds before someone decides whether to come in, and why they matter more than the programme.",
        image: {
          src: "/photos/arch-stair.jpg",
      alt: "A stairway climbing through a marble arch",
          focal: "center",
        },
        sample: true,
      },
      {
        id: "building-a-crew-not-a-committee",
        title: "Building a crew, not a committee",
        kind: "Behind the scenes",
        date: "2026-09-21",
        excerpt:
          "Fewer meetings, more mats on the floor. What we changed after our first month of running things.",
        image: {
          src: "/photos/mosque-water.jpg",
      alt: "A mosque reflected in still water at dusk",
          focal: "center",
        },
        sample: true,
      },
    ],
    cta: {
      label: "Get updates by email",
      href: "mailto:masjidafterhourscrew@gmail.com?subject=Please%20add%20me%20to%20the%20updates%20list",
    },
  },

  join: {
    eyebrow: "04 — Join us",
    title: [{ text: "Come for one night." }, { text: "Stay for the crew.", accent: true }],
    lead: "Registration is on hold while we finish setting things up. Put your name on the interest list and we will reach out the moment it opens — no commitment, no interview.",
    primaryCta: {
      label: "Open interest form",
      href: "https://tally.so/r/VLd5WJ",
      tally: true,
      note: "Opens the registration form in a popup",
    },
    secondaryCta: {
      label: "Email the crew",
      href: "mailto:masjidafterhourscrew@gmail.com?subject=Hello%20from%20the%20website",
    },
    badge: "Registration opens soon",
    fields: [
      { label: "Full name", hint: "As per your IC or passport" },
      { label: "Matric number", hint: "Student ID, if you have one" },
      { label: "Email address", hint: "We will not share it" },
      { label: "Phone number", hint: "For the crew's WhatsApp group" },
    ],
    formNote:
      "Fields shown for preview only. The live form is being finalised and will collect the same four details.",
    steps: [
      {
        title: "Put your name down",
        body: "One short form. Four fields. Under a minute.",
      },
      {
        title: "We get in touch",
        body: "A real person from the crew messages you — no automated sequence.",
      },
      {
        title: "Come to one session",
        body: "Turn up, help out, leave whenever. Nothing is signed.",
      },
    ],
  },

  contact: {
    email: "masjidafterhourscrew@gmail.com",
    // PLACEHOLDER — set the masjid's actual location.
    location: "Kuala Lumpur, Malaysia",
    note: "Email is the fastest way to reach the crew. We read everything ourselves.",
    links: [
      {
        label: "Email",
        value: "masjidafterhourscrew@gmail.com",
        href: "mailto:masjidafterhourscrew@gmail.com",
      },
    ],
  },

  footer: {
    tagline: "A volunteer crew, still at the masjid.",
    note: "Built by the crew. Updated by hand.",
    legal: "© 2026 Masjid After Hours Crew. All rights reserved.",
  },

  /**
   * Sample crew list — replace names and roles with the real people before
   * the site goes public.
   */
  crew: [
    { name: "Amir Hakim", role: "Coordinates the after-Isha circles" },
    { name: "Nadia Rahman", role: "Keeps the calendar, the group chat and everyone's names straight" },
    { name: "Yusuf Ismail", role: "Clean-up days, logistics, the van" },
    { name: "Sarah Tan", role: "Welcome nights — usually the first person at the door" },
  ],

  voices: [
    {
      quote: "I came for one night and stayed for the whole month.",
      name: "Aisyah",
      detail: "First-timer, 2025",
    },
    {
      quote: "Nobody asked me to sign anything. Someone just handed me a cup of tea.",
      name: "Daniel",
      detail: "Volunteer since 2024",
    },
    {
      quote: "It is the only place I know where being early or late does not matter.",
      name: "Hakim",
      detail: "Student, comes after class",
    },
  ],

  ticker: [
    { text: "Newcomer welcome night — second Friday, after Isha" },
    { text: "Clean-up day — Sunday, 8am, bring gloves" },
    { text: "Ramadan prep starts soon — join the list" },
    { text: "The tea is always too strong. That is the point." },
  ],
};
