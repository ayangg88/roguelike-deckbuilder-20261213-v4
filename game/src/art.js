// CORAL COURT art: every character, card panel and backdrop is hand-drawn
// inline SVG — big rounded shapes, bold outlines, sunny reef colours.
// No emoji, no stock images, no external assets.
const O = 'stroke="#173f4a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#173f4a"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="7" fill="#ff9db0" opacity=".85"/>`;
const smile = (x, y, w = 26) => `<path d="M${x - w / 2} ${y} Q${x} ${y + w * 0.55} ${x + w / 2} ${y}" fill="none" ${O}/>`;
const fangs = (x, y) => `<path d="M${x - 24} ${y} Q${x} ${y + 22} ${x + 24} ${y} L${x + 14} ${y} L${x + 8} ${y + 13} L${x} ${y} L${x - 8} ${y + 13} L${x - 14} ${y} Z" fill="#fff" ${O}/>`;

export function heroSVG() {
  return `<svg viewBox="0 0 240 280" class="charSvg" aria-label="The Tidewarden">
  <ellipse cx="120" cy="262" rx="82" ry="14" fill="#0b5e63" opacity=".35"/>
  <path d="M52 252 Q30 150 74 108 L166 108 Q210 150 188 252 Q120 228 52 252Z" fill="#147d8a" ${O}/>
  <path d="M66 252 Q120 232 174 252 L166 196 Q120 182 74 196Z" fill="#ffb340" ${O}/>
  <path d="M40 168 Q8 196 30 228 Q58 222 66 190Z" fill="#ff8c69" ${O}/>
  <path d="M200 150 Q238 118 226 74" fill="none" ${O}/><circle cx="224" cy="64" r="17" fill="#ffe45e" ${O}/>
  <path d="M224 40 l6 14 14-4-10 11 10 10-15-2-5 14-6-14-15 2 10-10-10-11 14 4Z" fill="#ff6b8a" ${O}/>
  <circle cx="120" cy="86" r="56" fill="#ffd9b3" ${O}/>
  <path d="M62 78 Q58 18 120 16 Q182 18 178 78 Q150 44 120 52 Q90 44 62 78Z" fill="#ff6b5e" ${O}/>
  <path d="M84 30 q-8-24 10-30 q4 16 14 22 M120 24 q0-26 18-30 q2 18 12 26 M152 34 q14-20 26-14 q-6 16-2 26" fill="none" stroke="#ff8c69" stroke-width="13" stroke-linecap="round"/>
  <circle cx="84" cy="8" r="9" fill="#ffd166" ${O}/><circle cx="142" cy="4" r="9" fill="#7ed957" ${O}/><circle cx="180" cy="24" r="9" fill="#ff9db0" ${O}/>
  ${eye(98, 88)}${eye(142, 88)}${cheek(82, 108)}${cheek(158, 108)}${smile(120, 106, 34)}
  <circle cx="120" cy="156" r="20" fill="#fff3d6" ${O}/><path d="M104 156 q16-18 32 0 q-16 18-32 0Z" fill="#ff6b8a"/>
  <path d="M74 212 q14-12 28 0 q14-12 28 0 q14-12 28 0" fill="none" stroke="#fff3d6" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}

const BODIES = {
  kelp: `<path d="M70 250 Q52 120 84 44 Q104 120 96 250Z" fill="#2e9e6b" ${O}/><path d="M118 250 Q108 96 140 30 Q164 110 152 250Z" fill="#37b978" ${O}/><path d="M164 250 Q168 140 196 84 Q210 170 196 250Z" fill="#2e9e6b" ${O}/>${eye(122, 128, 9)}${eye(158, 128, 9)}${fangs(140, 156)}${cheek(104, 150)}`,
  jelly: `<path d="M46 150 Q40 44 120 40 Q200 44 194 150 Q160 128 120 146 Q80 128 46 150Z" fill="#bfe9ff" ${O}/><circle cx="120" cy="96" r="34" fill="#ff8fab" ${O}/><circle cx="120" cy="96" r="15" fill="#ff4d6d"/>${eye(88, 112, 8)}${eye(152, 112, 8)}<path d="M66 150 q-14 52 4 92 M102 152 q-8 56 6 96 M140 152 q8 56-4 96 M176 150 q14 52-4 92" fill="none" stroke="#ff8fab" stroke-width="13" stroke-linecap="round"/>`,
  crab: `<path d="M36 96 Q2 60 34 30 Q72 34 70 84Z" fill="#ff5e5e" ${O}/><path d="M204 96 Q238 60 206 30 Q168 34 170 84Z" fill="#ff5e5e" ${O}/><ellipse cx="120" cy="160" rx="86" ry="66" fill="#ff7b54" ${O}/><path d="M52 206 l-34 34 M76 220 l-22 36 M188 206 l34 34 M164 220 l22 36" ${O} fill="none"/><path d="M96 104 q-4-34-22-44 M144 104 q4-34 22-44" fill="none" ${O}/>${eye(72, 54, 11)}${eye(168, 54, 11)}${smile(120, 168, 44)}${cheek(74, 162)}${cheek(166, 162)}`,
  clam: `<path d="M28 190 Q20 84 120 70 Q220 84 212 190 Q120 158 28 190Z" fill="#c77dff" ${O}/><path d="M40 196 Q120 164 200 196 Q186 248 120 250 Q54 248 40 196Z" fill="#9d4edd" ${O}/><circle cx="120" cy="168" r="30" fill="#fff3d6" ${O}/>${eye(108, 162, 6)}${eye(132, 162, 6)}${smile(120, 176, 22)}<path d="M62 108 q10 34 4 62 M120 92 v58 M178 108 q-10 34-4 62" stroke="#e0aaff" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  puffer: `<circle cx="120" cy="150" r="88" fill="#ffd166" ${O}/><path d="M120 56 l8 24 M64 84 l20 16 M176 84 l-20 16 M44 150 h28 M196 150 h-28 M74 220 l16-20 M166 220 l-16-20" stroke="#e07a2f" stroke-width="11" stroke-linecap="round"/>${eye(92, 132, 10)}${eye(148, 132, 10)}<ellipse cx="120" cy="172" rx="17" ry="21" fill="#fff3d6" ${O}/>${cheek(70, 162)}${cheek(170, 162)}`,
  star: `<path d="M120 26 L150 104 L232 108 L168 158 L190 240 L120 192 L50 240 L72 158 L8 108 L90 104Z" fill="#ff9f1c" ${O}/>${eye(100, 140, 9)}${eye(140, 140, 9)}${fangs(120, 164)}<circle cx="120" cy="96" r="9" fill="#ffe45e"/><circle cx="76" cy="168" r="8" fill="#ffe45e"/><circle cx="164" cy="168" r="8" fill="#ffe45e"/>`,
  eel: `<path d="M36 238 Q20 130 96 118 Q60 66 118 34 Q196 40 188 116 Q182 176 120 172 Q170 196 150 244" fill="none" stroke="#43aa8b" stroke-width="46" stroke-linecap="round"/><path d="M36 238 Q20 130 96 118 Q60 66 118 34 Q196 40 188 116" fill="none" stroke="#7ed957" stroke-width="16" stroke-linecap="round"/><circle cx="150" cy="74" r="38" fill="#43aa8b" ${O}/>${eye(138, 66, 8)}${eye(166, 66, 8)}${fangs(152, 92)}<path d="M116 44 q34-30 58-6 q-26 6-34 22Z" fill="#ffd166" ${O}/>`,
  anemone: `<path d="M52 250 Q44 160 76 140 L164 140 Q196 160 188 250Z" fill="#ff70a6" ${O}/><path d="M70 146 q-26-56 2-86 M104 138 q-12-66 14-92 M140 138 q10-66 38-84 M168 146 q30-48 14-82" fill="none" stroke="#ff9db0" stroke-width="22" stroke-linecap="round"/><circle cx="72" cy="56" r="15" fill="#ffd166" ${O}/><circle cx="120" cy="42" r="15" fill="#ffd166" ${O}/><circle cx="180" cy="58" r="15" fill="#ffd166" ${O}/>${eye(98, 188, 9)}${eye(142, 188, 9)}${smile(120, 208, 36)}${cheek(78, 206)}${cheek(162, 206)}`,
  urchin: `<circle cx="120" cy="156" r="74" fill="#3a2e6b" ${O}/><path d="M120 62 V22 M70 84 L42 50 M170 84 l28-34 M52 140 H14 M188 140 h38 M76 216 l-26 30 M164 216 l26 30" stroke="#3a2e6b" stroke-width="13" stroke-linecap="round"/>${eye(96, 146, 10)}${eye(144, 146, 10)}${fangs(120, 176)}<path d="M84 104 q36-22 72 0 l-8 22 q-28-14-56 0Z" fill="#ffd166" ${O}/>`,
  seahorse: `<path d="M150 34 Q196 60 176 112 Q150 150 176 188 Q196 232 140 248 Q96 256 92 218 Q90 186 126 186" fill="none" stroke="#ff9e00" stroke-width="44" stroke-linecap="round"/><circle cx="150" cy="58" r="40" fill="#ffb340" ${O}/><path d="M184 62 h44 l-8 20 h-38Z" fill="#ff9e00" ${O}/>${eye(146, 52, 9)}${cheek(128, 76)}<path d="M118 26 l10-20 12 18 14-16 8 24Z" fill="#ff6b5e" ${O}/><path d="M104 140 q-40-6-48-44 q36 2 52 26Z" fill="#48cae4" ${O}/>`,
  turtle: `<ellipse cx="120" cy="168" rx="92" ry="72" fill="#2e9e6b" ${O}/><path d="M62 138 q58-40 116 0 q-10 62-58 66 q-48-4-58-66Z" fill="#43aa8b" ${O}/><path d="M120 104 v96 M76 128 q44 24 88 0" stroke="#1d6f4a" stroke-width="8" fill="none"/><circle cx="120" cy="66" r="38" fill="#8be04e" ${O}/>${eye(104, 60, 8)}${eye(136, 60, 8)}${smile(120, 78, 30)}<circle cx="120" cy="34" r="12" fill="#ffd166" ${O}/>`,
  squid: `<path d="M120 28 Q196 60 186 150 L54 150 Q44 60 120 28Z" fill="#c77dff" ${O}/>${eye(92, 118, 10)}${eye(148, 118, 10)}${smile(120, 140, 30)}<path d="M62 150 q-16 58 6 96 M100 154 q-6 60 8 94 M142 154 q6 60-8 94 M178 150 q16 58-6 96" fill="none" stroke="#9d4edd" stroke-width="16" stroke-linecap="round"/><path d="M84 52 q36-22 72 0" stroke="#e0aaff" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  ray: `<path d="M120 70 Q210 40 236 128 Q180 196 120 188 Q60 196 4 128 Q30 40 120 70Z" fill="#5b7fff" ${O}/><path d="M120 188 q6 44-22 66" fill="none" ${O}/>${eye(94, 118, 9)}${eye(146, 118, 9)}${smile(120, 140, 40)}${cheek(72, 136)}${cheek(168, 136)}<circle cx="66" cy="104" r="8" fill="#bfe9ff"/><circle cx="176" cy="104" r="8" fill="#bfe9ff"/><circle cx="120" cy="88" r="8" fill="#bfe9ff"/>`,
  octopus: `<path d="M44 158 Q36 48 120 42 Q204 48 196 158 Q160 138 120 154 Q80 138 44 158Z" fill="#ff7a9e" ${O}/>${eye(92, 112, 10)}${eye(148, 112, 10)}${smile(120, 132, 34)}${cheek(68, 130)}${cheek(172, 130)}<path d="M58 156 q-20 52 8 84 M98 160 q-8 56 10 86 M144 160 q8 56-10 86 M184 156 q20 52-8 84" fill="none" stroke="#ff5e7a" stroke-width="18" stroke-linecap="round"/><path d="M84 56 q36-24 72 0 l-10 24 q-26-14-52 0Z" fill="#fff3d6" ${O}/>`,
  shark: `<path d="M16 150 Q70 70 150 76 L224 118 L156 142 Q214 168 150 214 Q70 226 16 150Z" fill="#7fb3c8" ${O}/><path d="M40 176 Q110 214 168 196 Q104 240 40 176Z" fill="#fff3d6"/><path d="M104 80 q16-52 58-58 q-8 40 6 62Z" fill="#5b8fa8" ${O}/>${eye(168, 116, 10)}<path d="M150 146 q34 10 62-12 l-14 26-12-18-14 20-10-18Z" fill="#fff" ${O}/>`,
  golem: `<rect x="52" y="86" width="136" height="140" rx="42" fill="#ff8c69" ${O}/><path d="M52 140 q-42 8-36 56 q30 14 44-16 M188 140 q42 8 36 56 q-30 14-44-16" fill="#ff6b5e" ${O}/><path d="M76 92 q-16-48 18-66 q10 30 26 40 M150 84 q6-52 42-56 q0 34-14 50" fill="none" stroke="#ff6b5e" stroke-width="20" stroke-linecap="round"/>${eye(94, 146, 10)}${eye(146, 146, 10)}${fangs(120, 178)}<circle cx="120" cy="112" r="14" fill="#ffe45e" ${O}/>`,
  queen: `<path d="M52 258 Q34 140 84 104 L156 104 Q206 140 188 258 Q120 234 52 258Z" fill="#7b2d8b" ${O}/><path d="M70 258 Q120 238 170 258 L160 190 Q120 176 80 190Z" fill="#ffd166" ${O}/><path d="M38 170 Q2 140 22 100 M202 170 Q238 140 218 100" fill="none" stroke="#c77dff" stroke-width="22" stroke-linecap="round"/><circle cx="120" cy="82" r="54" fill="#d8b4fe" ${O}/><path d="M66 74 Q64 10 120 8 Q176 10 174 74 Q146 40 120 48 Q94 40 66 74Z" fill="#3a2e6b" ${O}/><path d="M84 26 l12-24 24 20 24-20 12 24-12 16H96Z" fill="#ffd60a" ${O}/>${eye(98, 86, 8)}${eye(142, 86, 8)}<path d="M102 114 q18 12 36 0" fill="none" stroke="#7b2d8b" stroke-width="6" stroke-linecap="round"/>${cheek(80, 104)}${cheek(160, 104)}<circle cx="120" cy="152" r="17" fill="#ff4d6d" ${O}/>`,
};
export function foeSVG(kind) {
  return `<svg viewBox="0 0 240 280" class="charSvg"><ellipse cx="120" cy="262" rx="84" ry="14" fill="#0b5e63" opacity=".35"/>${BODIES[kind] || BODIES.crab}</svg>`;
}

const ICONS = {
  coral:'<path d="M50 84 V44 M50 58 L28 38 M50 50 L72 30" stroke="#ff6b5e" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="28" cy="34" r="9" fill="#ffd166"/><circle cx="72" cy="26" r="9" fill="#ff9db0"/><circle cx="50" cy="38" r="9" fill="#ffe45e"/>',
  shell:'<path d="M18 72 Q16 26 50 22 Q84 26 82 72 Q50 58 18 72Z" fill="#ffb3c6"/><path d="M50 24 V60 M32 30 q6 20 4 34 M68 30 q-6 20-4 34" stroke="#ff7a9e" stroke-width="6" fill="none"/>',
  drop:'<path d="M50 10 Q78 46 78 64 a28 24 0 1 1-56 0 Q22 46 50 10Z" fill="#7ed6ff"/><ellipse cx="40" cy="62" rx="8" ry="12" fill="#e6f7ff"/>',
  wave:'<path d="M8 62 Q28 30 48 58 Q66 84 92 44 L92 86 L8 86Z" fill="#38c6d9"/><path d="M14 52 q14-18 30-4" stroke="#e6f7ff" stroke-width="8" fill="none" stroke-linecap="round"/>',
  thorn:'<path d="M24 86 Q40 40 78 16 M40 58 l-18-4 12 16 M58 38 L42 26 l4 20" stroke="#2e9e6b" stroke-width="10" fill="none" stroke-linecap="round"/>',
  sprout:'<path d="M50 88 V52" stroke="#2e9e6b" stroke-width="9" stroke-linecap="round"/><path d="M50 52 Q22 52 18 24 Q48 24 50 52Z" fill="#7ed957"/><path d="M50 44 Q78 44 82 16 Q52 16 50 44Z" fill="#a3e635"/>',
  kelp:'<path d="M34 88 Q24 48 40 14 M62 88 Q74 44 58 12" stroke="#2e9e6b" stroke-width="13" fill="none" stroke-linecap="round"/>',
  sand:'<path d="M14 82 Q50 34 86 82Z" fill="#f2d492"/><circle cx="38" cy="66" r="4" fill="#d9a441"/><circle cx="60" cy="58" r="4" fill="#d9a441"/><circle cx="50" cy="74" r="4" fill="#d9a441"/>',
  claw:'<path d="M28 84 Q10 40 44 20 Q40 48 58 58 Q78 40 84 16 Q96 56 62 84Z" fill="#ff7b54"/>',
  pearl:'<circle cx="50" cy="54" r="30" fill="#fff3d6"/><ellipse cx="40" cy="42" rx="11" ry="8" fill="#fff"/><path d="M24 84 q26-12 52 0" stroke="#ffb3c6" stroke-width="9" fill="none" stroke-linecap="round"/>',
  jelly:'<path d="M22 52 Q20 16 50 14 Q80 16 78 52 Q64 42 50 50 Q36 42 22 52Z" fill="#bfe9ff"/><path d="M32 54 q-4 22 2 34 M50 56 v32 M68 54 q4 22-2 34" stroke="#ff8fab" stroke-width="8" fill="none" stroke-linecap="round"/>',
  fin:'<path d="M18 78 Q50 14 88 30 Q64 52 66 82 Q40 66 18 78Z" fill="#38c6d9"/>',
  bubble:'<circle cx="38" cy="58" r="25" fill="#48cae4"/><circle cx="69" cy="33" r="17" fill="#90e0ef"/><circle cx="30" cy="50" r="7" fill="#fff"/><circle cx="64" cy="27" r="5" fill="#fff"/>',
  urchin:'<circle cx="50" cy="56" r="24" fill="#3a2e6b"/><path d="M50 30 V10 M30 38 L16 24 M70 38 l14-14 M26 56 H8 M74 56 h18 M34 76 L22 90 M66 76 l12 14" stroke="#3a2e6b" stroke-width="7" stroke-linecap="round"/>',
  scythe:'<path d="M28 90 Q30 34 86 14 Q58 44 52 84Z" fill="#e8f6ff"/><path d="M30 90 L44 44" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>',
  flower:'<circle cx="50" cy="30" r="15" fill="#ff8fab"/><circle cx="28" cy="50" r="15" fill="#ff8fab"/><circle cx="72" cy="50" r="15" fill="#ff8fab"/><circle cx="38" cy="72" r="15" fill="#ffb3c6"/><circle cx="62" cy="72" r="15" fill="#ffb3c6"/><circle cx="50" cy="52" r="14" fill="#ffd166"/>',
  sun:'<circle cx="50" cy="50" r="24" fill="#ffd166"/><path d="M50 8 v14 M50 78 v14 M8 50 h14 M78 50 h14 M20 20 l10 10 M80 20 L70 30 M20 80 l10-10 M80 80 L70 70" stroke="#ffb703" stroke-width="9" stroke-linecap="round"/>',
  pool:'<ellipse cx="50" cy="62" rx="38" ry="22" fill="#48cae4"/><ellipse cx="50" cy="56" rx="26" ry="13" fill="#90e0ef"/><circle cx="50" cy="30" r="13" fill="#ffd166"/>',
  anchor:'<circle cx="50" cy="18" r="9" fill="none" stroke="#5b7a8c" stroke-width="8"/><path d="M50 27 V82 M24 44 H76 M18 62 Q24 88 50 86 Q76 88 82 62" stroke="#5b7a8c" stroke-width="9" fill="none" stroke-linecap="round"/>',
  crystal:'<path d="M50 8 L76 40 L50 92 L24 40Z" fill="#c77dff"/><path d="M24 40 H76 M50 8 L40 40 L50 92 L62 40" stroke="#e0aaff" stroke-width="5" fill="none"/>',
  bolt:'<path d="M56 6 L22 56 H46 L38 94 L78 40 H52Z" fill="#ffe45e"/>',
  wall:'<rect x="12" y="26" width="76" height="56" rx="8" fill="#2e9e6b"/><rect x="16" y="30" width="32" height="14" rx="4" fill="#7ed957"/><rect x="52" y="30" width="32" height="14" rx="4" fill="#43aa8b"/><rect x="34" y="48" width="32" height="14" rx="4" fill="#7ed957"/><rect x="16" y="66" width="32" height="12" rx="4" fill="#43aa8b"/><rect x="52" y="66" width="32" height="12" rx="4" fill="#a3e635"/>',
  lantern:'<rect x="30" y="26" width="40" height="52" rx="14" fill="#ffd166"/><circle cx="50" cy="52" r="13" fill="#fff3d6"/><path d="M38 26 q12-16 24 0" stroke="#8a5a2b" stroke-width="8" fill="none"/>',
  arm:'<path d="M26 88 Q20 46 48 34 Q44 14 66 14 Q88 16 80 40 Q92 62 66 88Z" fill="#ffb3a0"/>',
  vortex:'<path d="M50 12 a38 38 0 1 1-34 52 M50 30 a20 20 0 1 0 18 28" stroke="#4361ee" stroke-width="11" fill="none" stroke-linecap="round"/>',
  map:'<path d="M14 24 L38 14 L62 24 L86 14 V76 L62 86 L38 76 L14 86Z" fill="#f6e2b3"/><path d="M38 14 V76 M62 24 V86" stroke="#d9a441" stroke-width="5"/><path d="M24 62 q18-22 34-8" stroke="#ff6b5e" stroke-width="6" fill="none" stroke-dasharray="7 6"/><circle cx="66" cy="42" r="7" fill="#ff4d6d"/>',
  puffer:'<circle cx="50" cy="54" r="30" fill="#ffd166"/><circle cx="40" cy="48" r="5" fill="#173f4a"/><circle cx="60" cy="48" r="5" fill="#173f4a"/><ellipse cx="50" cy="64" rx="8" ry="10" fill="#fff3d6"/>',
  crown:'<path d="M14 74 L10 34 L34 52 L50 24 L66 52 L90 34 L86 74Z" fill="#ffd60a"/><circle cx="50" cy="62" r="8" fill="#ff4d6d"/>',
  seahorse:'<path d="M62 14 Q86 32 72 56 Q56 76 70 90" fill="none" stroke="#ff9e00" stroke-width="20" stroke-linecap="round"/><circle cx="62" cy="28" r="17" fill="#ffb340"/><circle cx="58" cy="25" r="4" fill="#173f4a"/>',
  scale:'<circle cx="50" cy="50" r="34" fill="#ffd166"/><circle cx="50" cy="50" r="24" fill="#ffb340"/><path d="M50 34 v32 M40 42 q10-8 20 0 q-10 8-20 0 M40 58 q10-8 20 0 q-10 8-20 0" stroke="#b35c00" stroke-width="6" fill="none" stroke-linecap="round"/>',
  bell:'<path d="M50 14 Q78 30 76 62 L84 76 H16 L24 62 Q22 30 50 14Z" fill="#ffd166"/><circle cx="50" cy="86" r="8" fill="#e07a2f"/>',
};
export function iconSVG(name) {
  return `<svg viewBox="0 0 100 100" class="iconSvg">${ICONS[name] || ICONS.coral}</svg>`;
}
export function cardArtSVG(card) {
  return `<svg viewBox="0 0 160 104" class="cardArtSvg">
    <rect width="160" height="104" fill="${card.hue}"/>
    <circle cx="132" cy="18" r="26" fill="#ffffff" opacity=".28"/><circle cx="18" cy="92" r="30" fill="#ffffff" opacity=".2"/>
    <path d="M0 84 Q40 66 80 82 Q120 98 160 80 V104 H0Z" fill="#0b5e63" opacity=".28"/>
    <g transform="translate(22,-6) scale(1.16)">${ICONS[card.art] || ICONS.coral}</g></svg>`;
}
// Filled sunlit backdrop: gradient water, god rays, stone arches, kelp, coral
// gardens, bubbles and a sandy floor — no empty space anywhere.
export function backdropSVG() {
  let bubbles = '', kelp = '', coral = '';
  const bx = [60, 150, 300, 470, 640, 820, 990, 1130, 1210, 220, 730, 1060];
  bx.forEach((x, i) => { bubbles += `<circle cx="${x}" cy="${90 + (i * 53) % 420}" r="${5 + (i % 4) * 3}" fill="#e6f7ff" opacity=".55"/>`; });
  [26, 96, 1180, 1246, 560, 700].forEach((x, i) => {
    kelp += `<path d="M${x} 800 Q${x - 26} 560 ${x + 8} ${330 + i * 22} Q${x + 34} 560 ${x + 26} 800Z" fill="${i % 2 ? '#1d8a5f' : '#27a873'}" opacity=".8"/>`;
  });
  [70, 240, 430, 880, 1080, 1230].forEach((x, i) => {
    coral += `<g transform="translate(${x},${742 - (i % 3) * 14})"><path d="M0 60 V6 M0 30 L-26 8 M0 22 L26 2" stroke="${['#ff6b5e', '#ff8fab', '#ffb340'][i % 3]}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-28" cy="4" r="10" fill="#ffd166"/><circle cx="28" cy="-2" r="10" fill="#ff9db0"/></g>`;
  });
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fe8dd"/><stop offset=".45" stop-color="#2fbfae"/><stop offset="1" stop-color="#0e7d8a"/>
  </linearGradient></defs>
  <rect width="1280" height="800" fill="url(#water)"/>
  <path d="M180 0 L330 0 L210 800 L40 800Z" fill="#fff8d6" opacity=".20"/>
  <path d="M560 0 L660 0 L600 800 L470 800Z" fill="#fff8d6" opacity=".16"/>
  <path d="M950 0 L1120 0 L1080 800 L900 800Z" fill="#fff8d6" opacity=".20"/>
  <path d="M-40 800 V330 Q180 90 400 330 V800" fill="none" stroke="#0b6e7d" stroke-width="34" opacity=".55"/>
  <path d="M390 800 V300 Q640 60 890 300 V800" fill="none" stroke="#0b6e7d" stroke-width="34" opacity=".5"/>
  <path d="M880 800 V330 Q1100 90 1320 330 V800" fill="none" stroke="#0b6e7d" stroke-width="34" opacity=".55"/>
  <path d="M0 800 V726 Q320 686 640 720 Q960 754 1280 714 V800Z" fill="#f2d492"/>
  <path d="M0 800 V756 Q360 724 720 750 Q1040 772 1280 746 V800Z" fill="#e8c766"/>
  ${kelp}${coral}${bubbles}
  <circle cx="180" cy="120" r="7" fill="#fff" opacity=".8"/><circle cx="1040" cy="180" r="6" fill="#fff" opacity=".8"/>
  <circle cx="640" cy="90" r="8" fill="#fff" opacity=".7"/><circle cx="420" cy="220" r="5" fill="#fff" opacity=".7"/>
  </svg>`;
}
export function nodeIcon(type) {
  const map = { battle:'claw', elite:'crown', rest:'sun', shop:'scale', event:'bubble', treasure:'pearl', boss:'crown' };
  return iconSVG(map[type] || 'coral');
}
