// Herramienta interna: cuadrícula de capturas (rutas dentro de public/) con su número, para escoger la de la miniatura.
import { AbsoluteFill, Img, staticFile } from "remotion";

export const Galeria: React.FC<{ archivos: string[] }> = ({ archivos }) => (
  <AbsoluteFill style={{ background: "#111", display: "flex", flexWrap: "wrap", flexDirection: "row", padding: 4, gap: 4 }}>
    {archivos.map((a, i) => (
      <div key={a} style={{ position: "relative", width: 236, height: 133 }}>
        <Img src={staticFile(a)} style={{ width: 236, height: 133, objectFit: "cover" }} />
        <div style={{ position: "absolute", top: 2, left: 2, background: "#000c", color: "#ff0", font: "bold 20px sans-serif", padding: "0 4px" }}>{i}</div>
      </div>
    ))}
  </AbsoluteFill>
);
