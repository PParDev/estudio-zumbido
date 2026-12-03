// Lente de la cámara de casco:
// render HDR lineal con MSAA → resplandor de lo muy brillante (lámparas de la campana) → exposición automática → recorte de
// altas luces a blanco plano (sensor chico: el cielo y las lámparas se queman) → sRGB.
// Sin profundidad de campo: un gran angular chico lo tiene todo enfocado. El resto del acabado (barril, viñeta, ruido,
// halo, aberración, compresión) es el paso de casco, en casco/casco.ts.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const FINAL = {
  uniforms: {
    tDiffuse: { value: null },
    tBloom: { value: null as THREE.Texture | null },
    bloomK: { value: 0.4 },
    ganancia: { value: 1 },
    balance: { value: new THREE.Vector3(1, 1, 1) },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDiffuse, tBloom;
uniform float ganancia, bloomK;
uniform vec3 balance;
void main(){
  vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0) * ganancia * balance;
  c += texture2D(tBloom, vUv).rgb * bloomK;
  // sensor digital: rodilla corta por canal y recorte; lo que se pasa se va a blanco plano
  vec3 k = vec3(0.78);
  vec3 sobre = k + (1.0 - k) * (1.0 - exp(-(c - k) / (1.0 - k)));
  c = mix(c, sobre, step(k, c));
  float m = max(max(c.r, c.g), c.b);
  c = mix(c, vec3(m), smoothstep(0.93, 1.0, m) * 0.7);
  // curva en S suave de cámara moderna (un poco de contraste)
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.18);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  gl_FragColor = vec4(c, 1.0);
}`,
};

export type Lente = { componer: EffectComposer; final: ShaderPass; desechar: () => void };

/** Qué resplandece: 'brillante' (lámparas muy fuertes) o 'rojo' (solo luces rojas; el cielo no). */
export type Resplandor = { criterio: 'brillante' | 'rojo'; fuerza: number };
const CRITERIO = { brillante: 'max(max(t.r, t.g), t.b) - 1.8', rojo: 't.r - max(t.g, t.b)' } as const;

export const crearLente = (gl: THREE.WebGLRenderer, escena: THREE.Scene, camara: THREE.PerspectiveCamera, w: number, h: number, resplandor: Resplandor): Lente => {
  const componer = new EffectComposer(gl, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }));
  componer.setPixelRatio(1);
  componer.setSize(w, h);
  const render = new RenderPass(escena, camara);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 1.0, 0.0, 0.6);
  (bloom.highPassUniforms as Record<string, THREE.IUniform>).smoothWidth.value = 0.4;
  bloom.materialHighPassFilter.fragmentShader = `
uniform sampler2D tDiffuse;
uniform float luminosityThreshold, smoothWidth;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(tDiffuse, vUv);
  float s = ${CRITERIO[resplandor.criterio]};
  gl_FragColor = vec4(t.rgb * smoothstep(luminosityThreshold, luminosityThreshold + smoothWidth, s), 1.0);
}`;
  bloom.materialHighPassFilter.needsUpdate = true;
  bloom.blendMaterial.blending = THREE.CustomBlending;
  bloom.blendMaterial.blendSrc = THREE.ZeroFactor;
  bloom.blendMaterial.blendDst = THREE.OneFactor;
  const final = new ShaderPass(FINAL);
  final.uniforms.bloomK.value = resplandor.fuerza;
  final.uniforms.tBloom.value = bloom.renderTargetsHorizontal[0].texture;
  bloom.compositeMaterial.uniforms.bloomFactors.value = [0.3, 0.6, 0.45, 0.15, 0.0];
  componer.addPass(render);
  componer.addPass(bloom);
  componer.addPass(final);
  return {
    componer,
    final,
    desechar: () => {
      render.dispose();
      bloom.dispose();
      final.dispose();
      componer.dispose();
    },
  };
};
