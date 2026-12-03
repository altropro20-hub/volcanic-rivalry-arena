import { FIGHTERS, type FighterId } from "@/game/data";

interface FighterPortraitProps {
  fighter: FighterId;
  size?: "small" | "medium" | "large";
}

/** Crisp pixel-art portraits; each silhouette and weapon is unique to its fighter. */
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
      <path d="M8 64v-9l10-10 5-6h18l5 6 10 10v9Z" fill={colors.dark} />
      <path d="M16 64V51l10-8h12l10 8v13Z" fill={fighter === "thorn" ? colors.skin : colors.primary} />
      <path d="M20 48h24v5H20z" fill={colors.secondary} />
      <path d="M23 39h18v13H23z" fill={fighter === "thorn" ? colors.skin : colors.dark} />

      {fighter === "kito" && (
        <>
          <path d="M13 35V19h7v-8h8V6h13v6h8v8h6v15l-9 5H22z" fill={colors.primary} />
          <path d="M20 22h24v14H20z" fill={colors.dark} />
          <path d="m42 10-9 13h6l-5 12 13-17h-7l4-8Z" fill={colors.glow} />
          <path d="M20 37h24v5H20z" fill={colors.secondary} />
        </>
      )}
      {fighter === "raku" && (
        <>
          <path d="M17 30V13l7-7 4 9 5-12 5 12 8-7 3 22-8 9H24Z" fill={colors.secondary} />
          <rect x="22" y="18" width="20" height="20" fill={colors.skin} />
          <path d="M21 19h22v7H21z" fill={colors.dark} />
          <rect x="25" y="27" width="5" height="2" fill={colors.glow} />
          <rect x="35" y="27" width="5" height="2" fill={colors.glow} />
          <path d="M23 36h18v5H23zM45 43h6v10h-6z" fill={colors.dark} />
          <path d="M28 42h10v6H28z" fill={colors.secondary} />
        </>
      )}
      {fighter === "vexa" && (
        <>
          <path d="M14 36V19h6v-8h8v7h7V6h7v8h7v7h5v15l-9 7H22Z" fill={colors.primary} />
          <path d="M20 18h24v19H20z" fill={colors.skin} />
          <path d="M18 17 23 7l7 9 5-13 6 13 8-8 4 10Z" fill={colors.secondary} />
          <path d="M24 28h5v2h-5zM35 28h5v2h-5z" fill={colors.glow} />
          <path d="m49 48 5-13 6 13-6 7Z" fill={colors.glow} />
          <path d="M19 46h26v6H19z" fill={colors.secondary} />
        </>
      )}
      {fighter === "thorn" && (
        <>
          <path d="M12 38V22Q14 7 31 5q18 2 21 18v15l-9-5v-8L32 19 21 28v8Z" fill={colors.primary} />
          <path d="M21 22 32 16l11 7v13H21z" fill={colors.dark} />
          <path d="M25 29h5v2h-5zM35 29h5v2h-5z" fill={colors.glow} />
          <path d="M16 44 24 40h16l9 8v6H16z" fill={colors.skin} />
          <path d="M18 48h28v5H18z" fill={colors.dark} />
          <path d="M39 45h7v9h-7z" fill={colors.secondary} />
          <path d="M53 10Q63 30 53 53" fill="none" stroke={colors.secondary} strokeWidth="3" />
          <path d="M53 10Q45 30 53 53M50 20l5 1M49 27l6 1M49 34l6 1" fill="none" stroke={colors.glow} strokeWidth="1.5" />
          <path d="M18 43 23 47M21 41l6 5" stroke={colors.dark} strokeWidth="2" />
        </>
      )}
      {fighter === "z3ro" && (
        <>
          <path d="M15 34V17l9-10h18l8 10v17l-9 7H24Z" fill={colors.dark} />
          <path d="M20 23h24v7H20z" fill={colors.glow} />
          <path d="M21 32h22v5H21z" fill={colors.secondary} />
          <path d="M13 47h8v14h-8zM43 47h8v14h-8z" fill={colors.dark} />
          <path d="M15 55h7M42 55h8" stroke={colors.glow} strokeWidth="3" />
          <path d="m46 42 13-9 2 3-13 10Z" fill={colors.secondary} />
        </>
      )}
      {fighter === "nyx" && (
        <>
          <path d="M13 39V19l7-11 12-4 13 7 7 13v15l-11-8v-7L32 19 23 29v8Z" fill={colors.primary} />
          <path d="M22 23 32 17l11 7v13H22z" fill={colors.dark} />
          <path d="M25 29h5v2h-5zM35 29h5v2h-5z" fill={colors.glow} />
          <path d="M48 16v34" stroke={colors.secondary} strokeWidth="3" />
          <path d="M49 17q13 6 5 16h-5M47 45h9" fill="none" stroke={colors.glow} strokeWidth="3" />
        </>
      )}
    </svg>
  );
}