import { FIGHTERS, type FighterId } from "@/game/data";

interface FighterPortraitProps {
  fighter: FighterId;
  size?: "small" | "medium" | "large";
}

/** Pixel-grid portraits share the game's dark-fantasy shading while keeping distinct silhouettes. */
export function FighterPortrait({ fighter, size = "medium" }: FighterPortraitProps) {
  const { colors, name, title } = FIGHTERS[fighter];

  return (
    <svg
      aria-label={`${name}, ${title} portrait`}
      className={`fighter-portrait portrait-${fighter} portrait-${size}`}
      role="img"
      shapeRendering="crispEdges"
      viewBox="0 0 80 80"
      width="80"
      height="80"
    >
      <rect width="80" height="80" fill={colors.dark} />
      <path d="M0 54 28 26h52v54H0z" fill={colors.primary} opacity="0.12" />
      <path d="M4 5h16v3H4zm55 0h17v3H59zM4 72h17v3H4zm53 0h19v3H57z" fill={colors.secondary} opacity="0.45" />

      {fighter === "kito" && (
        <>
          <path d="M7 80V65l12-12 8-5h28l13 11 8 21Z" fill={colors.dark} />
          <path d="M18 80V64l13-10h18l13 11v15Z" fill={colors.primary} />
          <path d="M22 61h26v5H22zm3 12h26v4H25z" fill={colors.dark} />
          <path d="M16 48V29l7-9-2-9 12-7 18 5 9 15-5 19-9 8H25z" fill={colors.primary} />
          <path d="m20 23 10-8 19 2 9 10-5 14-9 8-18-3-7-10z" fill={colors.dark} />
          <path d="M37 29h14v4H37zM40 33h9v3h-9z" fill={colors.glow} />
          <path d="m47 9-9 14h7l-6 15 15-20h-8l5-9z" fill={colors.secondary} />
          <path d="M12 43 4 54l12-4 9 7-5-12z" fill={colors.secondary} />
          <path d="M18 53h8v4h-8zm34 2h10v4H52z" fill={colors.glow} />
        </>
      )}
      {fighter === "raku" && (
        <>
          <path d="M5 80V63l11-12 13-5h24l18 13 5 21Z" fill={colors.dark} />
          <path d="M15 80V64l15-9h19l14 10v15Z" fill={colors.primary} />
          <path d="M20 64h12v8H20zm28-1h12v9H48z" fill={colors.secondary} />
          <path d="M17 48V23l7-12 8 8 7-16 7 15 10-7 8 15-5 23-10 9H28z" fill={colors.secondary} />
          <path d="m22 22 9-8 5 10 4-15 5 14 10-8 5 14-7 18-13 7-14-6-7-14z" fill={colors.primary} />
          <path d="M27 27h27v15l-9 8H31l-6-10z" fill={colors.dark} />
          <path d="M31 33h8v4h-8zm14 0h8v4h-8z" fill={colors.glow} />
          <path d="M34 43h13v4H34zm-6-12h6v3h-6z" fill={colors.secondary} />
          <path d="M21 54 15 62l11-4 8 5 1-8-8-5zM52 53l10 7 8 1-4-10-10-4z" fill={colors.dark} />
          <path d="M26 56h9v4h-9zm23 0h10v4H49z" fill={colors.glow} />
        </>
      )}
      {fighter === "vexa" && (
        <>
          <path d="M4 80V65l12-12 14-5h22l17 12 7 20Z" fill={colors.dark} />
          <path d="M14 80V66l14-10h23l13 10v14Z" fill={colors.primary} />
          <path d="M18 59h11v10H18zm35 1h10v9H53z" fill={colors.secondary} />
          <path d="M15 47V27l5-11 11-7 16 1 11 11 3 18-8 13H25z" fill={colors.primary} />
          <path d="M20 25 30 14h18l8 13-4 16-11 8-16-5-6-11z" fill={colors.dark} />
          <path d="M12 26 21 9l8 13 8-20 8 20 9-15 10 20-9-4-5 9-10-7-10 7-8-9z" fill={colors.secondary} />
          <path d="M29 32h7v4h-7zm13 0h7v4h-7z" fill={colors.glow} />
          <path d="M31 42h13v3H31zM25 25h5v4h-5z" fill={colors.secondary} />
          <path d="m61 49 6-14 7 13-7 9z" fill={colors.glow} />
          <path d="M64 39h3v7h-3z" fill={colors.secondary} />
        </>
      )}
      {fighter === "thorn" && (
        <>
          <path d="M5 80V65l12-12 14-6h23l17 12 5 21Z" fill={colors.dark} />
          <path d="M15 80V66l14-10h22l13 10v14Z" fill={colors.skin} />
          <path d="M18 68h11v5H18zm32-1h10v6H50z" fill={colors.dark} />
          <path d="M11 49V24l8-13 16-6 17 7 9 16-4 20-13 9H24z" fill={colors.primary} />
          <path d="M16 25 26 14l16-3 14 11-4 17-11 9-18-4-8-10z" fill={colors.dark} />
          <path d="M28 32h6v3h-6z" fill={colors.glow} />
          <path d="M25 53h25v5H25zm4 5h17v4H29z" fill={colors.secondary} />
          <path d="M11 38 5 47l10-2 7 7-2-12z" fill={colors.dark} />
          <path d="M18 51h8v5h-8zm-1-17h6v14h-6z" fill={colors.secondary} />
          <path d="M62 12 67 18l4 14-4 14 4 6-5 2-3-9 3-13-3-14z" fill={colors.secondary} />
          <path d="M65 19h3v5h-3zm0 20h3v5h-3z" fill={colors.glow} />
          <path d="M20 58h5v8h-5zM23 55h5v4h-5z" fill={colors.dark} />
        </>
      )}
      {fighter === "z3ro" && (
        <>
          <path d="M5 80V65l12-12 14-5h21l18 12 6 20Z" fill={colors.dark} />
          <path d="M15 80V65l15-9h21l13 11v13Z" fill={colors.primary} />
          <path d="M20 63h12v12H20zm29 0h12v12H49z" fill={colors.dark} />
          <path d="M14 48V21l9-12 13-5 16 7 8 13-4 18-11 12H25z" fill={colors.dark} />
          <path d="M20 23 29 13l17-2 9 10-3 14-11 9-16-3-7-9z" fill={colors.primary} />
          <path d="M22 27h29v8H22z" fill={colors.glow} />
          <path d="M26 29h22v3H26z" fill={colors.secondary} />
          <path d="M25 42h20v7H25zM29 48h13v5H29z" fill={colors.secondary} />
          <path d="m55 47 15-10 4 4-15 12z" fill={colors.secondary} />
          <path d="m65 39 8-5 3 4-8 5z" fill={colors.glow} />
          <path d="M20 57h7v4h-7zm29 2h8v4h-8z" fill={colors.glow} />
        </>
      )}
      {fighter === "nyx" && (
        <>
          <path d="M3 80V63l12-13 13-6h26l18 14 5 22Z" fill={colors.dark} />
          <path d="M14 80V65l15-10h21l14 10v15Z" fill={colors.primary} />
          <path d="M17 68h12v8H17zm33 0h12v8H50z" fill={colors.dark} />
          <path d="M11 51V24l8-14 15-7 17 8 10 16-3 21-14 10H23z" fill={colors.primary} />
          <path d="M17 24 28 13l17-2 11 13-3 16-11 10-16-4-7-11z" fill={colors.dark} />
          <path d="M29 30h7v3h-7zm14-1h7v3h-7z" fill={colors.glow} />
          <path d="M19 51 9 64l12-6 5 9 6-13-7-8zM48 53l8 10 12 5-6-12-9-8z" fill={colors.secondary} />
          <path d="M68 13v47h4V13z" fill={colors.secondary} />
          <path d="M68 10 60 17l7 1-3 10 10-11h-7z" fill={colors.glow} />
          <path d="M68 22h4v23h-4z" fill={colors.dark} />
        </>
      )}
      {fighter === "skullface" && (
        <>
          <path d="M4 80V65l13-12 13-5h24l18 12 4 20Z" fill={colors.dark} />
          <path d="M17 80V66l14-10h21l13 10v14Z" fill={colors.dark} />
          <path d="M23 61h28v5H23zm5 9h20v4H28z" fill={colors.primary} />
          <path d="M18 45V28l8-12 17-6 14 8 7 14-6 15-14 9-18-3z" fill={colors.secondary} />
          <path d="m24 19 11-7 14 6 9 10-5 11-12 8-13-3-7-10z" fill={colors.skin} />
          <path d="M37 23h10v10H37zm13 1h6v7h-6z" fill={colors.dark} />
          <path d="M43 26h4v3h-4z" fill={colors.glow} />
          <path d="M50 34h10v5H50zm-5 6h14v4H45zm-9-4h5v6h-5z" fill={colors.secondary} />
          <path d="M17 24 14 14l7 4 4-13 6 12 5-10 5 11-8-2-5 7z" fill={colors.glow} />
          <path d="M12 31 7 20l7 4 5-12 3 15-5 10zM57 18l7-9 1 12 7 5-9 3z" fill={colors.primary} />
          <path d="M24 52h22v4H24zm3 7h17v3H27z" fill={colors.primary} />
          <path d="M28 53h15v3H28zm3 6h10v2H31z" fill={colors.secondary} />
          <path d="M15 54h8v8h-8zM56 52h10v9H56z" fill={colors.dark} />
          <path d="M17 52h4v5h-4zm43-2h4v5h-4z" fill={colors.glow} />
        </>
      )}
    </svg>
  );
}