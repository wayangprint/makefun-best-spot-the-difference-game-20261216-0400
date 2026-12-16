// The Glass Reef — Spot the Shifted Tide.
// A spot-the-difference hunt through six glass reef chambers. Three modes
// (Campaign with unlocks and stars, 90-second Blitz chains, Endless Drift),
// pearls to earn, four relics to buy and spend, and a leviathan boss whose
// eye is one of the differences. Click either panel; the keyboard hunts too.

import { SCENES } from './scenes.js';
import { panelSVG } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const RELICS = [
  { id: 'lens', name: 'Pearl Lens', cost: 30, blurb: 'Hint: a golden ring pulses around one unfound difference.' },
  { id: 'shell', name: 'Chrono Shell', cost: 25, blurb: '+15 seconds on the clock, whenever the tide runs thin.' },
  { id: 'compass', name: 'Tide Compass', cost: 20, blurb: 'Names the direction of the nearest unfound difference.' },
  { id: 'shield', name: 'Bubble Shield', cost: 35, blurb: 'Absorbs one wrong click: no time or score penalty.' },
];

// Progress survives reloads; a fresh diver starts with a small purse.
const save = JSON.parse(localStorage.getItem('glass-reef') || 'null') ||
  { pearls: 60, unlocked: 1, stars: {}, relics: { lens: 2, shell: 1, compass: 1, shield: 0 }, best: 0 };
const persist = () => localStorage.setItem('glass-reef', JSON.stringify(save));

const G = {
  screen: 'menu', mode: 'campaign', scene: null, sceneIndex: 0,
  found: new Set(), score: 0, combo: 0, timeLeft: 0, timeTotal: 1,
  hints: 3, shieldUp: false, paused: false, round: 1, toast: '',
  hintAt: null, cross: { x: 240, y: 180, on: false }, timer: null, lastTick: 0,
};

const remaining = () => G.scene.diffs.length - G.found.size;
const starsFor = (frac) => (frac > 0.45 ? 3 : frac > 0.2 ? 2 : 1);

// ---------- menu ----------
function showMenu() {
  stopTimer();
  G.screen = 'menu';
  const chambers = SCENES.map((s, i) => {
    const locked = i >= save.unlocked;
    const stars = save.stars[s.id] || 0;
    return `<button class="chamber ${s.boss ? 'boss' : ''}" data-chamber="${i}" ${locked ? 'disabled' : ''}>
      <b>${locked ? '🔒 ' : ''}${s.name}</b>
      <span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span><br>
      <span class="meta">${s.diffs.length} differences · ${s.time}s${s.boss ? ' · BOSS' : ''}</span></button>`;
  }).join('');
  const shop = RELICS.map((r) => `<div class="relic"><b>${r.name} ×${save.relics[r.id]}</b>
    <p>${r.blurb}</p><button data-buy="${r.id}" ${save.pearls < r.cost ? 'disabled' : ''}>Buy · ${r.cost} pearls</button></div>`).join('');
  app.innerHTML = `
    <div class="wallet">● ${save.pearls} pearls${save.best ? ` · best ${save.best}` : ''}</div>
    <h1>The Glass <span class="accent">Reef</span></h1>
    <p class="tagline">Spot the shifted tide: two glass chambers, near-identical — find every difference before the water clock runs out.</p>
    <div class="modes">
      <button class="mode" data-mode="campaign"><span class="key">1</span><b>Campaign</b>
        <span>Six chambers in order, stars to earn, the Leviathan waiting at the end.</span></button>
      <button class="mode" data-mode="blitz"><span class="key">2</span><b>Blitz · 90s</b>
        <span>One clock, chamber after chamber. Combos multiply; wrong clicks sting.</span></button>
      <button class="mode" data-mode="endless"><span class="key">3</span><b>Endless Drift</b>
        <span>Rounds without end. Each drift is faster and hides more than the last.</span></button>
    </div>
    <div class="section-title">Chambers</div><div class="map">${chambers}</div>
    <div class="section-title">Relic shelf</div><div class="shop">${shop}</div>
    <p class="keys">Click either picture to mark a difference · H hint · P pause · M mute · arrows + Enter hunt by keyboard</p>`;
  app.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => startMode(b.dataset.mode));
  app.querySelectorAll('[data-chamber]').forEach((b) => b.onclick = () => startMode('campaign', Number(b.dataset.chamber)));
  app.querySelectorAll('[data-buy]').forEach((b) => b.onclick = () => buyRelic(b.dataset.buy));
}

