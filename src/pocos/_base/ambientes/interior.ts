// Ambiente cerrado: solo lámparas; lo lejano se apaga un poco (polvo).
import type { Ambiente } from '../materiales';

export const ambienteInterior = (o: { rebote?: number; densidad?: number } = {}): Ambiente => ({
  cabeza: '',
  funciones: /* glsl */ `
vec3 atenua(float d) { return vec3(1.0); }
float rebote() { return ${(o.rebote ?? 0.42).toFixed(4)}; }
vec3 luzExtra(vec3 p, vec3 n) { return vec3(0.0); }
vec3 niebla(vec3 col, vec3 p) { return col * exp(-length(p - uCam) * ${(o.densidad ?? 0.02).toFixed(4)}); }
`,
  comunes: () => ({}),
});
