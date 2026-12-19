interface ArtworkPalette {
  bgStart: string;
  bgEnd: string;
  accent: string;
  glow: string;
}

const PALETTES: readonly ArtworkPalette[] = [
  { bgStart: '#1D2436', bgEnd: '#0B0D14', accent: '#E50914', glow: '#3B82F6' },
  { bgStart: '#2D1619', bgEnd: '#0E090A', accent: '#E50914', glow: '#F97316' },
  { bgStart: '#132A2E', bgEnd: '#091114', accent: '#14B8A6', glow: '#E50914' },
  { bgStart: '#231934', bgEnd: '#0C0914', accent: '#A855F7', glow: '#E50914' },
  { bgStart: '#2B2214', bgEnd: '#0F0D09', accent: '#F59E0B', glow: '#E50914' },
  { bgStart: '#1E242B', bgEnd: '#0B0E11', accent: '#EF4444', glow: '#64748B' },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function splitTitleLines(title: string, maxCharsPerLine: number): string[] {
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines.slice(0, 3);
}

export function createPosterArtwork(title: string, genre: string, seed: number): string {
  const palette = PALETTES[Math.abs(seed) % PALETTES.length];
  const lines = splitTitleLines(title, 14);
  const startY = 390 - (lines.length - 1) * 24;

  const textSvg = lines
    .map(
      (line, index) =>
        `<text x="36" y="${startY + index * 46}" fill="#FFFFFF" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="38" font-weight="800" letter-spacing="-0.8">${escapeXml(line)}</text>`,
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bgStart}"/>
      <stop offset="100%" stop-color="${palette.bgEnd}"/>
    </linearGradient>
    <radialGradient id="orb" cx="72%" cy="28%" r="55%">
      <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="scrim" x1="0" y1="0.35" x2="0" y2="1">
      <stop offset="0%" stop-color="#141414" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0A0A0A" stop-opacity="0.94"/>
    </linearGradient>
  </defs>
  <rect width="400" height="600" fill="url(#bg)"/>
  <rect width="400" height="600" fill="url(#orb)"/>
  <circle cx="295" cy="155" r="110" fill="${palette.accent}" fill-opacity="0.16"/>
  <path d="M0 440 Q140 350 400 420 L400 600 L0 600 Z" fill="#000000" fill-opacity="0.38"/>
  <rect width="400" height="600" fill="url(#scrim)"/>
  <rect x="28" y="28" width="32" height="32" rx="6" fill="#E50914"/>
  <text x="44" y="51" text-anchor="middle" fill="#FFFFFF" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="20" font-weight="900">F</text>
  <text x="36" y="${startY - 40}" fill="${palette.accent}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="13" font-weight="700" letter-spacing="2.4">${escapeXml(genre.toUpperCase())}</text>
  ${textSvg}
  <rect x="36" y="536" width="54" height="4" rx="2" fill="#E50914"/>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createBackdropArtwork(title: string, seed: number): string {
  const palette = PALETTES[Math.abs(seed) % PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="hbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bgStart}"/>
      <stop offset="55%" stop-color="#141414"/>
      <stop offset="100%" stop-color="${palette.bgEnd}"/>
    </linearGradient>
    <radialGradient id="hglow1" cx="72%" cy="34%" r="48%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hglow2" cx="46%" cy="22%" r="40%">
      <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#hbg)"/>
  <rect width="1600" height="900" fill="url(#hglow1)"/>
  <rect width="1600" height="900" fill="url(#hglow2)"/>
  <circle cx="1150" cy="310" r="240" fill="${palette.glow}" fill-opacity="0.12" stroke="${palette.glow}" stroke-opacity="0.22" stroke-width="2"/>
  <circle cx="1150" cy="310" r="165" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5" stroke-dasharray="8 10"/>
  <path d="M0 720 Q420 590 880 680 T1600 610 L1600 900 L0 900 Z" fill="#0B0B0D" fill-opacity="0.65"/>
  <path d="M0 790 Q540 690 1050 760 T1600 720 L1600 900 L0 900 Z" fill="#141414"/>
  <text x="1480" y="840" text-anchor="end" fill="#FFFFFF" fill-opacity="0.06" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="96" font-weight="900" letter-spacing="4">${escapeXml(title.toUpperCase())}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