function buyRelic(id) {
  const relic = RELICS.find((r) => r.id === id);
  if (save.pearls < relic.cost) return;
  save.pearls -= relic.cost; save.relics[id]++; persist(); sfx.buy();
  if (G.screen === 'menu') showMenu(); else drawPlay();
}

// ---------- run setup ----------
function startMode(mode, chamber = 0) {
  G.mode = mode; G.score = 0; G.combo = 0; G.round = 1; G.hints = 3;
  G.shieldUp = save.relics.shield > 0;
  if (mode === 'blitz') { G.timeLeft = G.timeTotal = 90; loadScene(pickScene()); }
  else if (mode === 'endless') loadScene(SCENES[0], endlessTime());
  else loadScene(SCENES[chamber]);
  sfx.click();
}
const pickScene = () => SCENES[Math.floor(Math.random() * (SCENES.length - 1))];
const endlessTime = () => Math.max(45, 110 - G.round * 6);

function loadScene(scene, timeOverride) {
  G.scene = scene; G.sceneIndex = SCENES.indexOf(scene);
  G.found = new Set(); G.paused = false; G.hintAt = null;
  G.toast = `${scene.name} — find ${scene.diffs.length} differences.`;
  if (G.mode !== 'blitz') G.timeLeft = G.timeTotal = timeOverride || scene.time;
  G.screen = 'play';
  drawPlay(); startTimer();
}

// ---------- play screen ----------
function markers(missed = false) {
  const found = [...G.found].map((i) => {
    const d = G.scene.diffs[i];
    return `<div class="marker" style="left:${d.x / 4.8}%;top:${d.y / 3.6}%"></div>`;
  }).join('');
  const lost = missed ? G.scene.diffs.map((d, i) => G.found.has(i) ? '' :
    `<div class="marker missed" style="left:${d.x / 4.8}%;top:${d.y / 3.6}%"></div>`).join('') : '';
  const hint = G.hintAt ? `<div class="marker hintring" style="left:${G.hintAt.x / 4.8}%;top:${G.hintAt.y / 3.6}%"></div>` : '';
  return found + lost + hint;
}

function drawPlay(missed = false) {
  const s = G.scene, left = remaining();
  const frac = Math.max(0, G.timeLeft / G.timeTotal);
  const modeName = { campaign: 'Campaign', blitz: `Blitz · round ${G.round}`, endless: `Endless Drift · round ${G.round}` }[G.mode];
  app.innerHTML = `
    <div class="hud">
      <div><div class="title">${s.name}</div><div class="sub">${modeName} · ${s.sub}</div></div>
      <div class="stat"><b>${Math.ceil(G.timeLeft)}s</b><span>TIME</span></div>
      <div class="stat"><b>${G.score}</b><span>SCORE</span></div>
      <div class="stat"><b>${G.combo > 1 ? '×' + G.combo : '—'}</b><span>COMBO</span></div>
      <div class="stat"><b>● ${save.pearls}</b><span>PEARLS</span></div>
      <div class="remaining">${left} REMAINING</div>
    </div>
    <div class="timerbar"><div class="timerfill ${G.timeLeft <= 10 ? 'low' : ''}" style="width:${frac * 100}%"></div></div>
    ${G.paused ? '<div class="paused-note">Paused — the tide holds its breath. Press P to dive back in.</div>' : `
    <div class="panels">
      <div class="panel" data-panel="calm"><span class="tag">CALM TIDE</span>${panelSVG(s, false, 'calm')}${markers(missed)}<div class="crosshair"></div></div>
      <div class="panel" data-panel="shifted"><span class="tag">SHIFTED TIDE</span>${panelSVG(s, true, 'shift')}${markers(missed)}<div class="crosshair"></div></div>
    </div>`}
    <div class="toolbar">
      <div class="pips">${s.diffs.map((_, i) => `<span class="pip ${G.found.has(i) ? 'on' : ''}"></span>`).join('')}</div>
      <button id="hint" ${G.hints <= 0 && save.relics.lens <= 0 ? 'disabled' : ''}>Pearl Lens hint (${G.hints + save.relics.lens})</button>
      <button id="shell" ${save.relics.shell <= 0 ? 'disabled' : ''}>Chrono Shell +15s (${save.relics.shell})</button>
      <button id="compass" ${save.relics.compass <= 0 ? 'disabled' : ''}>Tide Compass (${save.relics.compass})</button>
      <button id="pause" class="ghost">${G.paused ? 'Resume' : 'Pause'} (P)</button>
      <button id="restart" class="ghost">Restart</button>
      <button id="quit" class="ghost">Menu (Esc)</button>
      <button id="mute" class="ghost">${isMuted() ? 'Unmute' : 'Mute'} (M)</button>
    </div>
    <div class="toast">${G.toast}</div>
    <p class="keys">Wrong click: −5s and −50 score${G.shieldUp ? ' · Bubble Shield armed' : ''} · H hint · arrows + Enter to hunt by keyboard</p>`;
  app.querySelectorAll('.panel').forEach((el) => el.onclick = (ev) => panelClick(el, ev));
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
  on('hint', useHint); on('shell', useShell); on('compass', useCompass);
  on('pause', togglePause); on('restart', () => loadScene(G.scene));
  on('quit', showMenu); on('mute', () => { setMuted(!isMuted()); drawPlay(); });
  placeCrosshair();
}

