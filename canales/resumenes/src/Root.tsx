import { Composition } from "remotion";
import { HojaContacto } from "./herramientas/HojaContacto";
import { Galeria } from "./miniatura/Galeria";
import { Miniatura } from "./miniatura/Miniatura";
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
import { AbriendoVirales, duracionAbriendoVirales } from "./videos/abriendo-virales/AbriendoVirales";
import { ArteArena, duracionArteArena } from "./videos/arte-arena/ArteArena";
import { Golosinas, duracionGolosinas } from "./videos/golosinas/Golosinas";
import { BunkerLego, duracionBunkerLego } from "./videos/bunker-lego/BunkerLego";
import { EnUnBarco, duracionEnUnBarco } from "./videos/en-un-barco/EnUnBarco";
import { EscolaresProhibidos, duracionEscolaresProhibidos } from "./videos/escolares-prohibidos/EscolaresProhibidos";
import { EstacionServicio, duracionEstacionServicio } from "./videos/estacion-servicio/EstacionServicio";
import { MinecraftDos, duracionMinecraftDos } from "./videos/minecraft-dos/MinecraftDos";
import { PiscinaPelotas, duracionPiscinaPelotas } from "./videos/piscina-pelotas/PiscinaPelotas";
import { Experimento, duracionExperimento } from "./videos/experimento/Experimento";
import { Isla, duracionIsla } from "./videos/isla/Isla";
import { RetosVirales, duracionRetosVirales } from "./videos/retos-virales/RetosVirales";
import { CajasNavidad, duracionCajasNavidad } from "./videos/cajas-navidad/CajasNavidad";
import { PiscinaCaliente, duracionPiscinaCaliente } from "./videos/piscina-caliente/PiscinaCaliente";
import { JuegoMesaPiscinas, duracionJuegoMesaPiscinas } from "./videos/juego-mesa-piscinas/JuegoMesaPiscinas";
import { BarcoBasura, duracionBarcoBasura } from "./videos/barco-basura/BarcoBasura";
import { Dormirse, duracionDormirse } from "./videos/dormirse/Dormirse";
import { Saltar, duracionSaltar } from "./videos/saltar/Saltar";
import { BunkerNavidad, duracionBunkerNavidad } from "./videos/bunker-navidad/BunkerNavidad";
import { Fiestas, duracionFiestas } from "./videos/fiestas/Fiestas";
import { CajasMisteriosas, duracionCajasMisteriosas } from "./videos/cajas-misteriosas/CajasMisteriosas";
import { LlegoFin, duracionLlegoFin } from "./videos/llego-fin/LlegoFin";
import { ParqueAguaPayaso, duracionParqueAguaPayaso } from "./videos/parque-agua-payaso/ParqueAguaPayaso";
import { MansionPayaso, duracionMansionPayaso } from "./videos/mansion-payaso/MansionPayaso";
import { ParquePayasa, duracionParquePayasa } from "./videos/parque-payasa/ParquePayasa";
import { CasamientoMuneca, duracionCasamientoMuneca } from "./videos/casamiento-muneca/CasamientoMuneca";
import { ParqueMuneca, duracionParqueMuneca } from "./videos/parque-muneca/ParqueMuneca";
import { PayasaFuturo, duracionPayasaFuturo } from "./videos/payasa-futuro/PayasaFuturo";
import { CortoPayasoPuerta, duracionCortoPayasoPuerta } from "./cortos/corto-payaso-puerta/CortoPayasoPuerta";
import { CortoPastelCerdo, duracionCortoPastelCerdo } from "./cortos/corto-pastel-cerdo/CortoPastelCerdo";
import { CortoMunecaCaja, duracionCortoMunecaCaja } from "./cortos/corto-muneca-caja/CortoMunecaCaja";
import { CortoCofre, duracionCortoCofre } from "./cortos/corto-cofre/CortoCofre";
import { CortoPlaystation, duracionCortoPlaystation } from "./cortos/corto-playstation/CortoPlaystation";
import { CortoTrenzador, duracionCortoTrenzador } from "./cortos/corto-trenzador/CortoTrenzador";
import { CortoCaca, duracionCortoCaca } from "./cortos/corto-caca/CortoCaca";
import { CortoHospital, duracionCortoHospital } from "./cortos/corto-hospital/CortoHospital";
import { CortoMontanaRusa, duracionCortoMontanaRusa } from "./cortos/corto-montana-rusa/CortoMontanaRusa";
import { CortoSixSevenPapa, duracionCortoSixSevenPapa } from "./cortos/corto-six-seven-papa/CortoSixSevenPapa";
import { CortoCarcelVuelta, duracionCortoCarcelVuelta } from "./cortos/corto-carcel-vuelta/CortoCarcelVuelta";
import { CortoFinFuego, duracionCortoFinFuego } from "./cortos/corto-fin-fuego/CortoFinFuego";
import { CortoCandado, duracionCortoCandado } from "./cortos/corto-candado/CortoCandado";
import { CortoMoana, duracionCortoMoana } from "./cortos/corto-moana/CortoMoana";
import { CortoPis, duracionCortoPis } from "./cortos/corto-pis/CortoPis";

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
      <Composition id="AbriendoVirales" component={AbriendoVirales} durationInFrames={duracionAbriendoVirales} fps={30} width={1080} height={1920} />
      <Composition id="ArteArena" component={ArteArena} durationInFrames={duracionArteArena} fps={30} width={1080} height={1920} />
      <Composition id="Golosinas" component={Golosinas} durationInFrames={duracionGolosinas} fps={30} width={1080} height={1920} />
      <Composition id="BunkerLego" component={BunkerLego} durationInFrames={duracionBunkerLego} fps={30} width={1080} height={1920} />
      <Composition id="EnUnBarco" component={EnUnBarco} durationInFrames={duracionEnUnBarco} fps={30} width={1080} height={1920} />
      <Composition id="EscolaresProhibidos" component={EscolaresProhibidos} durationInFrames={duracionEscolaresProhibidos} fps={30} width={1080} height={1920} />
      <Composition id="EstacionServicio" component={EstacionServicio} durationInFrames={duracionEstacionServicio} fps={30} width={1080} height={1920} />
      <Composition id="MinecraftDos" component={MinecraftDos} durationInFrames={duracionMinecraftDos} fps={30} width={1080} height={1920} />
      <Composition id="PiscinaPelotas" component={PiscinaPelotas} durationInFrames={duracionPiscinaPelotas} fps={30} width={1080} height={1920} />
      <Composition id="Experimento" component={Experimento} durationInFrames={duracionExperimento} fps={30} width={1080} height={1920} />
      <Composition id="Isla" component={Isla} durationInFrames={duracionIsla} fps={30} width={1080} height={1920} />
      <Composition id="RetosVirales" component={RetosVirales} durationInFrames={duracionRetosVirales} fps={30} width={1080} height={1920} />
      <Composition id="CajasNavidad" component={CajasNavidad} durationInFrames={duracionCajasNavidad} fps={30} width={1080} height={1920} />
      <Composition id="PiscinaCaliente" component={PiscinaCaliente} durationInFrames={duracionPiscinaCaliente} fps={30} width={1080} height={1920} />
      <Composition id="JuegoMesaPiscinas" component={JuegoMesaPiscinas} durationInFrames={duracionJuegoMesaPiscinas} fps={30} width={1080} height={1920} />
      <Composition id="BarcoBasura" component={BarcoBasura} durationInFrames={duracionBarcoBasura} fps={30} width={1080} height={1920} />
      <Composition id="Dormirse" component={Dormirse} durationInFrames={duracionDormirse} fps={30} width={1080} height={1920} />
      <Composition id="Saltar" component={Saltar} durationInFrames={duracionSaltar} fps={30} width={1080} height={1920} />
      <Composition id="BunkerNavidad" component={BunkerNavidad} durationInFrames={duracionBunkerNavidad} fps={30} width={1080} height={1920} />
      <Composition id="Fiestas" component={Fiestas} durationInFrames={duracionFiestas} fps={30} width={1080} height={1920} />
      <Composition id="CajasMisteriosas" component={CajasMisteriosas} durationInFrames={duracionCajasMisteriosas} fps={30} width={1080} height={1920} />
      <Composition id="LlegoFin" component={LlegoFin} durationInFrames={duracionLlegoFin} fps={30} width={1080} height={1920} />
      <Composition id="ParqueAguaPayaso" component={ParqueAguaPayaso} durationInFrames={duracionParqueAguaPayaso} fps={30} width={1080} height={1920} />
      <Composition id="MansionPayaso" component={MansionPayaso} durationInFrames={duracionMansionPayaso} fps={30} width={1080} height={1920} />
      <Composition id="ParquePayasa" component={ParquePayasa} durationInFrames={duracionParquePayasa} fps={30} width={1080} height={1920} />
      <Composition id="CasamientoMuneca" component={CasamientoMuneca} durationInFrames={duracionCasamientoMuneca} fps={30} width={1080} height={1920} />
      <Composition id="ParqueMuneca" component={ParqueMuneca} durationInFrames={duracionParqueMuneca} fps={30} width={1080} height={1920} />
      <Composition id="PayasaFuturo" component={PayasaFuturo} durationInFrames={duracionPayasaFuturo} fps={30} width={1080} height={1920} />
      <Composition id="CortoPayasoPuerta" component={CortoPayasoPuerta} durationInFrames={duracionCortoPayasoPuerta} fps={30} width={1080} height={1920} />
      <Composition id="CortoPastelCerdo" component={CortoPastelCerdo} durationInFrames={duracionCortoPastelCerdo} fps={30} width={1080} height={1920} />
      <Composition id="CortoMunecaCaja" component={CortoMunecaCaja} durationInFrames={duracionCortoMunecaCaja} fps={30} width={1080} height={1920} />
      <Composition id="CortoCofre" component={CortoCofre} durationInFrames={duracionCortoCofre} fps={30} width={1080} height={1920} />
      <Composition id="CortoPlaystation" component={CortoPlaystation} durationInFrames={duracionCortoPlaystation} fps={30} width={1080} height={1920} />
      <Composition id="CortoTrenzador" component={CortoTrenzador} durationInFrames={duracionCortoTrenzador} fps={30} width={1080} height={1920} />
      <Composition id="CortoCaca" component={CortoCaca} durationInFrames={duracionCortoCaca} fps={30} width={1080} height={1920} />
      <Composition id="CortoHospital" component={CortoHospital} durationInFrames={duracionCortoHospital} fps={30} width={1080} height={1920} />
      <Composition id="CortoMontanaRusa" component={CortoMontanaRusa} durationInFrames={duracionCortoMontanaRusa} fps={30} width={1080} height={1920} />
      <Composition id="CortoSixSevenPapa" component={CortoSixSevenPapa} durationInFrames={duracionCortoSixSevenPapa} fps={30} width={1080} height={1920} />
      <Composition id="CortoCarcelVuelta" component={CortoCarcelVuelta} durationInFrames={duracionCortoCarcelVuelta} fps={30} width={1080} height={1920} />
      <Composition id="CortoFinFuego" component={CortoFinFuego} durationInFrames={duracionCortoFinFuego} fps={30} width={1080} height={1920} />
      <Composition id="CortoCandado" component={CortoCandado} durationInFrames={duracionCortoCandado} fps={30} width={1080} height={1920} />
      <Composition id="CortoMoana" component={CortoMoana} durationInFrames={duracionCortoMoana} fps={30} width={1080} height={1920} />
      <Composition id="CortoPis" component={CortoPis} durationInFrames={duracionCortoPis} fps={30} width={1080} height={1920} />
      {/* Herramienta interna: hoja de contacto para recorrer un video original */}
      <Composition id="HojaContacto" component={HojaContacto} durationInFrames={1} fps={30} width={1288} height={928} defaultProps={{ carpeta: "imagenes/_hojas", segundos: [0] }} />
      <Composition id="Galeria" component={Galeria} durationInFrames={1} fps={30} width={1928} height={1288} defaultProps={{ archivos: [] }} />
      <Composition id="Miniatura" component={Miniatura} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ imagen: "imagenes/isla/f01-1.jpg", lineas: ["prueba"] }} />
    </>
  );
};
