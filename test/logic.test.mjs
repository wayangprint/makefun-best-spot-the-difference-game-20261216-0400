// Logic checks for The Glass Reef: every difference is registered, its
// hotspot sits on its prop, hotspots never overlap ambiguously, and the
// shifted panel really differs from the calm one. Run: node test/logic.test.mjs
import { SCENES, propFor } from '../game/src/scenes.js';
import { panelSVG } from '../game/src/render.js';

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

check(SCENES.length === 6, `6 chambers (got ${SCENES.length})`);
check(SCENES.filter((s) => s.boss).length === 1, 'exactly one boss chamber');

for (const scene of SCENES) {
  const calm = panelSVG(scene, false, 't'), shifted = panelSVG(scene, true, 't');
  check(calm !== shifted, `${scene.id}: shifted panel differs from calm panel`);
  check(panelSVG(scene, true, 't') === shifted, `${scene.id}: rendering is deterministic`);
  check(scene.diffs.length >= 5, `${scene.id}: ${scene.diffs.length} differences (>= 5)`);
  const seenProps = new Set();
  for (const [i, d] of scene.diffs.entries()) {
    const prop = scene.props[d.prop];
    check(Boolean(prop), `${scene.id} diff ${i}: prop ${d.prop} exists`);
    check(!seenProps.has(d.prop), `${scene.id} diff ${i}: prop not reused by another diff`);
    seenProps.add(d.prop);
    const dist = Math.hypot(prop.x - d.x, prop.y - d.y);
    check(dist <= (prop.k === 'leviathan' ? 180 : prop.k === 'angler' ? 60 : 6), `${scene.id} diff ${i} "${d.label}": hotspot on prop (${dist.toFixed(1)}px)`);
    check(d.x >= d.r / 2 && d.x <= 480 - d.r / 2 && d.y >= d.r / 2 && d.y <= 360 - d.r / 2,
      `${scene.id} diff ${i}: hotspot inside the picture`);
    const a = JSON.stringify(propFor(scene, d.prop, false));
    const b = JSON.stringify(propFor(scene, d.prop, true));
    check(a !== b, `${scene.id} diff ${i}: change actually changes the prop`);
    // A click on the centre must hit this diff and no other unfound diff.
    const hits = scene.diffs.filter((o) => Math.hypot(o.x - d.x, o.y - d.y) <= o.r);
    check(hits.length === 1 && hits[0] === d, `${scene.id} diff ${i}: centre click is unambiguous`);
  }
  for (let i = 0; i < scene.diffs.length; i++) {
    for (let j = i + 1; j < scene.diffs.length; j++) {
      const a = scene.diffs[i], b = scene.diffs[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      check(dist > (a.r + b.r) * 0.8,
        `${scene.id}: hotspots ${i}/${j} separated (${dist.toFixed(0)}px > ${((a.r + b.r) * 0.8).toFixed(0)})`);
    }
  }
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
