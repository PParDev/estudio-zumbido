// Miniatura vertical (1080x1920) para Shorts/Reels: fondo difuminado de la misma toma, foto grande en tarjeta,
// texto gordo arriba y una etiqueta abajo. Con `imagen2` hace un "contra" (dos tarjetas y un VS en medio).
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { loadFont as cargarTitulo } from '@remotion/google-fonts/LilitaOne';

const { fontFamily: TITULO } = cargarTitulo();
const TINTA = '#170B2E';
const AMARILLO = '#FFD23F';
const ROSA = '#FF7AC6';

export type MiniaturaProps = {
  imagen: string; // ruta dentro de public/
  foco?: number; // 0–1: qué parte del ancho de la toma queda al centro
  imagen2?: string;
  foco2?: number;
  lineas: string[]; // texto grande, una línea por elemento
  resalta?: number; // índice de la línea que va en rosa
  colores?: string[]; // color por línea (gana sobre resalta)
  etiqueta?: string; // texto chico en la pastilla de abajo
};

const Tarjeta: React.FC<{ src: string; foco: number; top: number; alto: number; giro: number }> = ({ src, foco, top, alto, giro }) => (
  <div
    style={{
      position: 'absolute', left: 50, top, width: 980, height: alto, borderRadius: 44, overflow: 'hidden',
      border: `12px solid #fff`, boxShadow: `0 14px 0 ${TINTA}, 0 30px 60px rgba(0,0,0,0.55)`, rotate: `${giro}deg`,
    }}
  >
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${foco * 100}% 50%` }} />
  </div>
);

export const Miniatura: React.FC<MiniaturaProps> = ({ imagen, foco = 0.5, imagen2, foco2 = 0.5, lineas, resalta, colores, etiqueta }) => {
  const largo = Math.max(...lineas.map((l) => l.length));
  const tam = largo > 14 ? 128 : largo > 10 ? 150 : 178;
  return (
    <AbsoluteFill style={{ background: TINTA, overflow: 'hidden' }}>
      <Img src={staticFile(imagen)} style={{ position: 'absolute', inset: -80, width: 1240, height: 2080, objectFit: 'cover', filter: 'blur(38px) brightness(0.62) saturate(1.4)' }} />
      {imagen2 ? (
        <>
          <Tarjeta src={imagen} foco={foco} top={700} alto={540} giro={-2} />
          <Tarjeta src={imagen2} foco={foco2} top={1300} alto={540} giro={2} />
          <div
            style={{
              position: 'absolute', left: 540 - 105, top: 1270 - 105, width: 210, height: 210, borderRadius: 105, background: AMARILLO,
              border: `10px solid ${TINTA}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULO,
              fontSize: 110, color: TINTA, rotate: '-8deg', boxShadow: '0 16px 30px rgba(0,0,0,0.5)',
            }}
          >
            VS
          </div>
        </>
      ) : (
        <Tarjeta src={imagen} foco={foco} top={760} alto={900} giro={2} />
      )}
      <div style={{ position: 'absolute', left: 40, right: 40, top: imagen2 ? 120 : 150, height: imagen2 ? 540 : 580, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', rotate: '-3deg' }}>
        {lineas.map((l, i) => (
          <div
            key={i}
            style={{
              fontFamily: TITULO, fontSize: tam, lineHeight: 1.02, textAlign: 'center', textTransform: 'uppercase',
              color: colores?.[i] ?? (i === resalta ? ROSA : AMARILLO),
              WebkitTextStroke: `22px ${TINTA}`, paintOrder: 'stroke fill', textShadow: `0 14px 0 ${TINTA}, 0 22px 40px rgba(0,0,0,0.6)`,
            }}
          >
            {l}
          </div>
        ))}
      </div>
      {etiqueta ? (
        <div
          style={{
            position: 'absolute', left: 0, right: 0, bottom: imagen2 ? 30 : 110, display: 'flex', justifyContent: 'center',
          }}
        >
          <div
            style={{
              fontFamily: TITULO, fontSize: 72, color: '#fff', background: ROSA, padding: '14px 44px 20px', borderRadius: 60,
              border: `8px solid ${TINTA}`, boxShadow: `0 10px 0 ${TINTA}`, rotate: '-2deg', WebkitTextStroke: `10px ${TINTA}`, paintOrder: 'stroke fill',
            }}
          >
            {etiqueta}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
