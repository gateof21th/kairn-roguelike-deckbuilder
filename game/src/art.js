// Hand-drawn inline SVG art: the keeper, the coast's creatures, and the
// title lighthouse. No image files, no network — just shapes and glow.
const wrap = (inner, w = 200, h = 220) =>
  `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-hidden="true">${inner}</svg>`;

export function keeperArt() {
  return wrap(`
  <defs><radialGradient id="lamp" cx="50%" cy="50%"><stop offset="0%" stop-color="#ffe9b0"/>
  <stop offset="55%" stop-color="#ffb43a"/><stop offset="100%" stop-color="#ff7a2f" stop-opacity=".15"/>
  </radialGradient></defs>
  <ellipse cx="100" cy="206" rx="62" ry="10" fill="#000" opacity=".45"/>
  <path d="M62 204 L74 96 Q100 78 126 96 L138 204 Z" fill="#f0b429"/>
  <path d="M62 204 L74 96 Q100 78 126 96 L138 204 L118 204 L110 116 L90 116 L82 204 Z" fill="#d98e12"/>
  <rect x="86" y="128" width="28" height="8" rx="3" fill="#5b3a10"/>
  <circle cx="100" cy="66" r="27" fill="#f2c79b"/>
  <path d="M70 62 Q100 26 130 62 L138 66 Q100 52 62 66 Z" fill="#f0b429"/>
  <rect x="82" y="34" width="36" height="20" rx="7" fill="#f0b429"/>
  <circle cx="90" cy="66" r="3.4" fill="#233"/><circle cx="110" cy="66" r="3.4" fill="#233"/>
  <path d="M88 82 Q100 90 112 82" stroke="#8a5a33" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M78 78 Q100 104 122 78 L118 104 Q100 116 82 104 Z" fill="#e8e2d4"/>
  <path d="M126 108 Q152 118 156 142" stroke="#d98e12" stroke-width="15" fill="none" stroke-linecap="round"/>
  <circle cx="158" cy="150" r="34" fill="url(#lamp)" opacity=".8"/>
  <rect x="144" y="132" width="28" height="38" rx="5" fill="#2b2b33" stroke="#d9a441" stroke-width="3"/>
  <rect x="150" y="139" width="16" height="24" rx="3" fill="#ffd98a"/>
  <path d="M148 132 Q158 118 168 132" stroke="#d9a441" stroke-width="3.4" fill="none"/>
  <path d="M74 108 Q52 128 54 156" stroke="#d98e12" stroke-width="15" fill="none" stroke-linecap="round"/>`);
}

