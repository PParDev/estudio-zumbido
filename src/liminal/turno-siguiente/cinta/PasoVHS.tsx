// Engancha el paso VHS al canvas del 3D sin tocar la escena de Sofía.
//
// El 3D (children) se sigue pintando en su propio canvas de 720 × 540, debajo. Este componente busca ese canvas, toma
// su raíz de react-three-fiber y se suscribe a su bucle con prioridad 2: corre justo DESPUÉS del useFrame de la escena
// (prioridad 1), cuando el cuadro 3D acaba de quedar en el búfer y todavía no se presenta. Ahí sube el canvas como
// textura a un segundo contexto WebGL2 (el de la cinta, 1080 × 810, encima) y pinta el paso VHS. Cada cuadro detiene
// el render (delayRender) hasta que la cinta pinte ese mismo cuadro.
import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { continueRender, delayRender } from 'remotion';
import { _roots } from '@react-three/fiber';
import { crearMotor, type Motor, uniformesCinta } from './vhs';
import type { ConfigCinta } from './config';

type Estado = { cuadro: number; t: number; ganancia: number; config: ConfigCinta };

export const PasoVHS: React.FC<{
  children: React.ReactNode;
  ancho3d: number;
  alto3d: number;
  anchoCuadro: number;
  altoCuadro: number;
  cuadro: number;
  t: number;
  ganancia: number;
  config: ConfigCinta;
}> = ({ children, ancho3d, alto3d, anchoCuadro, altoCuadro, cuadro, t, ganancia, config }) => {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const canvas3d = useRef<HTMLCanvasElement | null>(null);
  const motor = useRef<Motor | null>(null);
  const estado = useRef<Estado>({ cuadro, t, ganancia, config });
  const pintado = useRef(-1);
  const pendiente = useRef<{ h: number; cuadro: number } | null>(null);

  // Las props de este cuadro quedan listas antes de que el 3D avance (puede avanzar antes o después de los efectos de
  // aquí: se cubren los dos órdenes).
  estado.current = { cuadro, t, ganancia, config };

  const pintar = useCallback(() => {
    const m = motor.current;
    const cv = canvas3d.current;
    if (!m || !cv) return;
    const e = estado.current;
    m.pintar(cv, uniformesCinta(e.t, e.ganancia, e.config));
    pintado.current = e.cuadro;
    const p = pendiente.current;
    if (p && p.cuadro === e.cuadro) {
      pendiente.current = null;
      continueRender(p.h);
    }
  }, []);

  // Enganche (una vez): esperar al canvas del 3D y a su raíz de R3F.
  useEffect(() => {
    let vivo = true;
    let quitar: (() => void) | null = null;
    let espera: ReturnType<typeof setTimeout> | null = null;
    let hEnganche: number | null = delayRender('Paso VHS: enganche con el canvas 3D');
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
      // El 3D ya pudo pintarse antes del enganche: se repinta este cuadro (es determinista) para que la cinta lo tome.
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

  // Cada cuadro: esperar a que la cinta lo pinte.
  useLayoutEffect(() => {
    if (pintado.current === cuadro) return;
    const h = delayRender(`Paso VHS: cuadro ${cuadro}`);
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
