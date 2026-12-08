import { Composition } from "remotion";
import { HojaContacto } from "./herramientas/HojaContacto";
import { PayasoDeepWeb, duracionPayasoDeepWeb } from "./videos/payaso-deep-web/PayasoDeepWeb";
import { PayasoMasAudio, duracionPayasoMasAudio } from "./videos/payaso-mas-audio/PayasoMasAudio";
import { PayasoSixSeven, duracionPayasoSixSeven } from "./videos/payaso-six-seven/PayasoSixSeven";
import { EspiamosPayaso, duracionEspiamosPayaso } from "./videos/espiamos-payaso/EspiamosPayaso";
import { HijaMuneca, duracionHijaMuneca } from "./videos/hija-muneca/HijaMuneca";
import { SixSevenLulu, duracionSixSevenLulu } from "./videos/six-seven-lulu/SixSevenLulu";
import { EscondemosMaestra, duracionEscondemosMaestra } from "./videos/escondemos-maestra/EscondemosMaestra";
import { VivirMiniatura, duracionVivirMiniatura } from "./videos/vivir-miniatura/VivirMiniatura";
import { SiLoEncuentras, duracionSiLoEncuentras } from "./videos/si-lo-encuentras/SiLoEncuentras";
import { ComidasExtranas, duracionComidasExtranas } from "./videos/comidas-extranas/ComidasExtranas";
import { CarcelCarton, duracionCarcelCarton } from "./videos/carcel-carton/CarcelCarton";
import { CasaRodante, duracionCasaRodante } from "./videos/casa-rodante/CasaRodante";
import { MinecraftReal, duracionMinecraftReal } from "./videos/minecraft-real/MinecraftReal";
import { ColegioCarton, duracionColegioCarton } from "./videos/colegio-carton/ColegioCarton";
import { CasaAgua, duracionCasaAgua } from "./videos/casa-agua/CasaAgua";
import { AutoComida, duracionAutoComida } from "./videos/auto-comida/AutoComida";
import { UnColor, duracionUnColor } from "./videos/un-color/UnColor";
import { ArtePastel, duracionArtePastel } from "./videos/arte-pastel/ArtePastel";
import { ProductosVirales, duracionProductosVirales } from "./videos/productos-virales/ProductosVirales";
import { Acampando, duracionAcampando } from "./videos/acampando/Acampando";
import { MezclaBebidas, duracionMezclaBebidas } from "./videos/mezcla-bebidas/MezclaBebidas";
import { CasaMiniatura, duracionCasaMiniatura } from "./videos/casa-miniatura/CasaMiniatura";
import { EnElAuto, duracionEnElAuto } from "./videos/en-el-auto/EnElAuto";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Resúmenes narrados (vertical 1080x1920) */}
      <Composition id="PayasoDeepWeb" component={PayasoDeepWeb} durationInFrames={duracionPayasoDeepWeb} fps={30} width={1080} height={1920} />
      {/* Misma historia con más audio original (2026-12-05) */}
      <Composition id="PayasoMasAudio" component={PayasoMasAudio} durationInFrames={duracionPayasoMasAudio} fps={30} width={1080} height={1920} />
      <Composition id="PayasoSixSeven" component={PayasoSixSeven} durationInFrames={duracionPayasoSixSeven} fps={30} width={1080} height={1920} />
      <Composition id="EspiamosPayaso" component={EspiamosPayaso} durationInFrames={duracionEspiamosPayaso} fps={30} width={1080} height={1920} />
      <Composition id="HijaMuneca" component={HijaMuneca} durationInFrames={duracionHijaMuneca} fps={30} width={1080} height={1920} />
      <Composition id="SixSevenLulu" component={SixSevenLulu} durationInFrames={duracionSixSevenLulu} fps={30} width={1080} height={1920} />
      <Composition id="EscondemosMaestra" component={EscondemosMaestra} durationInFrames={duracionEscondemosMaestra} fps={30} width={1080} height={1920} />
      <Composition id="VivirMiniatura" component={VivirMiniatura} durationInFrames={duracionVivirMiniatura} fps={30} width={1080} height={1920} />
      <Composition id="SiLoEncuentras" component={SiLoEncuentras} durationInFrames={duracionSiLoEncuentras} fps={30} width={1080} height={1920} />
      <Composition id="ComidasExtranas" component={ComidasExtranas} durationInFrames={duracionComidasExtranas} fps={30} width={1080} height={1920} />
      <Composition id="CarcelCarton" component={CarcelCarton} durationInFrames={duracionCarcelCarton} fps={30} width={1080} height={1920} />
      <Composition id="CasaRodante" component={CasaRodante} durationInFrames={duracionCasaRodante} fps={30} width={1080} height={1920} />
      <Composition id="MinecraftReal" component={MinecraftReal} durationInFrames={duracionMinecraftReal} fps={30} width={1080} height={1920} />
      <Composition id="ColegioCarton" component={ColegioCarton} durationInFrames={duracionColegioCarton} fps={30} width={1080} height={1920} />
      <Composition id="CasaAgua" component={CasaAgua} durationInFrames={duracionCasaAgua} fps={30} width={1080} height={1920} />
      <Composition id="AutoComida" component={AutoComida} durationInFrames={duracionAutoComida} fps={30} width={1080} height={1920} />
      <Composition id="UnColor" component={UnColor} durationInFrames={duracionUnColor} fps={30} width={1080} height={1920} />
      <Composition id="ArtePastel" component={ArtePastel} durationInFrames={duracionArtePastel} fps={30} width={1080} height={1920} />
      <Composition id="ProductosVirales" component={ProductosVirales} durationInFrames={duracionProductosVirales} fps={30} width={1080} height={1920} />
      <Composition id="Acampando" component={Acampando} durationInFrames={duracionAcampando} fps={30} width={1080} height={1920} />
      <Composition id="MezclaBebidas" component={MezclaBebidas} durationInFrames={duracionMezclaBebidas} fps={30} width={1080} height={1920} />
      <Composition id="CasaMiniatura" component={CasaMiniatura} durationInFrames={duracionCasaMiniatura} fps={30} width={1080} height={1920} />
      <Composition id="EnElAuto" component={EnElAuto} durationInFrames={duracionEnElAuto} fps={30} width={1080} height={1920} />
      {/* Herramienta interna: hoja de contacto para recorrer un video original */}
      <Composition id="HojaContacto" component={HojaContacto} durationInFrames={1} fps={30} width={1288} height={928} defaultProps={{ carpeta: "imagenes/_hojas", segundos: [0] }} />
    </>
  );
};
