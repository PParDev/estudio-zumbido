// Boceto del formato del canal (sin clips reales todavía): título del dato arriba, zona del clip al centro y el
// presentador en un recuadro abajo a la izquierda, fuera de los botones de la app (derecha) y del texto de abajo.
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const FONDO = "#0B3B5C";
const ACENTO = "#FFD23F";

export const Plantilla: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame, fps, config: { damping: 14 } });
  const presentador = spring({ frame: frame - 10, fps, config: { damping: 12 } });

  return (
    <AbsoluteFill style={{ backgroundColor: FONDO, fontFamily: "sans-serif" }}>
      {/* Título del dato (debajo de la barra de la app, y > 220) */}
      <div
        style={{
          position: "absolute",
          top: 250,
          left: 80,
          right: 80,
          textAlign: "center",
          color: ACENTO,
          fontSize: 76,
          fontWeight: 900,
          lineHeight: 1.1,
          opacity: entra,
          translate: `0 ${interpolate(entra, [0, 1], [-40, 0])}px`,
        }}
      >
        DATO #1
      </div>

      {/* Zona del clip */}
      <div
        style={{
          position: "absolute",
          top: 460,
          left: 60,
          right: 60,
          height: 680,
          borderRadius: 32,
          border: `6px dashed ${ACENTO}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: 48,
          opacity: 0.8,
          scale: String(0.9 + 0.1 * entra),
        }}
      >
        Clip (2–4 s)
      </div>

      {/* Recuadro del presentador */}
      <div
        style={{
          position: "absolute",
          top: 1180,
          left: 60,
          width: 300,
          height: 300,
          borderRadius: 28,
          backgroundColor: "#13557F",
          border: `6px solid ${ACENTO}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: 36,
          textAlign: "center",
          translate: `${interpolate(presentador, [0, 1], [-400, 0])}px 0`,
        }}
      >
        Narrador
      </div>
    </AbsoluteFill>
  );
};
