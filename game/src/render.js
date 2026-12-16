// Drawing the reef: every prop is a small hand-written SVG sketch, painted
// twice per chamber (calm panel + shifted panel) from the same scene data.
// No images, no fonts, no network — just paths, gradients and glow.

import { filler, propFor } from './scenes.js';

const esc = (s) => String(s);

function fish(p) {
  return `<path d="M-26 0 Q-6 -16 18 -8 Q30 0 18 8 Q-6 16 -26 0 Z" fill="${p.c}"/>
    <path d="M-24 0 L-38 -13 L-36 0 L-38 13 Z" fill="${p.c}" opacity=".75"/>
    ${p.stripe ? `<path d="M-2 -11 Q4 0 -2 11 L6 9 Q11 0 6 -9 Z" fill="#ffffff" opacity=".85"/>` : ''}
    <path d="M-8 -8 Q2 -18 10 -9 Q0 -4 -8 -8Z" fill="#ffffff" opacity=".35"/>
    <circle cx="13" cy="-2" r="3.2" fill="#10222e"/><circle cx="14" cy="-3" r="1.1" fill="#fff"/>`;
}
function turtle(p) {
  const spots = Array.from({ length: p.spots }, (_, i) =>
    `<circle cx="${-18 + i * 10}" cy="${i % 2 ? 3 : -5}" r="4.5" fill="#1f6f4a" opacity=".8"/>`).join('');
  return `<ellipse cx="-30" cy="10" rx="13" ry="6" fill="#57b87e" transform="rotate(28 -30 10)"/>
    <ellipse cx="26" cy="12" rx="13" ry="6" fill="#57b87e" transform="rotate(-24 26 12)"/>
    <ellipse cx="0" cy="0" rx="34" ry="21" fill="${p.c}"/>${spots}
    <ellipse cx="0" cy="0" rx="34" ry="21" fill="none" stroke="#1f6f4a" stroke-width="3"/>
    <circle cx="40" cy="-4" r="9" fill="#7cc79a"/><circle cx="43" cy="-6" r="2" fill="#10222e"/>`;
}
function jelly(p) {
  const spots = Array.from({ length: p.spots }, (_, i) =>
    `<circle cx="${-14 + (i % 3) * 13}" cy="${-12 + Math.floor(i / 3) * 10}" r="3" fill="#ffffff" opacity=".65"/>`).join('');
  const tent = [-18, -9, 0, 9, 18].map((x) =>
    `<path d="M${x} 8 Q${x + 6} 26 ${x - 3} 44" stroke="${p.c}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');
  return `${tent}<path d="M-26 10 A26 24 0 0 1 26 10 Q13 2 0 10 Q-13 2 -26 10Z" fill="${p.c}" opacity=".92"/>${spots}
    <circle cx="-8" cy="-2" r="2.4" fill="#243b4a"/><circle cx="8" cy="-2" r="2.4" fill="#243b4a"/>`;
}
function coral(p) {
  return `<g stroke="${p.c}" stroke-width="7" stroke-linecap="round" fill="none">
    <path d="M0 26 L0 -18"/><path d="M0 -2 L-20 -26"/><path d="M0 6 L20 -20"/>
    <path d="M-20 -26 L-30 -40"/><path d="M20 -20 L30 -34"/><path d="M0 -18 L8 -38"/></g>
    ${[[-30, -42], [30, -36], [8, -40], [-20, -28], [20, -22]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="5.5" fill="${p.c}"/>`).join('')}`;
}
function kelp(p) {
  return `<path d="M0 34 Q-12 0 0 -34 Q12 -62 2 -88" stroke="${p.c}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${[-70, -48, -26, -6].map((y, i) =>
      `<path d="M0 ${y} Q${i % 2 ? 20 : -20} ${y - 8} ${i % 2 ? 26 : -26} ${y - 20}" stroke="${p.c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}`;
}
function anemone(p) {
  if (p.closed) return `<ellipse cx="0" cy="6" rx="17" ry="13" fill="${p.c}"/>
    <path d="M-12 0 Q0 -8 12 0" stroke="#ffffff" stroke-width="3" fill="none" opacity=".5"/>`;
  const arms = Array.from({ length: 9 }, (_, i) => {
    const a = -70 + i * 17, x = Math.sin(a * Math.PI / 180) * 20, y = -Math.cos(a * Math.PI / 180) * 22;
    return `<path d="M0 8 Q${x / 2} ${y / 2} ${x} ${y}" stroke="${p.c}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <circle cx="${x}" cy="${y}" r="3.6" fill="#ffd6ec"/>`;
  }).join('');
  return `<ellipse cx="0" cy="12" rx="16" ry="8" fill="${p.c}" opacity=".8"/>${arms}`;
}
function oyster(p) {
  return `<path d="M-28 12 A30 24 0 0 1 28 12 Q0 22 -28 12Z" fill="${p.c}"/>
    <path d="M-28 10 A30 26 0 0 1 28 10 L22 -14 A26 20 0 0 0 -22 -14 Z" fill="${p.c}" opacity=".72"/>
    <path d="M-18 2 Q0 -8 18 2" stroke="#ffffff" stroke-width="2.6" fill="none" opacity=".45"/>
    ${p.pearl ? `<circle cx="0" cy="2" r="8" fill="#fff6fb"/><circle cx="-2.5" cy="-1" r="2.6" fill="#ffffff"/>` : ''}`;
}
function crab(p) {
  return `<ellipse cx="0" cy="4" rx="24" ry="14" fill="${p.c}"/>
    ${[-1, 1].map((s) => `<path d="M${s * 18} 10 L${s * 34} 20 M${s * 20} 4 L${s * 38} 8" stroke="${p.c}" stroke-width="4.6" stroke-linecap="round"/>`).join('')}
    <path d="M-18 -2 L-34 -16" stroke="${p.c}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-38" cy="-20" r="9" fill="${p.c}"/><path d="M-44 -26 L-36 -18" stroke="#7a2d16" stroke-width="3"/>
    ${p.claw ? `<path d="M18 -2 L32 -20" stroke="${p.c}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="36" cy="-26" r="10" fill="${p.c}"/><path d="M30 -34 L38 -24" stroke="#7a2d16" stroke-width="3"/>` : ''}
    <path d="M-7 -8 L-9 -18 M7 -8 L9 -18" stroke="${p.c}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="-9" cy="-20" r="3.4" fill="#10222e"/><circle cx="9" cy="-20" r="3.4" fill="#10222e"/>`;
}
function star(p) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${pts}" fill="${p.c}" stroke="#b85c38" stroke-width="2" stroke-linejoin="round"/>
    ${[[-8, -4], [7, -7], [0, 8], [-11, 9], [12, 7]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff3e0" opacity=".85"/>`).join('')}`;
}
function shell(p) {
  return `<path d="M-24 14 A26 24 0 0 1 24 14 Z" fill="${p.c}"/>
    ${[-16, -8, 0, 8, 16].map((x) =>
      `<path d="M${x} 14 L${x * 0.55} -16" stroke="#c99b6d" stroke-width="2.6"/>`).join('')}
    <path d="M-24 14 Q0 22 24 14" stroke="#c99b6d" stroke-width="3.4" fill="none"/>`;
}
function bubble(p) {
  const spots = [[0, 0, 11], [-15, 12, 7], [14, 14, 8], [-6, -16, 6], [16, -10, 5], [-20, -6, 5], [4, 24, 6]];
  return spots.slice(0, p.n).map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.c}" opacity=".28" stroke="${p.c}" stroke-width="1.8"/>
     <circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 3.4}" fill="#ffffff" opacity=".8"/>`).join('');
}
function seahorse(p) {
  return `<path d="M6 -34 Q26 -26 20 -8 Q30 6 16 18 Q4 30 -8 22 Q-18 14 -8 8 Q2 4 4 12"
      stroke="${p.c}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="10" cy="-32" r="10" fill="${p.c}"/><path d="M18 -30 L34 -26 L18 -20Z" fill="${p.c}"/>
    <circle cx="12" cy="-34" r="2.4" fill="#10222e"/>
    <path d="M-2 -16 L-20 -26 L-12 -6Z" fill="${p.c}" opacity=".65"/>
    ${[-14, -2, 10].map((y) => `<path d="M2 ${y} Q12 ${y + 3} 18 ${y}" stroke="#b8860b" stroke-width="2.4" fill="none" opacity=".6"/>`).join('')}`;
}
function chest(p) {
  return `${p.open ? `<path d="M-34 -8 L-40 -34 Q0 -48 40 -34 L34 -8Z" fill="#a06a38"/>
      <circle cx="-12" cy="-14" r="7" fill="#ffd94d"/><circle cx="4" cy="-18" r="8" fill="#ffe873"/>
      <circle cx="18" cy="-12" r="6" fill="#ffd94d"/>`
    : `<path d="M-34 -6 A34 22 0 0 1 34 -6Z" fill="#a06a38"/>`}
    <rect x="-34" y="-6" width="68" height="30" rx="4" fill="${p.c}"/>
    <path d="M-34 6 H34 M-20 -6 V24 M20 -6 V24" stroke="#5d3a1a" stroke-width="4"/>
    <rect x="-7" y="-12" width="14" height="17" rx="3" fill="${p.clasp}"/>
    <circle cx="0" cy="-3" r="3" fill="#5d3a1a"/>`;
}
function anchor(p) {
  return `${p.rope ? `<path d="M0 -44 Q14 -30 4 -18" stroke="#c9a86a" stroke-width="3.4" fill="none" stroke-dasharray="5 4"/>` : ''}
    <circle cx="0" cy="-34" r="8" fill="none" stroke="${p.c}" stroke-width="5"/>
    <path d="M0 -26 V30 M-20 -14 H20" stroke="${p.c}" stroke-width="6" stroke-linecap="round"/>
    <path d="M-30 8 Q-28 34 0 34 Q28 34 30 8" stroke="${p.c}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M-30 8 L-38 -4 L-20 0Z M30 8 L38 -4 L20 0Z" fill="${p.c}"/>`;
}
function porthole(p) {
  return `<circle r="34" fill="#0e3a52" stroke="${p.c}" stroke-width="9"/>
    <circle r="25" fill="${p.lamp ? '#ffe9a8' : '#274b5e'}"/>
    ${p.lamp ? `<circle r="13" fill="#fff6cf"/><path d="M0 -25 V25 M-25 0 H25" stroke="${p.c}" stroke-width="3" opacity=".7"/>`
      : `<path d="M-18 14 Q0 2 18 14" stroke="#7fb3c8" stroke-width="3" fill="none" opacity=".6"/>`}
    ${[0, 60, 120, 180, 240, 300].map((a) => {
      const x = Math.cos(a * Math.PI / 180) * 34, y = Math.sin(a * Math.PI / 180) * 34;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#6e5326"/>`;
    }).join('')}`;
}
function gear(p) {
  const teeth = Array.from({ length: p.teeth }, (_, i) => {
    const a = i * 360 / p.teeth;
    return `<rect x="-5" y="-34" width="10" height="15" rx="3" fill="${p.c}" transform="rotate(${a})"/>`;
  }).join('');
  return `${teeth}<circle r="24" fill="${p.c}"/><circle r="10" fill="#0a2c42"/>
    <circle r="24" fill="none" stroke="#6e5326" stroke-width="3"/>`;
}
function bottle(p) {
  return `<path d="M-7 -36 H7 V-20 Q18 -12 18 6 V26 Q18 34 8 34 H-8 Q-18 34 -18 26 V6 Q-18 -12 -7 -20Z"
      fill="${p.c}" opacity=".88"/><rect x="-8" y="-42" width="16" height="8" rx="2" fill="#c9a86a"/>
    ${p.note ? `<rect x="-10" y="-2" width="20" height="26" rx="3" fill="#f6ead2" transform="rotate(-7)"/>
      <path d="M-6 5 H7 M-6 12 H5" stroke="#8a6d3b" stroke-width="2"/>`
      : `<path d="M-11 -8 Q-14 12 -10 28" stroke="#ffffff" stroke-width="3.4" fill="none" opacity=".55"/>`}`;
}
function key(p) {
  return `<circle cx="-20" cy="0" r="13" fill="none" stroke="${p.c}" stroke-width="7"/>
    <path d="M-8 0 H34 M24 0 V14 M34 0 V18" stroke="${p.c}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="-20" cy="0" r="4" fill="#fff3c4"/>`;
}
function angler(p) {
  const lure = p.lure === 'bright'
    ? `<circle cx="34" cy="-34" r="11" fill="#fff6a8"/><circle cx="34" cy="-34" r="20" fill="#ffe873" opacity=".35"/>`
    : p.lure ? `<circle cx="34" cy="-34" r="7" fill="#ffe873"/><circle cx="34" cy="-34" r="13" fill="#ffe873" opacity=".3"/>`
    : `<circle cx="34" cy="-34" r="6" fill="#3d5a73"/>`;
  return `<path d="M-34 4 Q-10 -26 24 -16 Q42 -4 30 14 Q4 30 -34 4Z" fill="${p.c}"/>
    <path d="M-32 2 L-50 -14 L-46 4 L-50 20Z" fill="${p.c}" opacity=".8"/>
    <path d="M6 -18 Q22 -38 34 -34" stroke="${p.c}" stroke-width="3.6" fill="none"/>${lure}
    <path d="M14 8 L20 0 L25 9 L30 1" stroke="#e8f6ff" stroke-width="2.6" fill="none"/>
    <circle cx="18" cy="-6" r="3.4" fill="#bdeffc"/>`;
}
function leviathan(p) {
  return `<path d="M-150 26 Q-90 -34 0 -30 Q110 -34 158 10 Q110 34 0 30 Q-100 36 -150 26Z" fill="${p.c}"/>
    <path d="M-148 22 L-186 -16 L-176 24 L-188 58Z" fill="${p.c}" opacity=".85"/>
    <path d="M-40 -28 Q0 -58 44 -30 Q0 -40 -40 -28Z" fill="${p.c}" opacity=".9"/>
    ${[-90, -50, -10, 30, 70].map((x) =>
      `<path d="M${x} 24 Q${x + 18} 6 ${x + 36} 22" stroke="#7fe7dc" stroke-width="2.4" fill="none" opacity=".35"/>`).join('')}
    ${p.eye ? `<circle cx="112" cy="-4" r="10" fill="#ffe873"/><circle cx="112" cy="-4" r="4.4" fill="#10222e"/>
        <circle cx="112" cy="-4" r="17" fill="#ffe873" opacity=".22"/>`
      : `<path d="M100 -4 Q112 3 124 -4" stroke="#7fe7dc" stroke-width="3.4" fill="none" opacity=".7"/>`}
    <path d="M128 16 Q146 20 156 10" stroke="#7fe7dc" stroke-width="3" fill="none" opacity=".55"/>`;
}
function rock(p) {
  return `<path d="M-34 22 L-22 -8 L-4 -22 L18 -14 L34 10 L28 22Z" fill="${p.c}"/>
    <path d="M-22 -8 L-4 -22 L2 4 L-14 18Z" fill="#ffffff" opacity=".14"/>`;
}

