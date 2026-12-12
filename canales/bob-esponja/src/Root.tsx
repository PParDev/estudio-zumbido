import { Composition } from "remotion";
import { Plantilla } from "./Plantilla";
import { HojaContacto } from "./herramientas/HojaContacto";
import { Portada } from "./herramientas/Portada";
import { PortadaDifuminada } from "./herramientas/PortadaDifuminada";
import { EspatulaMalvada, duracionEspatulaMalvada } from "./videos/espatula-malvada/EspatulaMalvada";
import { Fotocopiado, duracionFotocopiado } from "./videos/fotocopiado/Fotocopiado";
import { LibritoAmarillo, duracionLibritoAmarillo } from "./videos/librito-amarillo/LibritoAmarillo";
import { Vendida, duracionVendida } from "./videos/vendida/Vendida";
import { QueComePatricio, duracionQueComePatricio } from "./videos/que-come-patricio/QueComePatricio";
import { MascotaPlancton, duracionMascotaPlancton } from "./videos/mascota-plancton/MascotaPlancton";
import { Santuario, duracionSantuario } from "./videos/santuario/Santuario";
import { Erizo, duracionErizo } from "./videos/erizo/Erizo";
import { Tiburones, duracionTiburones } from "./videos/tiburones/Tiburones";
import { Gimnasio, duracionGimnasio } from "./videos/gimnasio/Gimnasio";
import { JugueteGary, duracionJugueteGary } from "./videos/juguete-gary/JugueteGary";
import { Manchas, duracionManchas } from "./videos/manchas/Manchas";
import { Galleta, duracionGalleta } from "./videos/galleta/Galleta";
import { Perlita, duracionPerlita } from "./videos/perlita/Perlita";
import { PerlitaDifuminado, duracionPerlitaDifuminado } from "./videos/perlita/PerlitaDifuminado";
import { DienteDifuminado, duracionDienteDifuminado } from "./videos/diente/DienteDifuminado";
import { NaufragosDifuminado, duracionNaufragosDifuminado } from "./videos/naufragos/NaufragosDifuminado";
import { PesadillaArenitaDifuminado, duracionPesadillaArenitaDifuminado } from "./videos/pesadilla-arenita/PesadillaArenitaDifuminado";
import { JuegoPatricioDifuminado, duracionJuegoPatricioDifuminado } from "./videos/juego-patricio/JuegoPatricioDifuminado";
import { EjecutivoDifuminado, duracionEjecutivoDifuminado } from "./videos/ejecutivo/EjecutivoDifuminado";
import { MasUnoDifuminado, duracionMasUnoDifuminado } from "./videos/mas-uno/MasUnoDifuminado";
import { InstructorDifuminado, duracionInstructorDifuminado } from "./videos/instructor/InstructorDifuminado";
import { SesionDifuminado, duracionSesionDifuminado } from "./videos/sesion/SesionDifuminado";
import { LagunaDifuminado, duracionLagunaDifuminado } from "./videos/laguna/LagunaDifuminado";
import { DefensaDifuminado, duracionDefensaDifuminado } from "./videos/defensa/DefensaDifuminado";
import { ParachoquesDifuminado, duracionParachoquesDifuminado } from "./videos/parachoques/ParachoquesDifuminado";
import { VendidaDifuminado, duracionVendidaDifuminado } from "./videos/vendida/VendidaDifuminado";
import { TiburonesDifuminado, duracionTiburonesDifuminado } from "./videos/tiburones/TiburonesDifuminado";
import { SantuarioDifuminado, duracionSantuarioDifuminado } from "./videos/santuario/SantuarioDifuminado";
import { QueComePatricioDifuminado, duracionQueComePatricioDifuminado } from "./videos/que-come-patricio/QueComePatricioDifuminado";
import { MascotaPlanctonDifuminado, duracionMascotaPlanctonDifuminado } from "./videos/mascota-plancton/MascotaPlanctonDifuminado";
import { ManchasDifuminado, duracionManchasDifuminado } from "./videos/manchas/ManchasDifuminado";
import { LibritoAmarilloDifuminado, duracionLibritoAmarilloDifuminado } from "./videos/librito-amarillo/LibritoAmarilloDifuminado";
import { JugueteGaryDifuminado, duracionJugueteGaryDifuminado } from "./videos/juguete-gary/JugueteGaryDifuminado";
import { GimnasioDifuminado, duracionGimnasioDifuminado } from "./videos/gimnasio/GimnasioDifuminado";
import { GalletaDifuminado, duracionGalletaDifuminado } from "./videos/galleta/GalletaDifuminado";
import { FotocopiadoDifuminado, duracionFotocopiadoDifuminado } from "./videos/fotocopiado/FotocopiadoDifuminado";
import { ErizoDifuminado, duracionErizoDifuminado } from "./videos/erizo/ErizoDifuminado";
import { PerlitaNarrada, duracionPerlitaNarrada } from "./videos/perlita-narrada/PerlitaNarrada";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Boceto del formato: zona del clip + presentador en recuadro. Se reemplaza al diseñar el narrador. */}
      <Composition
        id="Plantilla"
        component={Plantilla}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Primer video: "Espátula malvada" (T9) */}
      <Composition
        id="EspatulaMalvada"
        component={EspatulaMalvada}
        durationInFrames={duracionEspatulaMalvada}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Videos del canal (T9) */}
      <Composition id="Fotocopiado" component={Fotocopiado} durationInFrames={duracionFotocopiado} fps={30} width={1080} height={1920} />
      <Composition id="LibritoAmarillo" component={LibritoAmarillo} durationInFrames={duracionLibritoAmarillo} fps={30} width={1080} height={1920} />
      <Composition id="Vendida" component={Vendida} durationInFrames={duracionVendida} fps={30} width={1080} height={1920} />
      <Composition id="QueComePatricio" component={QueComePatricio} durationInFrames={duracionQueComePatricio} fps={30} width={1080} height={1920} />
      <Composition id="MascotaPlancton" component={MascotaPlancton} durationInFrames={duracionMascotaPlancton} fps={30} width={1080} height={1920} />
      <Composition id="Santuario" component={Santuario} durationInFrames={duracionSantuario} fps={30} width={1080} height={1920} />
      <Composition id="Erizo" component={Erizo} durationInFrames={duracionErizo} fps={30} width={1080} height={1920} />
      <Composition id="Tiburones" component={Tiburones} durationInFrames={duracionTiburones} fps={30} width={1080} height={1920} />
      <Composition id="Gimnasio" component={Gimnasio} durationInFrames={duracionGimnasio} fps={30} width={1080} height={1920} />
      <Composition id="JugueteGary" component={JugueteGary} durationInFrames={duracionJugueteGary} fps={30} width={1080} height={1920} />
      <Composition id="Manchas" component={Manchas} durationInFrames={duracionManchas} fps={30} width={1080} height={1920} />
      <Composition id="Galleta" component={Galleta} durationInFrames={duracionGalleta} fps={30} width={1080} height={1920} />
      <Composition id="Perlita" component={Perlita} durationInFrames={duracionPerlita} fps={30} width={1080} height={1920} />
      <Composition id="PerlitaDifuminado" component={PerlitaDifuminado} durationInFrames={duracionPerlitaDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="DienteDifuminado" component={DienteDifuminado} durationInFrames={duracionDienteDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="NaufragosDifuminado" component={NaufragosDifuminado} durationInFrames={duracionNaufragosDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="PesadillaArenitaDifuminado" component={PesadillaArenitaDifuminado} durationInFrames={duracionPesadillaArenitaDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="JuegoPatricioDifuminado" component={JuegoPatricioDifuminado} durationInFrames={duracionJuegoPatricioDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="EjecutivoDifuminado" component={EjecutivoDifuminado} durationInFrames={duracionEjecutivoDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="MasUnoDifuminado" component={MasUnoDifuminado} durationInFrames={duracionMasUnoDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="InstructorDifuminado" component={InstructorDifuminado} durationInFrames={duracionInstructorDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="SesionDifuminado" component={SesionDifuminado} durationInFrames={duracionSesionDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="LagunaDifuminado" component={LagunaDifuminado} durationInFrames={duracionLagunaDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="DefensaDifuminado" component={DefensaDifuminado} durationInFrames={duracionDefensaDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="ParachoquesDifuminado" component={ParachoquesDifuminado} durationInFrames={duracionParachoquesDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="VendidaDifuminado" component={VendidaDifuminado} durationInFrames={duracionVendidaDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="TiburonesDifuminado" component={TiburonesDifuminado} durationInFrames={duracionTiburonesDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="SantuarioDifuminado" component={SantuarioDifuminado} durationInFrames={duracionSantuarioDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="QueComePatricioDifuminado" component={QueComePatricioDifuminado} durationInFrames={duracionQueComePatricioDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="MascotaPlanctonDifuminado" component={MascotaPlanctonDifuminado} durationInFrames={duracionMascotaPlanctonDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="ManchasDifuminado" component={ManchasDifuminado} durationInFrames={duracionManchasDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="LibritoAmarilloDifuminado" component={LibritoAmarilloDifuminado} durationInFrames={duracionLibritoAmarilloDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="JugueteGaryDifuminado" component={JugueteGaryDifuminado} durationInFrames={duracionJugueteGaryDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="GimnasioDifuminado" component={GimnasioDifuminado} durationInFrames={duracionGimnasioDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="GalletaDifuminado" component={GalletaDifuminado} durationInFrames={duracionGalletaDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="FotocopiadoDifuminado" component={FotocopiadoDifuminado} durationInFrames={duracionFotocopiadoDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="ErizoDifuminado" component={ErizoDifuminado} durationInFrames={duracionErizoDifuminado} fps={30} width={1080} height={1920} />
      <Composition id="PerlitaNarrada" component={PerlitaNarrada} durationInFrames={duracionPerlitaNarrada} fps={30} width={1080} height={1920} />
      {/* Miniatura del formato difuminado (2026-12-10) */}
      <Composition id="PortadaDifuminada" component={PortadaDifuminada} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ imagen: "imagenes/perlita/portada.jpg", arriba: "¡PERLITA, LA ABUELITA!", abajo: "…su primer trabajo" }} />
      {/* Portada vertical (miniatura) de un video: se renderiza con remotion still y --props */}
      <Composition id="Portada" component={Portada} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ imagen: "imagenes/mascota-plancton/portada.jpg", arriba: "¡PLANCTON ADOPTÓ UNA MASCOTA!", abajo: "y se la come… o casi" }} />
      {/* Herramienta interna: hoja de contacto para revisar episodios */}
      <Composition id="HojaContacto" component={HojaContacto} durationInFrames={1} fps={30} width={1288} height={928} defaultProps={{ carpeta: "imagenes/_hojas", segundos: [0] }} />
    </>
  );
};