function placeCrosshair() {
  app.querySelectorAll('.crosshair').forEach((el) => {
    el.style.display = G.cross.on && !G.paused ? 'block' : 'none';
    el.style.left = `${G.cross.x / 4.8}%`; el.style.top = `${G.cross.y / 3.6}%`;
  });
}

// ---------- the hunt ----------
function panelClick(el, ev) {
  if (G.paused || G.screen !== 'play') return;
  const rect = el.getBoundingClientRect();
  const x = (ev.clientX - rect.left) / rect.width * 480;
  const y = (ev.clientY - rect.top) / rect.height * 360;
  guess(x, y, el);
}

function guess(x, y, el) {
  const hit = G.scene.diffs.findIndex((d, i) =>
    !G.found.has(i) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit >= 0) {
    G.found.add(hit); G.combo++; G.hintAt = null;
    const gained = 100 + (G.combo - 1) * 25 + Math.round(G.timeLeft);
    G.score += gained;
    G.toast = `Found: ${G.scene.diffs[hit].label}. +${gained}${G.combo > 1 ? ` · combo ×${G.combo}` : ''}`;
    sfx.found(G.combo);
    drawPlay(); sparkle(x, y);
    if (remaining() === 0) chamberCleared();
  } else if (G.shieldUp && save.relics.shield > 0) {
    save.relics.shield--; G.shieldUp = false; persist();
    G.toast = 'Bubble Shield popped — that wrong click cost nothing.';
    sfx.hint(); drawPlay();
  } else {
    G.combo = 0; G.score = Math.max(0, G.score - 50); G.timeLeft -= 5;
    G.toast = 'Nothing shifted there. −5s, −50 score.';
    sfx.wrong(); drawPlay(); wrongMark(x, y);
    if (G.timeLeft <= 0) timeUp();
  }
}

function sparkle(x, y) {
  app.querySelectorAll('.panel').forEach((panel) => {
    for (let i = 0; i < 10; i++) {
      const dot = document.createElement('div');
      dot.className = 'spark';
      dot.style.left = `${x / 4.8}%`; dot.style.top = `${y / 3.6}%`;
      const a = i / 10 * Math.PI * 2;
      dot.style.setProperty('--dx', `${Math.cos(a) * 52}px`);
      dot.style.setProperty('--dy', `${Math.sin(a) * 52}px`);
      panel.appendChild(dot); setTimeout(() => dot.remove(), 700);
    }
  });
}
function wrongMark(x, y) {
  app.querySelectorAll('.panel').forEach((panel) => {
    panel.classList.add('shake');
    const mark = document.createElement('div');
    mark.className = 'wrongx'; mark.textContent = '✕';
    mark.style.left = `${x / 4.8}%`; mark.style.top = `${y / 3.6}%`;
    panel.appendChild(mark);
    setTimeout(() => { mark.remove(); panel.classList.remove('shake'); }, 650);
  });
}

