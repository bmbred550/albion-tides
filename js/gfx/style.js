/**
 * The one look that town, sea and islands share: a hand-painted miniature in warm light and cool blue shade.
 * The words behind it are in docs/ART_BRIEF.md. What is set here holds for every scene, so change the look here and not scene by scene.
 */
import * as THREE from 'three';

/** Colours that come back everywhere. */
export const PALETTE = { plaster: '#fff3d9', oak: '#7d583a', tile: '#b5654a', gold: '#ffcf57', thames: '#1c3b36', night: '#0b1535', moon: '#9db8ff', lamp: '#ffa552', foam: '#f4f7f2', canvas: '#efe4c8' };

/**
 * The colour grade. It sits inside the tone mapping that every material runs anyway, so it costs no extra pass:
 * the film curve greys colours, so some strength is given back, shade leans to blue and light to gold.
 */
export function useGrade(renderer) {
  const chunk = THREE.ShaderChunk, plain = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
  if (chunk.tonemapping_pars_fragment.includes(plain)) {
    chunk.tonemapping_pars_fragment = chunk.tonemapping_pars_fragment.replace(plain, /* glsl */`
      vec3 CustomToneMapping( vec3 color ) {
        vec3 c = ACESFilmicToneMapping( color );
        float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
        c = mix( vec3( l ), c, 1.09 );
        c *= mix( vec3( 0.90, 0.98, 1.13 ), vec3( 1.045, 1.0, 0.93 ), smoothstep( 0.0, 0.40, l ) );
        return clamp( c, 0.0, 1.0 );
      }`);
  }
  renderer.toneMapping = THREE.CustomToneMapping;
}

/** Clouds with soft lit crowns, the same over London and over the ocean. Needs uNoise (world/shade.js) and uTime. */
export const CLOUD_GLSL = /* glsl */`
float cloudAt(vec2 p, float cover) {
  vec2 w = texture2D(uNoise, p * 0.017 + uTime * 0.0002).rg - 0.5;
  float n = texture2D(uNoise, p * 0.030 + w * 0.05 + uTime * vec2(0.0006, 0.0003)).r * 0.60
          + texture2D(uNoise, p * 0.085 + w * 0.12).r * 0.28 + texture2D(uNoise, p * 0.23 - w * 0.1).r * 0.12;
  return smoothstep(0.71 - cover * 0.42, 0.98 - cover * 0.42, n);
}
/** x: how thick, y: how much light reaches it, z: bright rim. toSun: level direction of the light. */
vec3 clouds(vec3 d, vec2 toSun, float sunHeight, float cover) {
  if (d.y < 0.004) return vec3(0.0);
  vec2 p = d.xz / (d.y + 0.14) * 5.0, s = toSun * (0.75 - 0.4 * sunHeight);
  float a = cloudAt(p, cover), b = cloudAt(p + s, cover) * 0.55 + cloudAt(p + s * 2.4, cover) * 0.45;
  float lit = clamp(0.95 - b * 0.85 + (1.0 - a) * 0.25, 0.0, 1.0);
  return vec3(a * smoothstep(0.004, 0.10, d.y), lit, a * (1.0 - a) * 4.0);
}
`;