const FOE_ART = {
  gull: `<ellipse cx="100" cy="196" rx="52" ry="9" fill="#000" opacity=".4"/>
    <path d="M28 92 Q66 40 104 78 Q150 34 178 76 Q138 84 118 104 Q66 118 28 92Z" fill="#dfe9ec"/>
    <ellipse cx="102" cy="126" rx="46" ry="38" fill="#f4f8f8"/>
    <circle cx="138" cy="98" r="24" fill="#fff"/>
    <path d="M158 94 L196 106 L158 118 Z" fill="#ff7a2f"/>
    <circle cx="144" cy="92" r="4.4" fill="#c22"/><circle cx="145" cy="91" r="1.6" fill="#fff"/>
    <path d="M120 78 L132 62 L140 80" stroke="#9fb6bd" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M88 162 L84 192 M112 162 L116 192" stroke="#ff7a2f" stroke-width="5" stroke-linecap="round"/>
    <path d="M64 128 Q92 112 118 130 Q92 146 64 128Z" fill="#b9cdd4"/>`,
  crab: `<ellipse cx="100" cy="198" rx="70" ry="10" fill="#000" opacity=".4"/>
    <path d="M40 168 L14 196 M58 178 L38 202 M142 178 L162 202 M160 168 L188 196" stroke="#c24b33" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="100" cy="138" rx="66" ry="46" fill="#e0643f"/>
    <ellipse cx="100" cy="126" rx="54" ry="34" fill="#ef7d55"/>
    <path d="M52 118 Q100 96 148 118 M58 142 Q100 124 142 142" stroke="#b8452a" stroke-width="5" fill="none"/>
    <circle cx="38" cy="92" r="27" fill="#e0643f"/><circle cx="162" cy="92" r="27" fill="#e0643f"/>
    <path d="M22 74 Q38 58 54 74 L38 88Z M146 74 Q162 58 178 74 L162 88Z" fill="#f4f8f8"/>
    <path d="M84 96 L80 66 M116 96 L120 66" stroke="#b8452a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="80" cy="60" r="10" fill="#ffe9b0"/><circle cx="120" cy="60" r="10" fill="#ffe9b0"/>
    <circle cx="80" cy="60" r="4" fill="#233"/><circle cx="120" cy="60" r="4" fill="#233"/>`,
  eel: `<ellipse cx="100" cy="200" rx="62" ry="9" fill="#000" opacity=".4"/>
    <path d="M30 188 Q70 120 44 96 Q24 76 58 56 Q96 34 128 62 Q162 92 140 132 Q126 158 152 184"
      stroke="#2f8f86" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M30 188 Q70 120 44 96 Q24 76 58 56 Q96 34 128 62 Q162 92 140 132 Q126 158 152 184"
      stroke="#3fd0c9" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="4 26"/>
    <circle cx="146" cy="188" r="24" fill="#2f8f86"/>
    <path d="M162 180 L192 190 L162 202Z" fill="#1d5f59"/>
    <circle cx="150" cy="180" r="4.6" fill="#ffe08a"/>
    <path d="M70 30 L58 8 L84 22 M118 40 L124 14 L138 36" stroke="#ffe08a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  smuggler: `<ellipse cx="100" cy="206" rx="54" ry="9" fill="#000" opacity=".45"/>
    <path d="M58 204 L68 92 Q100 74 132 92 L144 204Z" fill="#274b5e"/>
    <path d="M58 204 L68 92 Q100 74 132 92 L144 204 L120 204 L112 112 L88 112 L80 204Z" fill="#183140"/>
    <circle cx="100" cy="64" r="26" fill="#c99b76"/>
    <path d="M62 58 Q100 30 138 58 L146 64 Q100 50 54 64Z" fill="#10222e"/>
    <rect x="76" y="76" width="48" height="18" rx="8" fill="#7a2d3e"/>
    <circle cx="89" cy="63" r="3.6" fill="#122"/><circle cx="111" cy="63" r="3.6" fill="#122"/>
    <path d="M130 104 Q164 96 176 66" stroke="#274b5e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M176 66 L186 30" stroke="#8a6428" stroke-width="6" stroke-linecap="round"/>
    <path d="M186 30 Q202 40 192 58" stroke="#c9d6da" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect x="44" y="140" width="34" height="42" rx="7" fill="#5b3a10"/>
    <circle cx="61" cy="156" r="7" fill="#ffb43a"/>`,
  jelly: `<ellipse cx="100" cy="204" rx="48" ry="8" fill="#000" opacity=".35"/>
    <path d="M38 104 Q38 34 100 30 Q162 34 162 104 Q130 88 100 104 Q70 88 38 104Z" fill="#b18cff" opacity=".88"/>
    <path d="M58 100 Q58 52 100 48 Q142 52 142 100 Q118 88 100 100 Q82 88 58 100Z" fill="#d3bfff" opacity=".8"/>
    <circle cx="82" cy="72" r="5" fill="#2a1e3e"/><circle cx="118" cy="72" r="5" fill="#2a1e3e"/>
    <path d="M88 88 Q100 96 112 88" stroke="#2a1e3e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M56 104 Q44 140 58 168 Q70 192 54 206 M84 108 Q78 146 90 172 Q100 196 88 210
             M116 108 Q122 146 110 172 Q100 196 112 210 M144 104 Q156 140 142 168 Q130 192 146 206"
      stroke="#b18cff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
    <circle cx="100" cy="44" r="9" fill="#ffe9b0"/>`,
  knight: `<ellipse cx="100" cy="206" rx="60" ry="10" fill="#000" opacity=".45"/>
    <path d="M58 204 L66 104 Q100 86 134 104 L144 204Z" fill="#5e7a72"/>
    <path d="M66 130 Q100 114 134 130 M64 162 Q100 146 136 162" stroke="#3d5750" stroke-width="7" fill="none"/>
    <path d="M64 108 Q34 122 36 162 Q52 188 78 176 L74 118Z" fill="#7a9a8e" stroke="#d9a441" stroke-width="4"/>
    <circle cx="100" cy="70" r="30" fill="#8fb0a2"/>
    <rect x="78" y="64" width="44" height="9" rx="4" fill="#12242c"/>
    <path d="M100 40 Q88 14 64 16 Q86 30 88 44 M100 40 Q112 12 138 18 Q114 30 112 44" fill="#e0643f"/>
    <circle cx="84" cy="52" r="7" fill="#d8cfc0"/><circle cx="118" cy="48" r="6" fill="#d8cfc0"/>
    <circle cx="128" cy="140" r="8" fill="#d8cfc0"/><circle cx="76" cy="178" r="7" fill="#d8cfc0"/>
    <path d="M134 108 L178 52" stroke="#c9d6da" stroke-width="8" stroke-linecap="round"/>
    <path d="M178 52 L192 30 L186 62Z" fill="#e0643f"/>`,
  widow: `<ellipse cx="100" cy="206" rx="58" ry="10" fill="#000" opacity=".5"/>
    <path d="M52 206 Q62 110 100 92 Q138 110 150 206 Q100 190 52 206Z" fill="#1c2438"/>
    <path d="M66 206 Q74 128 100 114 Q126 128 136 206 Q100 194 66 206Z" fill="#2a3552"/>
    <circle cx="100" cy="72" r="27" fill="#e6ddcf"/>
    <path d="M70 66 Q72 30 100 28 Q128 30 130 66 Q116 48 100 50 Q84 48 70 66Z" fill="#141a2a"/>
    <path d="M72 60 Q60 130 70 190 M128 60 Q140 130 130 190" stroke="#141a2a" stroke-width="10" fill="none" opacity=".8"/>
    <circle cx="89" cy="72" r="4" fill="#7a2d3e"/><circle cx="111" cy="72" r="4" fill="#7a2d3e"/>
    <path d="M90 90 Q100 84 110 90" stroke="#7a2d3e" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M64 128 Q34 142 30 172 M136 128 Q166 142 170 172" stroke="#2a3552" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="122" r="10" fill="#3fd0c9" opacity=".9"/>`,
  bell: `<ellipse cx="100" cy="208" rx="74" ry="10" fill="#000" opacity=".55"/>
    <path d="M100 18 Q112 18 112 34 L112 44 Q150 58 156 118 L164 168 L36 168 L44 118 Q50 58 88 44 L88 34 Q88 18 100 18Z" fill="#8a6428"/>
    <path d="M58 66 Q52 116 48 156 M142 66 Q148 116 152 156" stroke="#6e4f1c" stroke-width="7" fill="none"/>
    <path d="M44 128 Q100 112 156 128" stroke="#d9a441" stroke-width="6" fill="none"/>
    <circle cx="100" cy="188" r="17" fill="#5b3a10"/>
    <circle cx="78" cy="94" r="7" fill="#ffe08a"/><circle cx="122" cy="94" r="7" fill="#ffe08a"/>
    <path d="M74 140 Q100 156 126 140" stroke="#3a2808" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M36 168 Q100 184 164 168 L168 182 Q100 198 32 182Z" fill="#d9a441"/>
    <path d="M52 44 Q30 70 34 104 M148 44 Q170 70 166 104" stroke="#3fd0c9" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>`,
};

