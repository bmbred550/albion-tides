/**
 * The discovery moment: finds a camera place from which a sight looks its best, and eases there and back.
 *   compose(entry, pl, aspect)   entry: { x, z, spot, built }
 *   apply(camera, look, k)       blends the chase camera's pose with the composed one
 */
import * as THREE from 'three';
import { groundHeight } from './land.js';
import { seaward, shoreDist } from './coast.js';
import { clamp, lerp } from './noise.js';
import { U } from './shade.js';

// half width, height, height of the foot. Anything else is measured from its geometry.
const SIZE = { whale: [15, 7, 0], porpoise: [8, 4, 0], dolphin: [11, 6, 0], shark: [10, 4, 0], puffin: [7, 5, 0], shearwater: [13, 6, 0], brent: [10, 6, 0], pups: [8, 5, 0], seafire: [26, 4, 0], thrift: [15, 6, 0], wisps: [15, 6, 0], bells: [9, 7, 0], ring: [9, 4, 0], geese: [11, 6, 0], pharos: [9, 10, 0], mound: [18, 6, 0], seadragon: [10, 6, 0], stumps: [16, 5, 0], walls: [24, 5, 0], auks: [10, 5, 0], dredge: [12, 6, 0], gull: [9, 5, 0], whirlpool: [19, 3, 0], sandbank: [19, 7, 0], giant: [7, 5, 0], cliffs: [24, 0, 0], arch: [13, 13, 0], castle: [15, 0, 0] };
const box = new THREE.Box3(), g = { x: 0, z: 0 }, P = new THREE.Vector3();
const shut = (ax, ay, az, bx, by, bz) => { // is there land between a and b?
  for (let i = 1; i < 16; i++) { const t = i / 17, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (shoreDist(x, z) < 4 && groundHeight(x, z) > ay + (by - ay) * t - 0.8) return true; } return false;
};
export function createSpotting() {
  const c = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, az: 0, D: 60, fov: 50, up: 0 };
  return {
    pose: c,
    compose(s, pl, aspect) {
      c.still = false; c.base = s; c.lead = null; c.who = pl; c.aspect = aspect; if (s.pose) { s.pose(c, pl, aspect); return; }                  // a sight in the sky brings its own
      const preset = SIZE[s.spot.model]; let w = 9, h = 10, foot = 0, cx = s.x, cz = s.z;
      const geo = s.built?.object?.geometry; if (s.y) foot = s.y; if (geo && !s.wild && !s.secret && s.spot.model !== 'whirlpool') { geo.boundingBox || geo.computeBoundingBox(); box.copy(geo.boundingBox); w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2; foot = Math.max(0, shoreDist(s.x, s.z) < 0 ? groundHeight(s.x, s.z) : 0); h = box.max.y - foot; cx = (box.min.x + box.max.x) / 2; cz = (box.min.z + box.max.z) / 2; }
      if (preset) { w = preset[0]; if (preset[1]) h = preset[1]; }
      if (s.spot.model === 'cliffs') { h = Math.max(10, h); foot = 0; h = Math.max(h, groundHeight(s.x, s.z) + 6); }
      const portrait = aspect < 0.8, flat0 = h < 8; c.fov = portrait ? 62 : 46; const tv = Math.tan(c.fov * Math.PI / 360), th = tv * aspect;
      c.up = portrait ? 0.26 : flat0 ? 0.46 : 0.26;                                         // the card will cover the lower half, so the sight stands high in the frame
      c.D = clamp(Math.max(w * (portrait ? 0.98 : 1.2) / th, h * 0.5 * 1.5 / tv, h * 0.62 / (tv * (1 - c.up))) + w * 0.4, 24, 130);
      c.lead = s.built?.lead || null; if (c.lead || s.secret) s.built.perform = 3.6; if (c.lead) { cx += c.lead.position.x; cz += c.lead.position.z; } c.base = s;
      c.tx = cx; c.tz = cz; c.ty = foot + h * 0.5; const flat = h < 8;
      // where from: seaward, near the captain's side, with the light behind us, nothing in the way
      seaward(s.x, s.z, g, 16); const sea = Math.atan2(g.x, g.z), mine = Math.atan2(pl.x - cx, pl.z - cz), sun = Math.atan2(U.uKey.value.x, U.uKey.value.z), land = shoreDist(cx, cz) < 30; let best = -1e9;
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * 6.283, sx = Math.sin(a), sz = Math.cos(a);
        for (const lift of [0, 1]) {
          const D = c.D * (lift ? 0.96 : 1), x = cx + sx * D, z = cz + sz * D, ground = shoreDist(x, z) < 6 ? groundHeight(x, z) : 0, y = Math.max(foot * 0.6 + (flat ? 9 + D * 0.14 : clamp(h * 0.5, 4.5, 12)) + lift * 14, ground + 5);
          let v = Math.cos(a - mine) * 1.3 + Math.cos(a - sun) * 0.7 + (land ? Math.cos(a - sea) * 1.4 : 0) - lift * 0.8 - (ground > 1 ? 1.2 : 0);
          if (shut(x, y, z, cx, foot + h * 0.7, cz)) v -= 6; if (shut(x, y, z, cx, foot + h * 0.35, cz)) v -= 1.5;
          const along = (pl.x - x) * -sx + (pl.z - z) * -sz, off = Math.abs((pl.x - x) * sz - (pl.z - z) * sx); if (along > -8 && along < D * 1.1 && off < 9 + along * th * 0.6) v -= 2.5; // our own sails
          if (v > best) { best = v; c.az = a; c.lift = y; c.Dd = D; }
        }
      }
      c.score = best;
    },
    /** Eases camera.position, look and returns the field of view. k: 0 chase view .. 1 composed. t: seconds since it began, for a slow drift. */
    apply(camera, look, k, t, fov) {
      if (c.base?.pose) c.base.pose(c, c.who, c.aspect);
      if (c.lead) { c.tx = c.base.x + c.lead.position.x; c.tz = c.base.z + c.lead.position.z; }
      const a = c.az + (c.still ? 0 : (t - 1.2) * 0.035), D = c.Dd * (c.still ? 1 : 1.04 - Math.min(t, 4) * 0.02), tv = Math.tan(c.fov * Math.PI / 360);
      P.set(c.tx + Math.sin(a) * D, c.lift, c.tz + Math.cos(a) * D); if (shoreDist(P.x, P.z) < 6) P.y = Math.max(P.y, groundHeight(P.x, P.z) + 4);
      camera.position.lerp(P, k); if (!c.still) camera.position.y += Math.sin(k * Math.PI) * 7;
      P.set(c.tx, c.ty - tv * D * c.up, c.tz); look.lerp(P, Math.min(1, k * 1.25)); return lerp(fov, c.fov, k);
    },
  };
}
