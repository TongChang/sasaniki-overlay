/** DJ画面の絵（SVG）。動かす部分には class を付けて、dj-stage.ts から触る */

const platter = (cx: number) => `
  <ellipse cx="${cx}" cy="60" rx="70" ry="31" fill="#17151b"/>
  <ellipse cx="${cx}" cy="56" rx="70" ry="31" fill="#4b4552"/>
  <ellipse cx="${cx}" cy="56" rx="60" ry="26" fill="#25212a"/>
  <g transform="translate(${cx} 56) scale(1 .43)"><g class="platter">
    <path fill="none" stroke="#5d5666" stroke-width="3" d="M-46 0A46 46 0 0 1 0 -46M46 0A46 46 0 0 1 0 46"/>
    <circle r="25" fill="#ffcf8a"/><path stroke="#ff8f6b" stroke-width="9" stroke-linecap="round" d="M0 -30V-54"/>
    <circle r="5" fill="#4a3426"/></g></g>`;

const pads = (x: number) =>
  [0, 1, 2, 3]
    .map(
      (i) =>
        `<rect class="pad" x="${x + i * 27}" y="98" width="22" height="11" rx="3" fill="#ff8f6b"/>`,
    )
    .join('');

/** 木の台とDJコントローラー */
export const boothArt = `<svg viewBox="0 0 410 176">
  <path fill="#7a5238" d="M14 112H396L408 134H2Z"/>
  <path fill="#5e3d2a" d="M2 134H408V176H2Z"/>
  <path fill="none" stroke="#4a2f20" stroke-width="3" d="M2 156H408M120 134V156M290 134V156M205 156V176"/>
  <path fill="#1c1920" d="M22 104H388V122Q388 128 382 128H28Q22 128 22 122Z"/>
  <path fill="#36313c" d="M44 18H366Q372 18 374 24L390 112Q390 118 384 118H26Q20 118 20 112L36 24Q38 18 44 18Z"/>
  ${platter(112)}${platter(298)}${pads(60)}${pads(246)}
  <path stroke="#17151b" stroke-width="5" stroke-linecap="round" d="M194 66V98M216 66V98M182 108H228"/>
  <g fill="#fff6e6"><rect x="187" y="74" width="14" height="8" rx="2"/><rect x="209" y="84" width="14" height="8" rx="2"/>
    <rect class="fader" x="198" y="102" width="9" height="13" rx="2"/></g>
  <g fill="#8d8596"><circle cx="194" cy="32" r="5"/><circle cx="216" cy="32" r="5"/><circle cx="194" cy="48" r="5"/><circle cx="216" cy="48" r="5"/></g>
</svg>`;

/** ミラーボール。タイルは球に沿って並べる */
export function ballArt(): string {
  const palette = ['#fff6e6', '#ffd9a0', '#c9d8ea', '#8fa3c4', '#6f7fa6', '#a9e3c4', '#f7b39b'];
  const rows = 9;
  let tiles = '';
  for (let r = 0; r < rows; r++) {
    const a0 = -Math.PI / 2 + (Math.PI * r) / rows;
    const a1 = a0 + Math.PI / rows;
    const cols = 10;
    for (let c = 0; c < cols; c++) {
      const b0 = -Math.PI / 2 + (Math.PI * c) / cols;
      const b1 = b0 + Math.PI / cols;
      const p = (a: number, b: number) =>
        `${(100 + 92 * Math.cos(a) * Math.sin(b)).toFixed(1)} ${(100 + 92 * Math.sin(a)).toFixed(1)}`;
      const color = palette[(r * 5 + c * 3 + ((r * c) % 4)) % palette.length];
      tiles += `<path class="tile" fill="${color}" d="M${p(a0, b0)}L${p(a0, b1)}L${p(a1, b1)}L${p(a1, b0)}Z"/>`;
    }
  }
  return `<svg viewBox="0 0 200 200"><defs><radialGradient id="ball-shade" cx=".34" cy=".3" r=".8">
    <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#16152a" stop-opacity=".75"/></radialGradient></defs>
    <circle cx="100" cy="100" r="93" fill="#3b3a5c"/><g stroke="#3b3a5c" stroke-width="2.5">${tiles}</g>
    <circle cx="100" cy="100" r="93" fill="url(#ball-shade)"/><rect x="88" y="-4" width="24" height="14" rx="4" fill="#6d6675"/></svg>`;
}

