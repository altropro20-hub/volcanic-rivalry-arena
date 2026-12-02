import { FIGHTERS, type FighterId } from "@/game/data";

interface FighterPortraitProps {
  fighter: FighterId;
  size?: "small" | "medium" | "large";
}

/** Small, crisp-edged roster portraits drawn from each fighter's own palette. */
export function FighterPortrait({ fighter, size = "medium" }: FighterPortraitProps) {
  const { colors, name, title } = FIGHTERS[fighter];

  return (
    <svg
      aria-label={`${name}, ${title} portrait`}
      className={`fighter-portrait portrait-${fighter} portrait-${size}`}
      role="img"
      shapeRendering="crispEdges"
      viewBox="0 0 64 64"
    >
      <rect width="64" height="64" fill={colors.dark} />
      <rect x="4" y="4" width="56" height="56" fill={colors.primary} opacity="0.16" />
      <path d="M11 63V49h7v-8h8v-6h14v6h8v8h7v14Z" fill={colors.dark} />
      <path d="M17 49h30v14H17z" fill={colors.secondary} />
      <path d="M21 39h22v12H21z" fill={colors.primary} />
      {fighter !== "raku" && (
        <path d="M14 34V19h6v-8h8V6h14v5h8v8h6v15h-7v7H21v-7z" fill={colors.primary} />
      )}
      <rect x="23" y="18" width="18" height="19" fill={fighter === "raku" ? colors.skin : colors.dark} />
      <rect x="23" y="27" width="18" height="8" fill={colors.dark} />
      <rect x="26" y="28" width="4" height="2" fill={colors.glow} />
      <rect x="35" y="28" width="4" height="2" fill={colors.glow} />
      <path d="M20 17h24v4H20z" fill={colors.secondary} />

      {fighter === "kito" && (
        <path d="m45 10-10 14h6l-4 12 13-17h-7l4-9Z" fill={colors.glow} />
      )}
      {fighter === "raku" && (
        <>
          <path d="M19 18v-7h6V6h4v8h6V5h5v9h6V8h5v10Z" fill={colors.secondary} />
          <path d="M22 35h20v5H22z" fill={colors.dark} />
          <rect x="42" y="43" width="7" height="9" fill={colors.glow} />
        </>
      )}
      {fighter === "vexa" && (
        <>
          <path d="M19 17V9h7V4h5v10h5V3h5v11h5V7h6v10Z" fill={colors.secondary} />
          <path d="m48 41 5-12 5 12-5 5Z" fill={colors.glow} />
          <rect x="13" y="47" width="5" height="9" fill={colors.glow} />
        </>
      )}
      {fighter === "thorn" && (
        <>
          <path d="M20 40h24v12H20z" fill="#65452f" />
          <path d="M24 39 40 49" stroke="#c29b62" strokeWidth="3" />
          <rect x="40" y="45" width="6" height="8" fill="#b8844c" />
          <path d="M52 11q10 20 0 42" fill="none" stroke={colors.secondary} strokeWidth="3" />
          <path d="M52 11q-9 20 0 42" fill="none" stroke={colors.glow} strokeWidth="1" />
          <path d="M48 23h7M47 29h8M47 35h8" stroke="#e7d4a3" strokeWidth="1.5" />
          <rect x="17" y="45" width="5" height="12" fill="#4a2d21" />
          <rect x="18" y="46" width="3" height="2" fill={colors.glow} />
        </>
      )}
      {fighter === "z3ro" && (
        <>
          <path d="M20 18h24v17H20z" fill={colors.dark} />
          <path d="M21 25h22v5H21z" fill={colors.glow} />
          <rect x="17" y="43" width="6" height="13" fill={colors.secondary} />
          <rect x="44" y="43" width="6" height="13" fill={colors.secondary} />
          <path d="M17 54h6M44 54h6" stroke={colors.glow} strokeWidth="3" />
        </>
      )}
      {fighter === "nyx" && (
        <>
          <path d="M17 16V9h8V5h16v5h7v10H17z" fill={colors.dark} />
          <path d="M47 15v31h3V15z" fill={colors.secondary} />
          <path d="M50 15q12 4 5 13h-5" fill="none" stroke={colors.glow} strokeWidth="4" />
          <path d="M48 43h8" stroke={colors.glow} strokeWidth="2" />
        </>
      )}
    </svg>
  );
}