import { cn } from "@/lib/cn";

/**
 * PlaceholderArt
 * ----------------------------------------------------------------------------
 * A designed stand-in for photography that has not been supplied yet.
 *
 * It is deliberately *not* a grey box: the seed picks a blue/white duotone, a
 * composition and a rotation, so a wall of programme cards still looks
 * art-directed. The "image placeholder" label lives in <Media>, so it stays
 * pinned to the corner however the artwork is cropped.
 *
 * Pure SVG — no network request, no layout shift, crisp at any size.
 */

type Palette = {
  from: string;
  to: string;
  line: string;
  glow: string;
  tone: "dark" | "light";
};

const PALETTES: Palette[] = [
  { from: "#0a1533", to: "#1b39e0", line: "#ffffff", glow: "#3358ff", tone: "dark" },
  { from: "#1b39e0", to: "#7d99ff", line: "#ffffff", glow: "#b9caff", tone: "dark" },
  { from: "#eef3ff", to: "#9ab4ff", line: "#1b39e0", glow: "#ffffff", tone: "light" },
  { from: "#060b18", to: "#33406e", line: "#ffffff", glow: "#5c74c8", tone: "dark" },
  { from: "#f7f9fe", to: "#c3d4ff", line: "#1b39e0", glow: "#ffffff", tone: "light" },
  { from: "#12245c", to: "#3358ff", line: "#ffffff", glow: "#8aa3ff", tone: "dark" },
];

/** Tiny deterministic PRNG so a given seed always renders the same artwork. */
function seeded(seed: number) {
  let state = (seed + 1) * 9301 + 49297;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

export function PlaceholderArt({
  seed = 0,
  className,
}: {
  seed?: number;
  className?: string;
}) {
  const index = Math.abs(seed);
  const palette = PALETTES[index % PALETTES.length];
  const variant = index % 3;
  const rand = seeded(index);
  const rotate = Math.round(rand() * 16 - 8);
  const shift = Math.round(rand() * 120 - 60);
  const id = `ph-${index}`;
  const isLight = palette.tone === "light";

  return (
    <svg
      viewBox="0 0 900 1200"
      preserveAspectRatio="xMidYMid slice"
      className={cn("h-full w-full", className)}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={palette.from} />
          <stop offset="100%" stopColor={palette.to} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.glow} stopOpacity="0.6" />
          <stop offset="100%" stopColor={palette.glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-scrim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="45%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity={isLight ? "0.18" : "0.32"} />
        </linearGradient>
      </defs>

      <rect width="900" height="1200" fill={`url(#${id}-bg)`} />

      {/* moonlight */}
      <circle cx={620 + shift} cy={250} r={430} fill={`url(#${id}-glow)`} />
      <circle
        cx={620 + shift}
        cy={250}
        r={118}
        fill={palette.line}
        fillOpacity={isLight ? 0.14 : 0.1}
      />

      <g transform={`translate(450 690) rotate(${rotate})`}>
        {variant === 0 ? (
          <>
            {[0, 1, 2, 3, 4].map((i) => {
              const r = 168 + i * 82;
              return (
                <path
                  key={i}
                  d={`M ${-r} 420 L ${-r} 40 A ${r} ${r * 1.2} 0 0 1 ${r} 40 L ${r} 420`}
                  fill="none"
                  stroke={palette.line}
                  strokeOpacity={0.16 + i * 0.055}
                  strokeWidth={i === 0 ? 1.8 : 1}
                />
              );
            })}
            <path d="M -560 420 H 560" stroke={palette.line} strokeOpacity="0.28" strokeWidth="1" />
          </>
        ) : null}

        {variant === 1 ? (
          <>
            {Array.from({ length: 9 }).map((_, i) => {
              const x = -480 + i * 120;
              return (
                <g key={i}>
                  <path
                    d={`M ${x} -430 V 420`}
                    stroke={palette.line}
                    strokeOpacity={0.1 + (i % 3) * 0.05}
                    strokeWidth="1"
                  />
                  <path
                    d={`M ${x - 26} -430 H ${x + 26}`}
                    stroke={palette.line}
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
            <path
              d="M -240 300 V 20 A 240 280 0 0 1 240 20 V 300"
              fill="none"
              stroke={palette.line}
              strokeOpacity="0.42"
              strokeWidth="1.6"
            />
            <path d="M -560 420 H 560" stroke={palette.line} strokeOpacity="0.3" strokeWidth="1" />
          </>
        ) : null}

        {variant === 2 ? (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path
                key={i}
                d={`M -620 ${-260 + i * 96} H 620`}
                stroke={palette.line}
                strokeOpacity={0.07 + i * 0.035}
                strokeWidth="1"
              />
            ))}
            <circle
              cx={0}
              cy={-40}
              r={190}
              fill="none"
              stroke={palette.line}
              strokeOpacity="0.34"
              strokeWidth="1.4"
            />
            <circle cx={0} cy={-40} r={96} fill={palette.line} fillOpacity="0.08" />
            <path d="M -620 300 H 620" stroke={palette.line} strokeOpacity="0.32" strokeWidth="1.4" />
          </>
        ) : null}
      </g>

      {/* dot field */}
      <g fill={palette.line} opacity={isLight ? 0.3 : 0.22}>
        {Array.from({ length: 42 }).map((_, i) => {
          const col = i % 7;
          const row = Math.floor(i / 7);
          return <circle key={i} cx={92 + col * 17} cy={150 + row * 17} r="1.7" />;
        })}
      </g>

      {/* registration marks */}
      <g stroke={palette.line} strokeOpacity="0.45" strokeWidth="2" fill="none">
        <path d="M 42 42 L 42 82 M 42 42 L 82 42" />
        <path d="M 858 42 L 858 82 M 858 42 L 818 42" />
        <path d="M 42 1158 L 42 1118 M 42 1158 L 82 1158" />
        <path d="M 858 1158 L 858 1118 M 858 1158 L 818 1158" />
      </g>

      <rect y="740" width="900" height="460" fill={`url(#${id}-scrim)`} />
    </svg>
  );
}
