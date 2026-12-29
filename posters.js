// One drawing for each show, in the same order as shows.js. The record is in all of them.
const rec = (x, y, r) => `<use href="#rec" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}"/>`;
const POSTERS = [
  // Night Shift: the record as the moon over lit windows
  `${rec(250, 128, 92)}<g fill="var(--disc)"><circle cx="60" cy="70" r="4"/><circle cx="118" cy="130" r="3"/><circle cx="92" cy="28" r="3"/><circle cx="140" cy="62" r="4"/><circle cx="370" cy="40" r="4"/><circle cx="34" cy="150" r="3"/></g>
   <path fill="var(--far)" d="M0 330V222h70v-34h64v52h54v-26h76v40h52v-62h84v138z"/><path fill="var(--near)" d="M0 330v-62h44v-34h72v50h66v-26h58v36h70v-58h60v30h30v64z"/>
   <g fill="var(--disc)"><path d="M62 252h12v14H62zM86 252h12v14H86zM324 254h12v14h-12zM198 278h12v14h-12zM88 204h10v12H88zM340 208h10v12h-10z"/></g>`,
  // No Alarm: an alarm clock with a record for a face, bells quiet
  `<g stroke="var(--near)" stroke-width="16" stroke-linecap="round"><path d="M136 262l-26 38M264 262l26 38"/></g><g fill="var(--near)"><path d="M82 98a44 44 0 0 1 74-48zM318 98a44 44 0 0 0-74-48zM191 30h18v24h-18z"/><circle cx="200" cy="172" r="124"/></g>${rec(200, 172, 106)}
   <g stroke="var(--near)" stroke-width="11" stroke-linecap="round"><path d="M200 172v-72M200 172l48 30"/></g><path fill="var(--far)" d="M0 306h400v24H0z"/>`,
  // First Coffee: from above, the record as the saucer
  `<path fill="var(--far)" d="M0 0h118L0 190z"/>${rec(196, 168, 142)}<g fill="none" stroke="var(--near)" stroke-width="20"><path d="M262 128c60-34 92 36 30 62"/></g><circle cx="196" cy="168" r="84" fill="var(--near)"/><circle cx="196" cy="168" r="68" fill="var(--mid)"/><path d="M150 172c14-20 26-20 40 0s28 20 44-4" fill="none" stroke="var(--disc)" stroke-width="8" stroke-linecap="round"/>`,
  // The Lift: the record as a balloon
  `<path fill="var(--far)" d="M0 330v-58c70-44 130-12 200-26s120-52 200-20v104z"/>${rec(204, 126, 104)}<g stroke="var(--near)" stroke-width="4"><path d="M132 201l48 59M276 201l-48 59M204 230v30"/></g><path fill="var(--near)" d="M176 258h56l-7 40h-42z"/><g fill="#fff"><path d="M20 96a18 18 0 0 1 32-10 22 22 0 0 1 40 8 14 14 0 0 1 2 28H26a14 14 0 0 1-6-26zM322 196a14 14 0 0 1 25-8 17 17 0 0 1 31 6 11 11 0 0 1 2 22h-54a11 11 0 0 1-4-20z"/></g>`,
  // Side B: a cassette with records for reels
  `<g transform="rotate(-8 200 165)"><rect x="42" y="58" width="316" height="212" rx="18" fill="var(--near)"/><rect x="64" y="80" width="272" height="132" rx="8" fill="var(--disc)"/><path fill="var(--mid)" d="M64 176h272v28a8 8 0 0 1-8 8H72a8 8 0 0 1-8-8z"/><rect x="100" y="112" width="200" height="76" rx="38" fill="var(--near)"/>${rec(140, 150, 32)}${rec(260, 150, 32)}<path fill="var(--sky)" d="M112 270l14-40h148l14 40z"/><path fill="var(--near)" d="M80 90h9q9 0 9 7 0 4-4 6 6 1 6 8 0 8-10 8H80zm6 5v6h3q3 0 3-3t-3-3zm0 11v8h4q4 0 4-4t-4-4z"/></g>`,
  // The Long Way Home: a road into the setting record
  `${rec(232, 152, 108)}<path fill="var(--far)" d="M0 330V178c80-34 150-6 220 6s120-20 180-8v154z"/><path fill="var(--mid)" d="M0 330v-90c90-40 190 0 400-34v124z"/><path fill="var(--near)" d="M60 330c20-54 130-52 146-84 8-16-18-22-10-36h18c4 14 40 18 34 44-8 36-26 44-28 76z"/><g stroke="var(--disc)" stroke-width="5" stroke-linecap="round" fill="none"><path d="M140 322c8-16 22-24 34-32M196 274c12-10 20-18 22-28M212 230c-4-6-7-8-8-13"/></g>`,
  // Greek Wave: the record going down into the sea
  `${rec(200, 150, 116)}<path fill="var(--far)" d="M0 330V182q25-26 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v148z"/><path fill="var(--mid)" d="M-25 330V226q25-26 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0v104z"/><path fill="var(--near)" d="M0 330v-58q25-26 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v58z"/><path fill="#fff" d="M268 172l64 0-14 22h-40zM298 168V92l40 68z"/>`,
  // Afterglow: a turntable after dark
  `<rect x="34" y="38" width="332" height="262" rx="18" fill="var(--near)"/>${rec(166, 169, 110)}<circle cx="318" cy="84" r="20" fill="var(--far)"/><g stroke="var(--ink)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M318 84v112l-52 38"/></g><path fill="var(--ink)" d="M250 230l20-15 14 18-20 15z"/><circle cx="318" cy="84" r="8" fill="var(--ink)"/><circle cx="300" cy="272" r="7" fill="var(--disc)"/><circle cx="326" cy="272" r="7" fill="var(--far)"/>`
];
