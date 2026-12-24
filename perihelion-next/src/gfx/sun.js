import * as THREE from 'three';
import { NOISE, LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';
import { rng } from '../sim.js';

/**
 * The star: a boiling photosphere (granulation cells with dark lanes, slow
 * supergranules, sunspots with penumbrae, bright faculae near the limb, and
 * limb darkening), a corona of faint streamers round it, and prominences
 * arching off the surface. Drawn brighter than white so the bloom makes it
 * blaze. `radius` is the star's radius in world units; the group is scaled
 * per star.
 */
export function createSun(radius, quality) {
  const group = new THREE.Group();
  const uT = { value: 0 };
  const hi = quality === 'high';
  // The star's colours, set for each kind of star by `setLook` (gfx/system.js holds them); uGain also carries a flare.
  const V3 = () => ({ value: new THREE.Vector3() });
  const pal = { uDeep: V3(), uBase: V3(), uHot: V3(), uWhite: V3(), uRimA: V3(), uRimB: V3(), uGain: { value: 1 }, uCorona: { value: 1 }, uFlare: { value: 0 } };

  const surface = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: { uT, uTint: { value: new THREE.Color(1, 1, 1) }, ...pal },
      vertexShader: /* glsl */ `${LD_VERT_PARS}
        varying vec3 vP; varying vec3 vN; varying vec3 vV;
        void main() {
          vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
          ${LD_VERT}
        }`,
      fragmentShader: /* glsl */ `${LD_FRAG_PARS}
        ${NOISE}
        uniform float uT, uGain, uFlare; uniform vec3 uTint, uDeep, uBase, uHot, uWhite;
        varying vec3 vP; varying vec3 vN; varying vec3 vV;
        void main() {
          ${LD_FRAG}
          vec3 p = normalize(vP);
          float t = uT;
          // Seen as in a solar observatory's images: a deep orange disc with a
          // fine churning network, bright active regions threaded with arching
          // magnetic loops, dark snaking filaments, and a bright fringe at the edge.
          vec3 w = vec3(fbm(p * 3.0 + t * 0.012, 3), fbm(p * 3.0 + 5.0 - t * 0.012, 3), fbm(p * 3.0 + 9.0, 3));
          float net = fbm(p * 38.0 + w * 2.5 + t * 0.03, ${hi ? 5 : 4}) * 0.5 + 0.5;
          float act = fbm(p * 2.1 + w * 0.6 + vec3(0.0, t * 0.006, 0.0), 3);
          act = smoothstep(0.08, 0.45, act) * smoothstep(0.95, 0.35, abs(p.y));
          // Loops: bright fibres wound round each active region.
          float loops = ridged(p * 11.0 + w * 3.0 + vec3(t * 0.02, 0.0, 0.0), 4);
          float plage = act * (0.35 + 1.4 * pow(max(loops, 0.0), 3.0));
          float core = smoothstep(0.75, 1.0, act) * (0.6 + 0.4 * net);
          // Filaments: thin dark lines away from the active regions.
          float fil = exp(-pow(abs(snoise(p * 3.2 + w * 0.8 + 21.0) / 0.022), 2.0)) * (1.0 - act) * smoothstep(0.2, 0.6, fbm(p * 2.0 + 40.0, 2) * 0.5 + 0.5);
          float mu = max(dot(vN, vV), 0.0);
          float edge = pow(max(1.0 - mu, 0.0), 6.0);
          vec3 deep = uDeep, base = uBase, hotc = uHot, white = uWhite;
          act = clamp(act + uFlare * smoothstep(-0.25, 0.35, w.y + w.x * 0.5) * 0.9, 0.0, 1.0); plage += uFlare * act * 0.5; core += uFlare * act * 0.5; // (a flare: the whole face lights up)
          vec3 c = mix(deep, base, 0.35 + net * 0.75);
          c = mix(c, hotc, clamp(plage, 0.0, 1.0));
          c += white * core * 1.4 + hotc * max(plage - 1.0, 0.0) * 0.8;
          c *= 1.0 - fil * 0.3;
          c = mix(c, hotc * 1.3, edge * 0.8); // the bright fringe at the limb
          // Bright, but not white: the bloom does the rest.
          gl_FragColor = vec4(c * uTint * uGain * (0.85 + 0.25 * mu), 1.0);
        }`,
    }),
  );
  group.add(surface);

  // Corona: a camera-facing disc of faint streamers, fading out from the limb.
  const corona = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { uT, uR: { value: radius }, uTint: surface.material.uniforms.uTint, ...pal },
      vertexShader: /* glsl */ `${LD_VERT_PARS}
        uniform float uR; varying vec2 vXY;
        void main() {
          float s = length(modelMatrix[0].xyz) * uR * 2.2;
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          mv.xy += position.xy * s;
          vXY = position.xy * 2.2; // in star radii
          gl_Position = projectionMatrix * mv;
          ${LD_VERT}
        }`,
      fragmentShader: /* glsl */ `${LD_FRAG_PARS}
        ${NOISE}
        uniform float uT, uCorona, uFlare; uniform vec3 uTint, uRimA, uRimB; varying vec2 vXY;
        void main() {
          ${LD_FRAG}
          float r = length(vXY);
          if (r < 0.97) discard;
          vec2 dir = vXY / r;
          // A close, fibrous fringe: fine bright threads standing off the limb,
          // flickering and drifting, brighter over the actv longitudes, and a
          // soft glow beyond.
          float rot = uT * 0.01;
          vec2 rd = vec2(dir.x * cos(rot) - dir.y * sin(rot), dir.x * sin(rot) + dir.y * cos(rot));
          float fib = fbm(vec3(rd * 26.0, uT * 0.12 + r * 2.0), 3) * 0.5 + 0.5;
          float fib2 = fbm(vec3(rd * 60.0 + 3.0, uT * 0.2 - r * 4.0), 2) * 0.5 + 0.5;
          float actv = smoothstep(0.35, 0.75, fbm(vec3(rd * 3.0, uT * 0.02), 3) * 0.5 + 0.5);
          float h = r - 1.0;
          float threads = pow(max(fib, 0.0), 3.0) * 1.6 + pow(max(fib2, 0.0), 4.0) * 0.8;
          float fringe = exp(-h / (0.07 + 0.12 * actv * fib)) * (0.6 + threads);
          float glow = exp(-h * 3.0) * 0.18 + exp(-h * 1.1) * 0.04;
          float k = (fringe * (0.7 + actv * 0.8) + glow) * smoothstep(2.2, 1.6, r);
          k *= uCorona * (1.0 + uFlare * 1.6);
          vec3 c = mix(uRimA, uRimB, clamp(fringe * 0.6, 0.0, 1.0)) * uTint;
          gl_FragColor = vec4(c * k * 0.9, 1.0);
        }`,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  corona.frustumCulled = false;
  group.add(corona);

  // Prominences: loops of glowing plasma that rise, swell and fade, then
  // reappear somewhere else. Each loop is a tube with flowing brightness.
  const proms = [];
  const promMat = (hue) => new THREE.ShaderMaterial({
    uniforms: { uT, uA: { value: 0 }, uC: { value: new THREE.Color().setHSL(hue, 1, 0.55) }, uTint: surface.material.uniforms.uTint },
    vertexShader: /* glsl */ `${LD_VERT_PARS}
      varying vec2 vUv; varying float vRim;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vRim = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
        ${LD_VERT}
      }`,
    fragmentShader: /* glsl */ `${LD_FRAG_PARS}
      ${NOISE}
      uniform float uT, uA; uniform vec3 uC, uTint; varying vec2 vUv; varying float vRim;
      void main() {
        ${LD_FRAG}
        float flow = snoise(vec3(vUv.x * 14.0 - uT * 0.6, vUv.y * 3.0, uT * 0.1)) * 0.5 + 0.5;
        float ends = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        float k = uA * (0.35 + flow) * (0.4 + 0.6 * vRim) * (0.5 + ends * 0.5);
        gl_FragColor = vec4(uC * uTint * k * 2.2, 1.0);
      }`,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  {
    const r = rng(7);
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 9; i++) {
      const size = 0.7 + r() * 1.3;
      const m = new THREE.Mesh(new THREE.TorusGeometry(size, 0.07 + r() * 0.08, 8, 40, Math.PI), promMat(0.03 + r() * 0.05));
      const place = () => {
        const n = new THREE.Vector3().randomDirection();
        m.position.copy(n).multiplyScalar(radius * 0.97);
        m.quaternion.setFromUnitVectors(up, n);
        m.rotateY(Math.random() * Math.PI);
      };
      place();
      proms.push({ m, place, phase: r() * 40, period: 25 + r() * 30, peak: 0.5 + r() * 0.4, lastU: 0 });
      group.add(m);
    }
  }

  // Soft glow sprites: the halo you'd see even without bloom.
  const glowTex = makeGlowTexture();
  const glows = [];
  for (const [s, c, o] of [[15, '#ffc080', 0.22], [28, '#ff9a50', 0.09], [60, '#ff7a30', 0.03]]) {
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.scale.setScalar(s);
    glow.userData.base = s; glow.userData.alpha = o;
    glows.push(glow);
    group.add(glow);
  }

  let glowK = 1, flareK = 0, loops = 1, gain = 1;
  /** The colours for a kind of star. */
  function setLook(L) {
    pal.uDeep.value.set(...L.deep); pal.uBase.value.set(...L.base); pal.uHot.value.set(...L.hot); pal.uWhite.value.set(...L.white);
    pal.uRimA.value.set(...L.rimA); pal.uRimB.value.set(...L.rimB);
    pal.uCorona.value = L.corona; gain = L.gain; glowK = L.glow; loops = L.loops;
    glows.forEach((g, i) => g.material.color.set(L.glows[i]));
    for (const p of proms) { p.m.visible = loops > 0; p.m.material.uniforms.uC.value.setRGB(L.rimB[0], L.rimB[1] * 0.6, L.rimB[2] * 0.4); }
  }
  /** A flare, 0 (none) to 1. */
  function setFlare(k) {
    flareK = k; pal.uFlare.value = k; pal.uGain.value = gain * (1 + k * 0.7);
    for (const g of glows) g.material.opacity = g.userData.alpha * (1 + k * 0.6);
  }
  function update(t) {
    uT.value = t;
    // The halo breathes a little, so the glare is never quite still.
    glows.forEach((g, i) => g.scale.setScalar(g.userData.base * glowK * (1 + flareK * (0.5 + i * 0.35)) * (1 + 0.03 * Math.sin(t * (0.5 + i * 0.23) + i))));
    for (const pr of proms) {
      const u = ((t + pr.phase) % pr.period) / pr.period;
      if (u < pr.lastU) pr.place();
      pr.lastU = u;
      pr.m.material.uniforms.uA.value = Math.sin(u * Math.PI) ** 2 * pr.peak * loops * (1 + flareK);
      pr.m.scale.setScalar(0.6 + u * 0.6);
    }
  }
  return { group, update, setLook, setFlare, tint: surface.material.uniforms.uTint.value };
}

