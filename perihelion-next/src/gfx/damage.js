// What a fight leaves on ships: gas and fire from holes in a hull, ships that break into pieces, and the light
// that shots and explosions throw on the hulls round them.
import * as THREE from 'three';

const LAST = 90, COOL = 40; // game seconds wreckage stays, and stays hot
const h01 = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

export function createDamage(scene, fx, shipR) {
  const seen = new Map(); // ship id -> how it was last drawn
  const wrecks = [];
  const lights = [0, 1].map(() => { const l = new THREE.PointLight('#ffffff', 0, 14, 1.6); scene.add(l); return { l, t: 1, life: 1, peak: 0 }; });
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0);
  let nextLight = 0;

  let clock = 0;
  function light(p, color, peak, life) {
    const L = lights[nextLight]; nextLight = (nextLight + 1) % lights.length;
    L.l.position.copy(p); L.l.color.set(color); L.t = 0; L.life = life; L.peak = peak; (L.v = L.v || new THREE.Vector3()).copy(fx.drift);
  }
  /** A point on a ship's hull: k picks one of its holes, else anywhere along it. */
  function onHull(r, out, dir, k = null) {
    const u = k === null ? Math.random() : h01(r.id, k), ang = (k === null ? Math.random() : h01(r.id, k + 7)) * Math.PI * 2;
    b.crossVectors(r.h, Math.abs(r.h.y) > 0.95 ? c.set(1, 0, 0) : UP).normalize(); c.crossVectors(b, r.h);
    dir.copy(b).multiplyScalar(Math.cos(ang)).addScaledVector(c, Math.sin(ang));
    return out.copy(r.p).addScaledVector(r.h, (u - 0.5) * r.len * 0.75).addScaledVector(dir, r.len * 0.05);
  }
  /** Where a wreck is at a moment. In orbit the pieces go on round the world; in open space they carry on the way the ship was going. */
  function where(w, now, bodyPos, out) {
    const B = w.at !== null && w.off ? bodyPos[w.at] : null, age = now - w.t0;
    if (!B) return out.copy(w.p).addScaledVector(w.v, age);
    out.copy(w.off);
    if (w.axis) out.applyAxisAngle(w.axis, w.rate * age);
    return out.add(B);
  }
  return {
    lights, wrecks, light, onHull, where,
    get: (id) => seen.get(id),
    clear() { seen.clear(); wrecks.length = 0; },
    /** Each frame, for each ship drawn as a hull. `loss` is 0 (sound) to 1 (gone). */
    ship(s, type, p, h, scale, color, px, loss, dt, now, body) {
      let r = seen.get(s.id);
      if (!r) { r = { id: s.id, p: p.clone(), h: h.clone(), v: new THREE.Vector3(), acc: 0 }; seen.set(s.id, r); } else if (now > r.t) { r.v.subVectors(p, r.p).divideScalar(now - r.t); // (by the game's clock)
        if (r.v.length() > 60 + Math.hypot(s.vx, s.vy, s.vz) * 10) r.v.set(0, 0, 0); }
      const span = shipR.span(type);
      r.p.copy(p); r.h.copy(h); r.type = type; r.scale = scale; r.color = color; r.len = (span[1] - span[0]) * scale; r.mid = ((span[0] + span[1]) / 2) * scale; r.at = s.at; r.t = now; r.body = body ? c.copy(p).sub(body).clone() : null;
      if (loss < 0.3 || px < 14 || dt <= 0) return;
      r.acc += dt * (10 + loss * 34);
      const holes = loss > 0.75 ? 3 : loss > 0.5 ? 2 : 1;
      fx.drift.copy(r.v);
      while (r.acc >= 1) {
        r.acc -= 1;
        const k = Math.floor(Math.random() * holes);
        onHull(r, a, b.set(0, 0, 0), k);
        fx.vent(a, b, r.len * 0.1, k > 0 || loss > 0.7);
      }
      fx.drift.set(0, 0, 0);
    },
    /** A ship is destroyed: it comes apart where it was last seen. False when it was not on screen. */
    breakUp(e, now) {
      const r = seen.get(e.id);
      if (!r || now - r.t > 3) return false;
      seen.delete(e.id);
      const cut1 = 0.28 + h01(e.id, 1) * 0.14, cut2 = 0.58 + h01(e.id, 2) * 0.16;
      const base = new THREE.Quaternion().setFromUnitVectors(Z, r.h);
      const three = r.len > 0.7;
      const cuts = three ? [[0, cut1], [cut1, cut2], [cut2, 1]] : [[0, 0.5], [0.5, 1]];
      const w = { id: e.id, t0: now, p: r.p.clone().add(c.set(e.vx, e.vy, e.vz).multiplyScalar(now - r.t)), v: new THREE.Vector3(e.vx, e.vy, e.vz), at: r.at, off: r.body, rate: 0, type: r.type, scale: r.scale, color: r.color, len: r.len, bits: [] };
      cuts.forEach(([from, to], i) => {
        const along = (i - (cuts.length - 1) / 2) * 0.05;
        w.bits.push({ from, to, base: base.clone(), mid: (from + to) / 2 - 0.5, axis: new THREE.Vector3(h01(e.id, i + 3) - 0.5, h01(e.id, i + 4) - 0.5, h01(e.id, i + 5) - 0.5).normalize(), spin: 0.05 + h01(e.id, i + 6) * 0.13,
          v: new THREE.Vector3(h01(e.id, i + 8) - 0.5, h01(e.id, i + 9) - 0.5, h01(e.id, i + 10) - 0.5).multiplyScalar(0.05).addScaledVector(r.h, along) });
      });
      wrecks.push(w);
      if (wrecks.length > 7) wrecks.shift();
      return true;
    },
    update(now, dt, bodyPos, velOf, sunlit, ppuAt) {
      const gone = Math.max(0, now - clock); clock = now;
      for (const L of lights) { L.t += dt; const k = Math.max(0, 1 - L.t / L.life); L.l.intensity = L.peak * k * k; if (L.v) L.l.position.addScaledVector(L.v, gone); }
      for (let i = wrecks.length - 1; i >= 0; i--) {
        const w = wrecks[i], age = now - w.t0;
        if (age > LAST || age < -1) { wrecks.splice(i, 1); continue; }
        if (w.at !== null && w.off && bodyPos[w.at] && !w.rate) { const v = velOf(w.at); a.set(w.v.x - v.x, w.v.y - v.y, w.v.z - v.z); w.axis = new THREE.Vector3().crossVectors(w.off, a).normalize(); w.rate = a.length() / Math.max(0.1, w.off.length()); }
        where(w, now, bodyPos, a);
        if (w.len * ppuAt(a) < 3) continue;
        const sun = sunlit(a), heat = Math.max(0, 1 - age / COOL) ** 1.5, out = Math.min(1, (LAST - age) / 12);
        w.bits.forEach((k, j) => {
          q.setFromAxisAngle(k.axis, k.spin * age).multiply(k.base);
          // Turn each piece about its own middle, not the ship's.
          b.set(0, 0, k.mid * w.len).applyQuaternion(k.base).addScaledVector(k.v, age * 1.0).add(a);
          c.set(0, 0, k.mid * w.len * out).applyQuaternion(q);
          shipR.piece(w.type, b.sub(c), q, w.scale * out, w.color, w.id + j * 3, k.from, k.to, heat, sun);
        });
        if (heat > 0.4 && Math.random() < dt * 14 * heat) {
          const k = w.bits[Math.floor(Math.random() * w.bits.length)];
          b.set(0, 0, k.mid * w.len).applyQuaternion(k.base).addScaledVector(k.v, age).add(a);
          fx.vent(b, c.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), w.len * 0.12, true);
        }
      }
    },
  };
}