// ---------- relics in play ----------
function useHint() {
  if (G.paused) return;
  if (G.hints > 0) G.hints--;
  else if (save.relics.lens > 0) { save.relics.lens--; persist(); }
  else return;
  const left = G.scene.diffs.filter((_, i) => !G.found.has(i));
  G.hintAt = left[Math.floor(Math.random() * left.length)];
  G.toast = 'The Pearl Lens glows around one shifted thing…';
  sfx.hint(); drawPlay();
  setTimeout(() => { if (G.hintAt) { G.hintAt = null; if (G.screen === 'play') drawPlay(); } }, 2600);
}
function useShell() {
  if (save.relics.shell <= 0 || G.paused) return;
  save.relics.shell--; persist();
  G.timeLeft += 15; G.timeTotal += 15;
  G.toast = 'Chrono Shell cracks open: +15 seconds.';
  sfx.buy(); drawPlay();
}
function useCompass() {
  if (save.relics.compass <= 0 || G.paused) return;
  save.relics.compass--; persist();
  const left = G.scene.diffs.filter((_, i) => !G.found.has(i));
  const near = left.reduce((a, b) =>
    Math.hypot(a.x - 240, a.y - 180) < Math.hypot(b.x - 240, b.y - 180) ? a : b);
  const ns = near.y < 130 ? 'north' : near.y > 240 ? 'south' : '';
  const ew = near.x < 170 ? 'west' : near.x > 310 ? 'east' : '';
  G.toast = `Tide Compass spins ${[ns, ew].filter(Boolean).join('-') || 'to the very centre'} — search there.`;
  sfx.hint(); drawPlay();
}
function togglePause() { if (G.screen === 'play') { G.paused = !G.paused; drawPlay(); } }

// ---------- clock & endings ----------
function startTimer() {
  stopTimer(); G.lastTick = performance.now();
  G.timer = setInterval(() => {
    if (G.screen !== 'play' || G.paused) { G.lastTick = performance.now(); return; }
    const now = performance.now();
    G.timeLeft -= (now - G.lastTick) / 1000; G.lastTick = now;
    if (G.timeLeft <= 10.05 && Math.ceil(G.timeLeft) !== Math.ceil(G.timeLeft + 0.12)) sfx.tick();
    if (G.timeLeft <= 0) { G.timeLeft = 0; timeUp(); return; }
    drawPlay();
  }, 120);
}
function stopTimer() { if (G.timer) clearInterval(G.timer); G.timer = null; }

function chamberCleared() {
  const frac = G.timeLeft / G.timeTotal;
  const stars = starsFor(frac);
  const pearls = 20 + stars * 10 + (G.scene.boss ? 40 : 0);
  save.pearls += pearls;
  if (G.mode === 'campaign') {
    save.stars[G.scene.id] = Math.max(save.stars[G.scene.id] || 0, stars);
    save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, G.sceneIndex + 2));
  }
  save.best = Math.max(save.best, G.score); persist(); sfx.win();
  if (G.mode === 'blitz') {
    G.round++; G.toast = `Chamber cleared! +${pearls} pearls — the next tide is already shifting…`;
    drawPlay(); setTimeout(() => { if (G.screen === 'play') loadScene(pickScene()); }, 1400);
    return;
  }
  if (G.mode === 'endless') {
    G.round++;
    const next = SCENES[(G.sceneIndex + 1) % SCENES.length];
    G.toast = `Drift round cleared! +${pearls} pearls. Round ${G.round} runs faster…`;
    drawPlay(); setTimeout(() => { if (G.screen === 'play') loadScene(next, endlessTime()); }, 1400);
    return;
  }
  stopTimer(); G.screen = 'end';
  const isLast = G.sceneIndex === SCENES.length - 1;
  app.innerHTML = `<div class="endcard">
    <div class="bigstars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <h2>${G.scene.boss ? 'The Leviathan blinks first!' : 'Chamber cleared!'}</h2>
    <p>${G.scene.name} — every shifted thing found with ${Math.ceil(G.timeLeft)}s to spare.</p>
    <p>Score <b>${G.score}</b> · earned <b>● ${pearls} pearls</b>${G.scene.boss ? ' · boss bounty included' : ''}</p>
    <div class="row">
      ${isLast ? '' : '<button class="primary" id="next">Next chamber →</button>'}
      <button id="again">Replay chamber</button><button id="menu" class="ghost">Menu</button>
    </div></div>`;
  const next = document.getElementById('next');
  if (next) next.onclick = () => loadScene(SCENES[G.sceneIndex + 1]);
  document.getElementById('again').onclick = () => loadScene(G.scene);
  document.getElementById('menu').onclick = showMenu;
}