export const signIcon = `<svg viewBox="0 0 48 44"><path fill="#4a3426" d="M12 2H36Q46 2 46 12V22Q46 32 36 32H24L13 42V32H12Q2 32 2 22V12Q2 2 12 2Z"/>
  <g fill="#ffcf8a"><circle cx="14" cy="17" r="3.4"/><circle cx="24" cy="17" r="3.4"/><circle cx="34" cy="17" r="3.4"/></g></svg>`;

// ---------- ヤモリ ----------
const SKIN = '#7cc651';
const LINE = '#2f5a24';
const line = `stroke="${LINE}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
const TAIL = 'M380 580C600 590 668 440 612 318C578 246 494 276 512 346';

const spots = (list: number[][]) =>
  list
    .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ff8f4f"/>`)
    .join('');

const geckoEye = (x: number, y: number) => `
  <circle cx="${x}" cy="${y}" r="58" fill="${SKIN}" ${line}/>
  <circle cx="${x}" cy="${y}" r="44" fill="#ffd25e" stroke="#e89a35" stroke-width="7"/>
  <g class="pupil"><ellipse cx="${x + 5}" cy="${y + 4}" rx="8" ry="33" fill="#1e1c1e"/>
    <circle cx="${x + 15}" cy="${y - 10}" r="9" fill="#fff"/></g>
  <g class="lid-half"><path fill="#5fa53c" d="M${x - 50} ${y - 14}A52 52 0 0 1 ${x + 50} ${y - 14}Z"/>
    <path ${line} d="M${x - 50} ${y - 14}H${x + 50}"/></g>
  <g class="lid-full"><circle cx="${x}" cy="${y}" r="51" fill="#5fa53c"/>
    <path fill="none" ${line} d="M${x - 40} ${y + 8}Q${x} ${y + 34} ${x + 40} ${y + 8}"/></g>`;

const headphones = `
  <path fill="none" stroke="#2b2730" stroke-width="24" stroke-linecap="round" d="M136 214C132 -64 504 -64 500 214"/>
  <path fill="none" stroke="#7b7385" stroke-width="6" stroke-linecap="round" d="M154 152C186 -26 450 -26 482 152"/>
  <rect x="100" y="172" width="62" height="104" rx="29" fill="#2b2730"/><rect x="106" y="186" width="34" height="76" rx="17" fill="#ff8f4f"/>
  <rect x="474" y="172" width="62" height="104" rx="29" fill="#2b2730"/><rect x="496" y="186" width="34" height="76" rx="17" fill="#ff8f4f"/>`;

export const geckoArt = `<svg class="ghost-figure" viewBox="0 0 636 700">
  <g class="tail" fill="none"><path stroke="${LINE}" stroke-width="80" stroke-linecap="round" d="${TAIL}"/>
    <path stroke="${SKIN}" stroke-width="66" stroke-linecap="round" d="${TAIL}"/>
    <path stroke="#ff8f4f" stroke-width="66" stroke-dasharray="18 46" d="${TAIL}"/></g>
  <path fill="${SKIN}" ${line} d="M196 560C186 460 204 390 246 340H390C432 390 450 460 440 560Z"/>
  <path fill="#f3f0c4" d="M252 560C246 460 260 400 290 352H346C376 400 390 460 384 560Z"/>
  <path fill="none" stroke="#5fa53c" stroke-width="13" stroke-linecap="round" d="M226 420L250 430M214 446L240 454M410 420L386 430M422 446L396 454"/>
  ${spots([
    [222, 470, 14, 10],
    [416, 470, 14, 10],
  ])}
  <g class="head">
    <path fill="${SKIN}" ${line} d="M318 70C400 70 474 108 492 176C500 232 456 268 424 312C400 350 364 372 318 372C272 372 236 350 212 312C180 268 136 232 144 176C162 108 236 70 318 70Z"/>
    <path fill="none" stroke="#5fa53c" stroke-width="13" stroke-linecap="round" d="M286 88Q318 74 350 88M284 124Q300 116 306 124M334 124Q342 116 354 124M278 208L290 216M358 208L346 216M246 244L258 254M392 244L380 254"/>
    <path fill="#f3f0c4" d="M190 284C250 338 386 338 446 284C420 330 398 368 318 368C238 368 216 330 190 284Z"/>
    <path class="tongue" fill="#f27f86" stroke="${LINE}" stroke-width="6" stroke-linejoin="round" d="M344 316C340 360 348 404 366 404C384 404 390 358 385 308Z"/>
    <path fill="none" ${line} d="M172 262C240 340 396 340 464 262"/>
    <circle cx="298" cy="276" r="5" fill="${LINE}"/><circle cx="338" cy="276" r="5" fill="${LINE}"/>
    ${spots([
      [318, 104, 20, 12],
      [296, 146, 12, 9],
      [342, 150, 13, 9],
      [318, 190, 13, 9],
      [296, 228, 8, 6],
      [342, 232, 9, 6],
    ])}
    ${geckoEye(206, 164)}${geckoEye(430, 164)}${headphones}
  </g></svg>`;

