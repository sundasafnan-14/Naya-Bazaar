/** Naya Bazaar cart logo (same artwork as the store sign) on a cream badge. */
export default function Logo({ size = 96, className = '' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width={size} height={size} className={className} role="img" aria-label="Naya Bazaar">
      <defs>
        <linearGradient id="nb-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf7"/><stop offset="1" stopColor="#f3e9d2"/></linearGradient>
        <radialGradient id="nb-ap" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#ff7a6b"/><stop offset="1" stopColor="#c62828"/></radialGradient>
        <linearGradient id="nb-br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6b04a"/><stop offset="1" stopColor="#d9851c"/></linearGradient>
      </defs>
      <rect width="240" height="240" rx="56" fill="url(#nb-bg)"/>
      <rect x="5" y="5" width="230" height="230" rx="52" fill="none" stroke="#e4d6b4" strokeWidth="6"/>
      <g transform="translate(134 118) scale(0.62)" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="-46" cy="-58" rx="36" ry="34" fill="url(#nb-ap)"/>
        <path d="M-46 -90 L-42 -102" stroke="#5b3a1e" strokeWidth="5" fill="none"/>
        <path d="M-42 -98 C-34 -112 -16 -112 -8 -104 C-18 -92 -32 -90 -42 -98 Z" fill="#43a047"/>
        <g transform="translate(14 -52) rotate(-6)">
          <ellipse cx="0" cy="-24" rx="30" ry="44" fill="#4caf50"/>
          <ellipse cx="-10" cy="-26" rx="14" ry="32" fill="#81c784" transform="rotate(11 -10 -26)"/>
          <path d="M0 10 L0 -60" stroke="#2e7d32" strokeWidth="3" fill="none"/>
        </g>
        <g transform="translate(72 -48) rotate(20)">
          <ellipse cx="0" cy="-18" rx="17" ry="56" fill="url(#nb-br)"/>
          <path d="M-8 -40 L8 -48 M-8 -18 L8 -26 M-8 4 L8 -4" stroke="#ffffff" strokeOpacity=".55" strokeWidth="4" fill="none"/>
        </g>
        <polygon points="-108,-30 120,-30 92,62 -80,62" fill="#fffdf6" stroke="#1c7a3e" strokeWidth="12"/>
        <path d="M-62 -30 L-46 62 M-17 -30 L-11 62 M29 -30 L24 62 M74 -30 L58 62 M-98 0 L106 0 M-89 31 L99 31" stroke="#1c7a3e" strokeWidth="6" fill="none"/>
        <path d="M-158 -78 L-128 -78 L-96 74 L84 74" stroke="#1c7a3e" strokeWidth="12" fill="none"/>
        <circle cx="-60" cy="104" r="15" fill="#1c7a3e"/><circle cx="70" cy="104" r="15" fill="#1c7a3e"/>
      </g>
    </svg>
  );
}
