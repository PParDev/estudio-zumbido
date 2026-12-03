// Superficies en GLSL. Cada una cambia `a` (color) y puede cambiar `n` (normal); tiene vW (mundo), vUv, vColor, n, vnoise.
// Se pasan a crearMateriales y se usan por nombre: base(c, '#8a8878', 'lodo').
export const PATRONES = {
  /** rejilla de piso (barras cada 3 cm) */
  rejilla: /* glsl */ `
    vec2 q = vW.xz / vec2(0.03, 0.1);
    vec2 fw = fwidth(q);
    vec2 g = abs(fract(q) - 0.5);
    float hueco = smoothstep(0.32, 0.28, g.x) * smoothstep(0.42, 0.38, g.y);
    float k = clamp(1.0 - max(fw.x, fw.y) * 1.2, 0.0, 1.0);
    a *= mix(0.6, 1.0 - 0.8 * hueco, k) * (0.9 + 0.1 * vnoise(vW.xz * 3.0));`,
  /** acero oxidado con algas */
  oxidoAlgas: /* glsl */ `
    vec2 q = vW.xy * 2.2 + vW.zz * 1.7;
    float ox = vnoise(q * 1.5) * 0.6 + vnoise(q * 6.0) * 0.4;
    a = mix(a, vec3(0.23, 0.11, 0.05), smoothstep(0.42, 0.7, ox));
    float alga = smoothstep(0.5, 0.72, vnoise(q * 2.4 + 9.0) * 0.7 + vnoise(q * 9.0) * 0.3 + n.y * 0.15);
    a = mix(a, vec3(0.10, 0.15, 0.07), alga * 0.85);
    a *= 0.72 + 0.5 * vnoise(q * 18.0);`,
  /** lodo con ondas (plano XZ) */
  lodo: /* glsl */ `
    float r = vnoise(vW.xz * 0.8) * 2.2;
    float fase = vW.x * 9.0 + vW.z * 26.0 + r * 5.0;
    a *= 0.78 + 0.16 * sin(fase) + 0.3 * vnoise(vW.xz * 3.0) - 0.12 * vnoise(vW.xz * 26.0);
    n = normalize(n + vec3(0.12, 0.0, 0.35) * cos(fase) * 0.8);`,
  /** pintura con manchas */
  pinturaSucia: /* glsl */ `
    float mancha = smoothstep(0.55, 0.8, vnoise(vW.xz * 2.2 + vW.yy * 1.3));
    a *= (0.85 + 0.15 * vnoise(vW.xy * 6.0 + vW.zz * 3.0)) * (1.0 - 0.4 * mancha);`,
  /** tela o guante (usa uv: formas chicas) */
  tela: /* glsl */ `
    vec2 q = vUv * 9.0;
    a *= 0.84 + 0.18 * vnoise(q) + 0.1 * (vnoise(q * 3.1) - 0.5);`,
  /** franjas amarillo/negro a lo largo de un tubo */
  franjas: /* glsl */ `
    float s = fract(vUv.x * 60.0 + vUv.y);
    float dos = smoothstep(0.46, 0.5, s) - smoothstep(0.94, 0.98, s);
    a = mix(vec3(0.62, 0.43, 0.03), vec3(0.018), dos);`,
  /** colchón y cobija */
  colchon: /* glsl */ `
    float p = vnoise(vW.xz * vec2(9.0, 5.0)) + 0.5 * vnoise(vW.xz * 19.0 + vW.yy * 11.0);
    a *= 0.7 + 0.38 * p;`,
  /** manga con costuras */
  manga: /* glsl */ `
    float c = abs(fract(vUv.x * 2.0 + 0.25) - 0.5);
    a *= 0.82 + 0.2 * vnoise(vUv * vec2(8.0, 14.0)) - 0.1 * vnoise(vUv * vec2(4.0, 30.0));
    a = mix(vec3(0.012), a, smoothstep(0.02, 0.035, c));`,
  /** chapa de rombos (plano XZ) */
  antiderrapante: /* glsl */ `
    vec2 q = vec2(vW.x + vW.z, vW.x - vW.z) / 0.035;
    vec2 g = abs(fract(q) - 0.5);
    float rombo = smoothstep(0.2, 0.1, abs(g.x - g.y));
    float k = clamp(1.0 - length(fwidth(q)) * 0.8, 0.0, 1.0);
    a *= mix(0.95, 0.9 + 0.12 * rombo, k) * (0.88 + 0.12 * vnoise(vW.xz * 5.0));`,
  /** concreto (plano XZ) */
  concreto: /* glsl */ `
    a *= 0.8 + 0.2 * vnoise(vW.xz * 2.5) + 0.06 * (hash(floor(vW.xz * 60.0)) - 0.5);`,
  /** fibra de vidrio con juntas */
  fibra: /* glsl */ `
    vec2 q = vW.xy + vW.zz;
    a *= 0.93 + 0.07 * vnoise(q * 1.7);
    float junta = 1.0 - smoothstep(0.0, 0.02, (0.5 - abs(fract((vW.x + 0.3) / 1.5) - 0.5)) * 1.5);
    a *= 1.0 - 0.12 * junta;`,
  /** color por instancia (setColorAt) */
  instancias: /* glsl */ `
    a = vColor;`,
};