const FINGERS = [
  [-40, 6],
  [-27, 27],
  [0, 37],
  [27, 25],
] as const;

const hand = (x: number, flip: number) => {
  const outline = FINGERS.map(
    ([a, b]) => `<path stroke="${LINE}" stroke-width="25" d="M0 0L${a} ${b}"/>`,
  ).join('');
  const toes = FINGERS.map(
    ([a, b]) => `<path stroke="${SKIN}" stroke-width="13" d="M0 0L${a} ${b}"/>
      <circle cx="${a}" cy="${b}" r="15" fill="${SKIN}" stroke="${LINE}" stroke-width="6"/>
      <path stroke="#c8ef9f" stroke-width="4" d="M${a - 6} ${b + 3}h12"/>`,
  ).join('');
  return `<g transform="translate(${x} 34) scale(${flip} 1)" stroke-linecap="round"><g class="hand">
    <path stroke="${LINE}" stroke-width="42" d="M22 -44L0 -2"/><path stroke="${SKIN}" stroke-width="29" d="M22 -44L0 -2"/>
    ${outline}${toes}<circle r="15" fill="${SKIN}"/></g></g>`;
};

/** 卓の手前に出る手（座標は boothArt と同じ） */
export const geckoHands = `<svg class="gecko-hands" viewBox="0 0 410 176">${hand(112, 1)}${hand(298, -1)}</svg>`;

const leg = (x: number, y: number, dir: number, lean: number) => `
  <g transform="translate(${x} ${y})"><g class="leg" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path stroke="${LINE}" stroke-width="13" d="M0 0L${lean} ${13 * dir}L${lean + 9} ${20 * dir}"/>
    <path stroke="${SKIN}" stroke-width="7" d="M0 0L${lean} ${13 * dir}L${lean + 9} ${20 * dir}"/>
    <circle cx="${lean + 11}" cy="${21 * dir}" r="6.5" fill="${SKIN}" stroke="${LINE}" stroke-width="3"/></g></g>`;

/** 枠の上を走る、上から見たちびヤモリ（右向き） */
export const crawlerArt = `<svg viewBox="0 0 200 80">
  <g class="crawler-tail" fill="none" stroke-linecap="round"><path stroke="${LINE}" stroke-width="19" d="M92 40C66 40 54 28 34 34S14 46 6 40"/>
    <path stroke="${SKIN}" stroke-width="12" d="M92 40C66 40 54 28 34 34S14 46 6 40"/>
    <path stroke="#ff8f4f" stroke-width="12" stroke-linecap="butt" stroke-dasharray="5 13" d="M84 40C66 40 54 28 34 34S14 46 6 40"/></g>
  ${leg(100, 30, -1, -8)}${leg(100, 50, 1, -8)}${leg(140, 50, 1, 8)}${leg(140, 30, -1, 8)}
  <ellipse cx="120" cy="40" rx="36" ry="15" fill="${SKIN}" stroke="${LINE}" stroke-width="4"/>
  <path fill="${SKIN}" stroke="${LINE}" stroke-width="4" stroke-linejoin="round" d="M148 28C160 18 176 22 192 34Q198 40 192 46C176 58 160 62 148 52Q142 40 148 28Z"/>
  <g fill="#ff8f4f"><ellipse cx="100" cy="40" rx="6" ry="4"/><ellipse cx="118" cy="35" rx="6" ry="4"/><ellipse cx="134" cy="43" rx="6" ry="4"/></g>
  <circle cx="166" cy="25" r="6" fill="#ffd25e" stroke="${LINE}" stroke-width="3"/><circle cx="166" cy="55" r="6" fill="#ffd25e" stroke="${LINE}" stroke-width="3"/>
  <path stroke="#1e1c1e" stroke-width="3" stroke-linecap="round" d="M163 25h6M163 55h6"/></svg>`;
