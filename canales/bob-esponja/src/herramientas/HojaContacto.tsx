// Herramienta interna: hoja de contacto (cuadrícula de fotogramas) para revisar un episodio o los encuadres.
// `recorte` (0–1): oscurece los lados y deja visible esa fracción del ancho, centrada (para probar un marco vertical).
import { AbsoluteFill, Img, staticFile } from "remotion";

export type HojaProps = { carpeta: string; segundos: number[]; etiquetas?: string[]; recorte?: number; ancho?: number; alto?: number };

export const HojaContacto: React.FC<HojaProps> = ({ carpeta, segundos, etiquetas, recorte, ancho = 316, alto: altoFijo }) => {
  const alto = altoFijo ?? Math.round((ancho * 9) / 16);
  const lado = recorte ? ((1 - recorte) / 2) * ancho : 0;
  return (
    <AbsoluteFill style={{ background: "#111", display: "flex", flexWrap: "wrap", flexDirection: "row", padding: 4, gap: 4 }}>
      {segundos.map((s, i) => (
        <div key={s} style={{ position: "relative", width: ancho, height: alto }}>
          <Img src={staticFile(`${carpeta}/${String(s).padStart(4, "0")}.jpg`)} style={{ width: ancho, height: alto, objectFit: "cover" }} />
          {recorte ? (
            <>
              <div style={{ position: "absolute", left: 0, top: 0, width: lado, height: alto, background: "#000a", borderRight: "2px solid #ff0" }} />
              <div style={{ position: "absolute", right: 0, top: 0, width: lado, height: alto, background: "#000a", borderLeft: "2px solid #ff0" }} />
            </>
          ) : null}
          <div style={{ position: "absolute", top: 2, left: 2, background: "#000c", color: "#ff0", font: "bold 18px sans-serif", padding: "0 4px" }}>
            {etiquetas?.[i] ?? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
