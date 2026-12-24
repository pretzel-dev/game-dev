// How the comet looks (its path is in ../comet.js): a dark lump of ice, the haze round it, and two tails. The blue one
// is gas, blown straight away from the star; the pale one is dust, which lags behind and curves. Both grow as it nears the star.
import * as THREE from 'three';
import { cometAt, cometPath } from '../comet.js';
import { asteroidMesh } from './rocks.js';
import { NOISE, LD_VERT_PARS, LD_VERT, LD_FRAG_PARS, LD_FRAG } from './glsl.js';

const N = 30; // points along a tail
const JETS = [[0.5, 0.3, 0.2, 1], [-0.45, 0.55, -0.1, 0.7], [0.1, -0.5, 0.6, 0.8], [-0.2, 0.05, -0.75, 0.55]]; // where gas breaks out of it, and how hard

/** A ribbon turned to the camera. Its points are worked out on the processor in the camera's own space: at true scale the graphics card cannot hold them. */
function ribbon(kind) {
  const at = [], idx = [];
  for (let i = 0; i < N; i++) { at.push(i, -1, 0, i, 1, 0); if (i < N - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    defines: kind === 1 ? { DUST: 1 } : kind === 2 ? { JET: 1 } : {},
    uniforms: { uP: { value: Array.from({ length: N }, () => new THREE.Vector3()) }, uW: { value: new THREE.Vector2() }, uA: { value: 0 }, uFlow: { value: 0 } },
    vertexShader: `${LD_VERT_PARS}
      uniform vec3 uP[${N}]; uniform vec2 uW; varying vec2 vU;
      void main() {
        int i = int(position.x + 0.5);
        float u = position.x / ${(N - 1).toFixed(1)};
        vec3 p = uP[i], d = uP[min(i + 1, ${N - 1})] - uP[max(i - 1, 0)], s = cross(d, p);
        s /= max(length(s), 1e-6);
        vU = vec2(u, position.y);
        gl_Position = projectionMatrix * vec4(p + s * position.y * mix(uW.x, uW.y, pow(u, 0.8)), 1.0);
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uA, uFlow; varying vec2 vU;
      ${NOISE}
      void main() {
        ${LD_FRAG}
        float u = vU.x, a = abs(vU.y);
        #ifdef JET
          float x = vU.y * (1.0 + 0.25 * snoise(vec3(u * 5.0 - uFlow * 9.0, vU.y, 2.0)));
          vec3 c = vec3(0.86, 0.94, 1.0) * exp(-x * x * 5.0) * (1.0 - smoothstep(0.7, 1.0, a)) * exp(-u * 4.0) * (1.0 - smoothstep(0.5, 1.0, u)) * (0.75 + 0.25 * snoise(vec3(vU.y * 4.0, u * 6.0 - uFlow * 12.0, 5.0)));
        #elif defined(DUST)
          float across = pow(max(1.0 - a, 0.0), 1.5) * mix(1.0, 0.75 + 0.25 * vU.y, u);
          float bands = 0.9 + 0.1 * snoise(vec3(vU.y * 5.0 + u * 2.0, u * 1.5, 3.0));
          float along = exp(-u * 3.4) * (1.0 - smoothstep(0.55, 1.0, u));
          vec3 c = vec3(1.0, 0.93, 0.83) * across * bands * along;
        #else
          float x = vU.y + 0.1 * snoise(vec3(u * 3.0 - uFlow, 0.0, 7.0)) * u;
          float fil = 0.5 + 0.5 * snoise(vec3(x * 6.0, u * 2.2 - uFlow, 1.0));
          fil = 0.45 + 0.55 * fil * (0.6 + 0.4 * snoise(vec3(x * 15.0, u * 5.0 - uFlow * 2.0, 4.0)));
          float across = exp(-x * x * 7.0) * (1.0 - smoothstep(0.8, 1.0, a));
          float along = exp(-u * 2.6) * (1.0 - smoothstep(0.6, 1.0, u));
          vec3 c = vec3(0.34, 0.6, 1.0) * across * fil * along;
        #endif
        gl_FragColor = vec4(c * uA, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false; m.renderOrder = -1;
  return m;
}
/** The haze round the head: bright in the middle, and never smaller than a star on screen. */
function haze() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uR: { value: 1 }, uA: { value: 0 }, uCore: { value: 0 } },
    vertexShader: `${LD_VERT_PARS}
      uniform float uR; varying vec2 vQ;
      void main() { vQ = position.xy; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * uR; gl_Position = projectionMatrix * p;
        ${LD_VERT}
      }`,
    fragmentShader: `${LD_FRAG_PARS}
      uniform float uA, uCore; varying vec2 vQ;
      void main() {
        ${LD_FRAG}
        float r = length(vQ); if (r > 1.0) discard;
        float h = 0.05 / (r + 0.05) * pow(1.0 - r, 1.8);
        gl_FragColor = vec4((mix(vec3(0.5, 0.85, 0.8), vec3(1.0, 0.95, 0.86), exp(-r * 7.0)) * h + vec3(1.0, 0.96, 0.9) * uCore * exp(-r * r * 900.0)) * uA, 1.0);
      }`,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  m.frustumCulled = false; m.renderOrder = 1;
  return m;
}

export function createComet(scene) {
  const jets = JETS.map(() => ribbon(2));
  const gas = ribbon(0), dust = ribbon(1), head = haze(), group = new THREE.Group();
  const pos = new THREE.Vector3(), away = new THREE.Vector3(), back = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion(), dir = new THREE.Vector3();
  let rock = null, path = null;
  group.add(gas, dust, head, ...jets); scene.add(group);
  return {
    pos,
    get name() { return path ? path.name : ''; },
    /** Its solid part, in the game's units: far too small to see until the view comes in on it. */
    get size() { return 0.32; },
    build(game) {
      path = cometPath(game);
      if (rock) { rock.removeFromParent(); rock.geometry.dispose(); }
      rock = asteroidMesh({ id: 900 + ((game.seed || 1) % 40), size: 0.32 }); rock.scale.set(1.3, 0.95, 1);
      group.add(rock);
    },
    update(game, now, camera, t, h) {
      const c = cometAt(game, now), au = path.au;
      pos.set(c.x, c.y, c.z);
      rock.position.copy(pos); rock.rotation.set(t * 0.03, t * 0.05, 0);
      head.position.copy(pos);
      const d = camera.position.distanceTo(pos), px = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d) / h; // (units to a pixel, out there)
      rock.visible = d < 200;
      // How hard the star is boiling it: by the square of the distance, as the light goes.
      const heat = Math.min(3.2, (au / c.r) ** 2), up = THREE.MathUtils.smoothstep(heat, 0.05, 0.8);
      const coma = Math.max(3, au * 0.0009) * (0.6 + 0.4 * heat);
      head.material.uniforms.uR.value = Math.max(coma, 26 * px);
      // (inside the haze it thins out, or it would hide what you came to see)
      head.material.uniforms.uA.value = (0.3 + 0.45 * up) * THREE.MathUtils.smoothstep(d, coma * 0.3, coma * 4);
      head.material.uniforms.uCore.value = THREE.MathUtils.smoothstep(d, coma * 3, coma * 12) * 1.6;
      away.copy(pos).normalize(); back.set(-c.vx, -c.vy, -c.vz).normalize();
      back.addScaledVector(away, -back.dot(away)); // (only the part across: how far it lags)
      const inv = q.copy(camera.quaternion).invert(), L = au * (0.1 + 0.34 * up) , slow = Math.min(1, Math.sqrt((2 * path.gm) / c.r) / Math.sqrt((2 * path.gm) / au));
      const lay = (m, len, bend, w0, w1, a) => {
        const u = m.material.uniforms;
        m.visible = a > 0.004;
        for (let i = 0; i < N; i++) {
          const s = (i / (N - 1)) ** 1.7; // (closer together near the head)
          p.copy(pos).addScaledVector(away, len * s * (1 - bend * 0.25 * s)).addScaledVector(back, len * bend * s * s * slow).sub(camera.position).applyQuaternion(inv);
          u.uP.value[i].copy(p);
        }
        u.uW.value.set(w0, w1); u.uA.value = a; u.uFlow.value = t * 0.012;
      };
      const near = THREE.MathUtils.smoothstep(d, coma * 0.8, coma * 8);
      lay(gas, L, 0.05, coma * 0.5, L * 0.045, 0.5 * up * near);
      lay(dust, L * 0.7, 0.6, coma * 0.6, L * 0.115, 0.5 * up * near);
      // Close to: jets from the side the star is warming, turning with it and bending away from the light.
      const close = 1 - THREE.MathUtils.smoothstep(d, 25, 60);
      jets.forEach((m, k) => {
        const [x, y, z, s0] = JETS[k], u = m.material.uniforms;
        dir.set(x, y, z).normalize().applyQuaternion(rock.quaternion);
        const lit = THREE.MathUtils.smoothstep(-dir.dot(away), -0.15, 0.7), a = 0.5 * lit * s0 * close * Math.min(1, 0.3 + heat * 0.4);
        m.visible = a > 0.004; if (!m.visible) return;
        for (let i = 0; i < N; i++) {
          const s = i / (N - 1), len = 3.2 * s0;
          p.copy(pos).addScaledVector(dir, 0.24 + len * s).addScaledVector(away, len * 0.55 * s * s).sub(camera.position).applyQuaternion(inv);
          u.uP.value[i].copy(p);
        }
        u.uW.value.set(0.03, 0.75 * s0); u.uA.value = a; u.uFlow.value = t * 0.03;
      });
    },
  };
}