export function foeArt(kind, scale = 1) {
  const inner = FOE_ART[kind] || FOE_ART.gull;
  const size = Math.round(200 * scale);
  return `<svg viewBox="0 0 200 220" width="${size}" height="${Math.round(size * 1.1)}" role="img" aria-hidden="true">${inner}</svg>`;
}

export function titleArt() {
  return `<svg viewBox="0 0 880 300" width="100%" role="img" aria-label="A lighthouse sweeping its beam over a stormy sea">
  <defs>
    <linearGradient id="beam" x1="0" x2="1"><stop offset="0%" stop-color="#ffe9b0" stop-opacity=".95"/>
    <stop offset="100%" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>
    <linearGradient id="beam2" x1="1" x2="0"><stop offset="0%" stop-color="#ffe9b0" stop-opacity=".8"/>
    <stop offset="100%" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>
  </defs>
  <circle cx="748" cy="52" r="30" fill="#f3e5c3"/><circle cx="734" cy="44" r="26" fill="#0d2438"/>
  <polygon points="440,66 862,6 862,150" fill="url(#beam)" opacity=".55"/>
  <polygon points="440,66 20,10 20,140" fill="url(#beam2)" opacity=".4"/>
  <path d="M0 252 Q90 226 180 250 T360 250 T540 250 T720 250 T880 248 L880 300 L0 300Z" fill="#0e3049"/>
  <path d="M0 268 Q110 246 220 266 T440 266 T660 266 T880 264 L880 300 L0 300Z" fill="#123c5c"/>
  <path d="M330 262 L386 196 L494 196 L556 262Z" fill="#1a2f42"/>
  <path d="M404 200 L416 84 L464 84 L476 200Z" fill="#e8e2d4"/>
  <path d="M410 160 L470 160 L474 200 L406 200Z M414 116 L466 116 L468 140 L412 140Z" fill="#c23b3b"/>
  <rect x="410" y="56" width="60" height="30" rx="5" fill="#2b2b33"/>
  <circle cx="440" cy="71" r="13" fill="#ffd98a"/>
  <path d="M402 56 L440 30 L478 56Z" fill="#c23b3b"/>
  <rect x="431" y="168" width="18" height="32" rx="8" fill="#2b2b33"/>
  <path d="M120 210 q14-16 30 0 M180 196 q12-13 26 0 M640 204 q14-16 30 0" stroke="#9fc6c9" stroke-width="4" fill="none" stroke-linecap="round"/>
  </svg>`;
}