function timeUp() {
  stopTimer(); G.screen = 'end'; sfx.lose();
  const left = remaining();
  save.best = Math.max(save.best, G.score); persist();
  // Show the ones that got away, ringed in red, before the verdict card.
  G.screen = 'play'; drawPlay(true); G.screen = 'end';
  G.toast = `The tide clock ran out — ${left} difference${left === 1 ? '' : 's'} slipped away (ringed in red).`;
  const toast = app.querySelector('.toast'); if (toast) toast.textContent = G.toast;
  const bar = document.createElement('div');
  bar.className = 'toolbar';
  bar.innerHTML = `<button class="primary" id="retry">Dive again</button>
    <button id="menu2" class="ghost">Menu</button>
    <span class="sub">Final score ${G.score} · found ${G.found.size} of ${G.scene.diffs.length}</span>`;
  app.appendChild(bar);
  document.getElementById('retry').onclick = () => startMode(G.mode, G.sceneIndex);
  document.getElementById('menu2').onclick = showMenu;
}

// ---------- keyboard ----------
document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (G.screen === 'menu') {
    if (key === '1') startMode('campaign');
    if (key === '2') startMode('blitz');
    if (key === '3') startMode('endless');
    return;
  }
  if (G.screen !== 'play') return;
  if (key === 'escape') showMenu();
  else if (key === 'p') togglePause();
  else if (key === 'm') { setMuted(!isMuted()); drawPlay(); }
  else if (key === 'h') useHint();
  else if (key.startsWith('arrow')) {
    ev.preventDefault(); G.cross.on = true;
    const step = ev.shiftKey ? 4 : 16;
    if (key === 'arrowleft') G.cross.x = Math.max(8, G.cross.x - step);
    if (key === 'arrowright') G.cross.x = Math.min(472, G.cross.x + step);
    if (key === 'arrowup') G.cross.y = Math.max(8, G.cross.y - step);
    if (key === 'arrowdown') G.cross.y = Math.min(352, G.cross.y + step);
    placeCrosshair();
  } else if (key === 'enter' && G.cross.on) guess(G.cross.x, G.cross.y, null);
});

// ---------- screenshot presets (real renders of this same code) ----------
// ?shot=play|menu|boss|win stages a mid-hunt frame for the entry screenshots.
function stageShot(kind) {
  if (kind === 'menu') { save.unlocked = 6; save.stars = { nursery: 3, kelp: 3, grotto: 2, observatory: 2, ballroom: 1 }; showMenu(); return; }
  if (kind === 'win') {
    G.mode = 'campaign'; G.scene = SCENES[2]; G.sceneIndex = 2;
    G.found = new Set(G.scene.diffs.keys()); G.score = 1840; G.timeLeft = 47; G.timeTotal = 110;
    chamberCleared(); return;
  }
  const scene = kind === 'boss' ? SCENES[5] : SCENES[0];
  G.mode = 'campaign'; G.scene = scene; G.sceneIndex = SCENES.indexOf(scene);
  G.found = new Set([0, 1]); G.combo = 2; G.score = 640;
  G.timeLeft = kind === 'boss' ? 58 : 83; G.timeTotal = scene.time;
  G.toast = `Found: ${scene.diffs[1].label}. +245 · combo ×2`;
  G.screen = 'play'; drawPlay(); // no timer: the frame holds still
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else showMenu();
