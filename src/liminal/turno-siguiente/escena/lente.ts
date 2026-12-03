// Lente de la videocámara: render HDR lineal → profundidad de campo (foco de hoja-de-camara.md) → resplandor (solo lo
// que pasa el umbral: los dígitos rojos) → ganancia de la exposición automática → hombro suave que conserva el tono →
// sRGB. NADA de VHS aquí: eso es el paso de `cinta`, que recibe esta imagen ya escalada.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

// Círculo de confusión con signo (px): + detrás del foco, − delante.
const COC = /* glsl */ `#include <packing>
varying vec2 vUv;
uniform sampler2D tColor, tDepth;
uniform float foco, aperPx, maxCoc, near, far;
void main(){
  float z = -perspectiveDepthToViewZ(texture2D(tDepth, vUv).x, near, far);
  float c = clamp(aperPx * (1.0 / foco - 1.0 / z), -maxCoc, maxCoc);
  gl_FragColor = vec4(texture2D(tColor, vUv).rgb, c);
}`;

const GATHER = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tIn;
uniform vec2 res;
uniform float maxCoc;
void main(){
  vec4 c0 = texture2D(tIn, vUv);
  float r0 = abs(c0.a);
  vec3 acc = c0.rgb;
  float ws = 1.0;
  for (int i = 0; i < 72; i++) {
    float fi = float(i) + 0.5;
    float r = maxCoc * sqrt(fi / 72.0);
    float th = fi * 2.39996;
    vec4 s = texture2D(tIn, vUv + vec2(cos(th), sin(th)) * r / res);
    float rs = abs(s.a);
    if (s.a > c0.a) rs = min(rs, max(r0, 0.0)); // lo de atrás no se derrama sobre lo de adelante
    float w = smoothstep(r - 1.0, r + 0.5, rs);
    acc += s.rgb * w;
    ws += w;
  }
  gl_FragColor = vec4(acc / ws, 1.0);
}`;

const FINAL = {
  uniforms: {
    tDiffuse: { value: null },
    tBloom: { value: null as THREE.Texture | null },
    bloomK: { value: 0.22 },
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
  // el resplandor no sube con la ganancia: nunca hace meseta y los dígitos se leen aun en el apagón (D2)
  vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0) * ganancia * balance;
  c += texture2D(tBloom, vUv).rgb * bloomK;
  // hombro suave sobre el canal mayor: conserva el tono (el rojo sigue rojo, nunca se va a naranja ni a blanco)
  float m = max(max(c.r, c.g), c.b);
  float k = 0.72;
  if (m > k) {
    float mm = k + (1.0 - k) * (1.0 - exp(-(m - k) / (1.0 - k)));
    c *= mm / m;
  }
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  gl_FragColor = vec4(c, 1.0);
}`,
};

class PasoDOF extends Pass {
  rt: THREE.WebGLRenderTarget;
  rtC: THREE.WebGLRenderTarget;
  coc: FullScreenQuad;
  gather: FullScreenQuad;
  cocM: THREE.ShaderMaterial;
  gatherM: THREE.ShaderMaterial;
  constructor(
    public escena: THREE.Scene,
    public camara: THREE.PerspectiveCamera,
    w: number,
    h: number,
  ) {
    super();
    this.needsSwap = true;
    this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) });
    this.rtC = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.cocM = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: COC,
      uniforms: { tColor: { value: null }, tDepth: { value: null }, foco: { value: 10 }, aperPx: { value: 1 }, maxCoc: { value: 16 }, near: { value: 0.05 }, far: { value: 90 } },
    });
    this.gatherM = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GATHER, uniforms: { tIn: { value: null }, res: { value: new THREE.Vector2(w, h) }, maxCoc: { value: 16 } } });
    this.coc = new FullScreenQuad(this.cocM);
    this.gather = new FullScreenQuad(this.gatherM);
  }
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget) {
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(this.escena, this.camara);
    const u = this.cocM.uniforms;
    u.tColor.value = this.rt.texture;
    u.tDepth.value = this.rt.depthTexture;
    u.near.value = this.camara.near;
    u.far.value = this.camara.far;
    renderer.setRenderTarget(this.rtC);
    this.coc.render(renderer);
    this.gatherM.uniforms.tIn.value = this.rtC.texture;
    this.gatherM.uniforms.maxCoc.value = u.maxCoc.value;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.gather.render(renderer);
  }
  dispose() {
    this.rt.depthTexture?.dispose();
    this.rt.dispose();
    this.rtC.dispose();
    this.cocM.dispose();
    this.gatherM.dispose();
    this.coc.dispose();
    this.gather.dispose();
  }
}

export type Lente = {
  componer: EffectComposer;
  dof: PasoDOF;
  bloom: UnrealBloomPass;
  final: ShaderPass;
  desechar: () => void;
};

export const crearLente = (gl: THREE.WebGLRenderer, escena: THREE.Scene, camara: THREE.PerspectiveCamera, w: number, h: number): Lente => {
  const componer = new EffectComposer(gl, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }));
  componer.setPixelRatio(1);
  componer.setSize(w, h);
  const dof = new PasoDOF(escena, camara, w, h);
  // Umbral sobre "lo rojo" (r − máx(g, b)), no sobre la luminancia: nada blanco o gris puede resplandecer nunca, solo
  // la señal. Las lámparas dan ~0.04; los dígitos (×3.5) dan ~3.4.
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 1.0, 0.0, 0.6);
  (bloom.highPassUniforms as Record<string, THREE.IUniform>).smoothWidth.value = 0.4;
  bloom.materialHighPassFilter.fragmentShader = `
uniform sampler2D tDiffuse;
uniform float luminosityThreshold, smoothWidth;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(tDiffuse, vUv);
  float s = t.r - max(t.g, t.b);
  gl_FragColor = vec4(t.rgb * smoothstep(luminosityThreshold, luminosityThreshold + smoothWidth, s), 1.0);
}`;
  bloom.materialHighPassFilter.needsUpdate = true;
  // El bloom no se suma sobre la imagen lineal (se sumaría antes de la ganancia y saturaría): se lee su textura en el
  // paso final. Su mezcla aditiva se neutraliza (cero × fuente + uno × destino).
  bloom.blendMaterial.blending = THREE.CustomBlending;
  bloom.blendMaterial.blendSrc = THREE.ZeroFactor;
  bloom.blendMaterial.blendDst = THREE.OneFactor;
  const final = new ShaderPass(FINAL);
  final.uniforms.tBloom.value = bloom.renderTargetsHorizontal[0].texture;
  // Resplandor corto: solo los mips chicos. Los grandes harían un velo rojo sobre todo el cuarto ("luz roja que pinta").
  bloom.compositeMaterial.uniforms.bloomFactors.value = [0.3, 0.6, 0.45, 0.15, 0.0];
  componer.addPass(dof);
  componer.addPass(bloom);
  componer.addPass(final);
  return {
    componer,
    dof,
    bloom,
    final,
    desechar: () => {
      dof.dispose();
      bloom.dispose();
      final.dispose();
      componer.dispose();
    },
  };
};
