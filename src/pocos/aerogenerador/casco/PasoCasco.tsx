// Engancha el paso de casco al canvas del 3D (copia adaptada de src/liminal/turno-siguiente/cinta/PasoVHS.tsx).
//
// El 3D (children) se pinta en su propio canvas de 720 × 1280, debajo. Este componente busca ese canvas, toma su raíz
// de react-three-fiber y se suscribe a su bucle con prioridad 2: corre justo DESPUÉS del useFrame de la escena
// (prioridad 1). Ahí sube el canvas como textura a un segundo contexto WebGL2 (1080 × 1920, encima) y pinta el paso.
// Cada cuadro detiene el render (delayRender) hasta que el paso pinte ese mismo cuadro.
import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { continueRender, delayRender } from 'remotion';
import { _roots } from '@react-three/fiber';
import { crearMotor, type Motor, type Uniformes } from './casco';

type Estado = { cuadro: number; u: Uniformes };

export const PasoCasco: React.FC<{
  children: React.ReactNode;
  ancho3d: number;
  alto3d: number;
  anchoCuadro: number;
  altoCuadro: number;
  cuadro: number;
  uniformes: Uniformes;
}> = ({ children, ancho3d, alto3d, anchoCuadro, altoCuadro, cuadro, uniformes }) => {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const canvas3d = useRef<HTMLCanvasElement | null>(null);
  const motor = useRef<Motor | null>(null);
  const estado = useRef<Estado>({ cuadro, u: uniformes });
  const pintado = useRef(-1);
  const pendiente = useRef<{ h: number; cuadro: number } | null>(null);

  estado.current = { cuadro, u: uniformes };

  const pintar = useCallback(() => {
    const m = motor.current;
    const cv = canvas3d.current;
    if (!m || !cv) return;
    const e = estado.current;
    m.pintar(cv, e.u);
    pintado.current = e.cuadro;
    const p = pendiente.current;
    if (p && p.cuadro === e.cuadro) {
      pendiente.current = null;
      continueRender(p.h);
    }
  }, []);

  useEffect(() => {
    let vivo = true;
    let quitar: (() => void) | null = null;
    let espera: ReturnType<typeof setTimeout> | null = null;
    let hEnganche: number | null = delayRender('Paso de casco: enganche con el canvas 3D');
    const soltar = () => {
      if (hEnganche !== null) {
        continueRender(hEnganche);
        hEnganche = null;
      }
    };
    const intentar = () => {
      if (!vivo) return;
      const cv = caja.current?.querySelector('canvas') ?? null;
      const raiz = cv ? _roots.get(cv) : undefined;
      if (!cv || !raiz || !lienzo.current) {
        espera = setTimeout(intentar, 10);
        return;
      }
      canvas3d.current = cv;
      motor.current = crearMotor(lienzo.current, ancho3d, alto3d);
      const store = raiz.store;
      const ref = { current: () => pintar() };
      quitar = store.getState().internal.subscribe(ref as never, 2, store);
      store.getState().advance(performance.now());
      soltar();
    };
    intentar();
    return () => {
      vivo = false;
      if (espera) clearTimeout(espera);
      quitar?.();
      motor.current?.desechar();
      motor.current = null;
      soltar();
    };
  }, [ancho3d, alto3d, pintar]);

  useLayoutEffect(() => {
    if (pintado.current === cuadro) return;
    const h = delayRender(`Paso de casco: cuadro ${cuadro}`);
    pendiente.current = { h, cuadro };
    return () => {
      if (pendiente.current?.h === h) {
        pendiente.current = null;
        continueRender(h);
      }
    };
  }, [cuadro]);

  return (
    <>
      <div ref={caja} style={{ position: 'absolute', left: 0, top: 0, width: ancho3d, height: alto3d }}>
        {children}
      </div>
      <canvas ref={lienzo} width={anchoCuadro} height={altoCuadro} style={{ position: 'absolute', left: 0, top: 0, width: anchoCuadro, height: altoCuadro, background: '#000' }} />
    </>
  );
};
