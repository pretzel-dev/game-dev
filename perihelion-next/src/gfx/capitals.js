import * as THREE from 'three';
import { singleHull, bakedHullMaterial } from './ships.js';
import { whenModel, sized } from './models.js';
import { stationMesh } from './stations.js';

/**
 * What stands at the capitals of the new powers: things on the scale of a city, so that coming in on one feels like it.
 * Modelled in Blender in the game's own units (tools/blender/union_station.py), each with a far version for when it is small.
 */

/** Plating repeats per unit: small plates make a big hull. */
const PLATE_D = 9;

/** A hull that swaps to its far version by itself (the renderer sees to it). `far`: how far off that is. */
function twoLevels(near, away, mat, uT, far) {
  const lod = new THREE.LOD(), hulls = [near, away].map((g) => {
    const m = singleHull(sized(g, 1, PLATE_D), uT);
    m.material = mat;
    m.computeBoundingSphere(); m.frustumCulled = true;
    return m;
  });
  lod.addLevel(hulls[0], 0); lod.addLevel(hulls[1], far, 0.05);
  lod.userData.set = (...a) => { for (const m of hulls) m.userData.set(...a); };
  return lod;
}

/**
 * The Deepwell Union's home. The old home station stands in until the file is here. `stationMesh` made the
 * mesh everything else hangs from (what is built there goes on its axis), so that stays and its hull is hidden.
 */
export function unionStation(size, uT) {
  const root = new THREE.Group(), stand = stationMesh(size * 0.8, 1, uT);
  root.add(stand);
  let last = ['#6a7080', 1, false], parts = [stand];
  root.userData.spin = 0.004;
  root.userData.set = (...a) => { last = a; for (const p of parts) p.userData.set(...a); };
  whenModel('union', (m) => {
    const mat = bakedHullMaterial(uT, m.bake);
    const yard = twoLevels(m.parts[0], m.parts[2], mat, uT, 34), band = twoLevels(m.parts[1], m.parts[3], mat, uT, 34);
    stand.removeFromParent();
    root.add(yard, band);
    band.userData.spin = 0.03; // (a turn in three and a half minutes)
    root.userData.rotor = band;
    parts = [yard, band];
    root.userData.set(...last);
  });
  return root;
}