const DRAW = { fish, turtle, jelly, coral, kelp, anemone, oyster, crab, star, shell,
  bubble, seahorse, chest, anchor, porthole, gear, bottle, key, angler, leviathan, rock };

function drawProp(p) {
  if (p.hide) return '';
  const flip = (p.flip || 1) < 0 ? -1 : 1;
  return `<g transform="translate(${p.x + (p.dx || 0)} ${p.y + (p.dy || 0)}) rotate(${p.rot || 0}) scale(${flip * p.s} ${p.s})" opacity="${p.faint ? 0.55 : 1}">${DRAW[p.k](p)}</g>`;
}

// One panel of the pair. `shifted` applies the chamber's differences.
export function panelSVG(scene, shifted, uid) {
  const pal = scene.palette;
  const back = filler(scene.seed, 16, pal).map(drawProp).join('');
  const cast = scene.props.map((_, i) => drawProp(propFor(scene, i, shifted))).join('');
  const rays = [70, 180, 300, 410].map((x, i) =>
    `<polygon points="${x},0 ${x + 44},0 ${x + 96},360 ${x + 6},360" fill="#ffffff" opacity="${0.05 + (i % 2) * 0.03}"/>`).join('');
  const motes = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 67 + scene.seed * 13) % 472 + 4, y = (i * 43 + scene.seed * 7) % 330 + 8;
    return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.7}" fill="#ffffff" opacity=".35"/>`;
  }).join('');
  return `<svg viewBox="0 0 480 360" role="img" aria-label="${esc(scene.name)} ${shifted ? 'shifted' : 'calm'} panel">
    <defs><linearGradient id="sea-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${pal.top}"/><stop offset="1" stop-color="${pal.bottom}"/>
    </linearGradient></defs>
    <rect width="480" height="360" fill="url(#sea-${uid})"/>${rays}
    <path d="M0 318 Q120 298 240 314 Q360 330 480 310 V360 H0Z" fill="${pal.sand}" opacity=".92"/>
    <path d="M0 318 Q120 298 240 314 Q360 330 480 310" stroke="${pal.glow}" stroke-width="2.4" fill="none" opacity=".5"/>
    ${back}${cast}${motes}
    <rect width="480" height="360" fill="none" stroke="#ffffff" stroke-opacity=".16" stroke-width="10"/>
    <polygon points="0,0 150,0 40,360 0,360" fill="#ffffff" opacity=".05"/>
  </svg>`;
}