/**
 * True scale: the star is its real size, a few pixels wide at most, so its glare is what makes it the sun. This is light
 * scattered in the eye, sized against the screen and not the star: a hard white point, a wide falloff and faint rays,
 * weaker the further out you are. `vis` is how much of the star is in view, so it goes out behind a world.
 */
export function createGlare() {
  const u = { uSize: { value: new THREE.Vector2() }, uA: { value: 0 }, uPoint: { value: 0.01 }, uTint: { value: new THREE.Color(1, 0.89, 0.74) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */ `uniform vec2 uSize; varying vec2 vQ;
      void main() {
        vQ = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        gl_Position.xy += position.xy * uSize * gl_Position.w;
        gl_Position.z = 0.0;
      }`,
    fragmentShader: /* glsl */ `uniform float uA, uPoint; uniform vec3 uTint; varying vec2 vQ;
      void main() {
        float r = length(vQ), a = atan(vQ.y, vQ.x);
        if (r > 1.0) discard;
        float edge = pow(1.0 - r, 1.6);
        float core = exp(-pow(r / uPoint, 2.0)) * 9.0;
        float halo = 0.042 / (r + 0.022);
        float rays = pow(0.5 + 0.5 * cos(a * 6.0 + 0.5), 10.0) * 0.007 / (r + 0.06) + pow(0.5 + 0.5 * cos(a * 14.0 + 2.0), 4.0) * 0.004 / (r + 0.08);
        vec3 c = vec3(1.0) * core + mix(uTint, vec3(1.0), exp(-r * 14.0)) * (halo + rays) * edge;
        gl_FragColor = vec4(c * uA, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false;
  return {
    mesh,
    /** d: how far the camera is from the star, au: a living world's orbit, discPx: the star's radius on screen. */
    update(d, au, discPx, vis, w, h) {
      // (close enough to see the star itself, the glare gives way to it)
      const near = 1 - THREE.MathUtils.smoothstep(discPx, h * 0.03, h * 0.12);
      u.uA.value = vis * near;
      mesh.visible = u.uA.value > 0.002;
      const s = THREE.MathUtils.clamp(0.62 * Math.pow(au / d, 0.42), 0.16, 1.1);
      u.uSize.value.set((s * h) / w, s);
      u.uPoint.value = Math.max(2.2, discPx * 1.15) / (s * h * 0.5);
    },
  };
}

export function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.2, 'rgba(255,255,255,0.5)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
