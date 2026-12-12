import React from 'react';
import {AbsoluteFill,Composition,Img,staticFile} from 'remotion';
import {FramePez,PezImagenRoot} from '../pruebas-pez/FramePez';
import {catalogo,Propuesta} from './catalogo';
const Personaje:React.FC<{propuesta:Propuesta;prefijo:string}>=({propuesta,prefijo})=> <g filter={'url(#'+prefijo+'sombra)'}>
 <image href={staticFile(propuesta.imagen)} x="-350" y="-550" width="700" height="933.3333333333" preserveAspectRatio="xMidYMax meet"/>
 </g>;
const PropuestaFrame:React.FC<{propuesta:Propuesta;prefijo?:string}>=({propuesta,prefijo='catalogo-'+propuesta.id+'-'})=> <AbsoluteFill style={{fontFamily:'Segoe UI,Arial',background:'#0e293d'}}>
 <FramePez acabado="suavizada" prefijo={prefijo}><Personaje propuesta={propuesta} prefijo={prefijo}/></FramePez>
 <Img src={staticFile(propuesta.imagen)} style={{position:'absolute',width:1,height:1,opacity:0}}/>
 <div style={{position:'absolute',left:72,top:231,color:'#f0e5cf',fontSize:30,fontWeight:650,letterSpacing:1.6}}>{String(propuesta.numero).padStart(2,'0')} / {propuesta.nombre.toUpperCase()}</div>
 <div style={{position:'absolute',left:72,top:279,color:'#d2c3ac',fontSize:24,letterSpacing:.3}}>{propuesta.gesto}</div>
 </AbsoluteFill>;
const Lamina:React.FC<{pagina:1|2}>=({pagina})=>{
 const items=catalogo.slice((pagina-1)*5,pagina*5),start=pagina===1?'01–05':'06–10';
 return <AbsoluteFill style={{background:'#eee8dc',fontFamily:'Segoe UI,Arial'}}>
 <div style={{position:'absolute',left:56,top:27,color:'#203c43',fontSize:39,fontWeight:750,letterSpacing:1}}>AL GRANO · PERSONAJES {start}</div>
 <div style={{position:'absolute',left:56,top:85,color:'#64736e',fontSize:24}}>Marionetas de apariencia física · Composición 2.5D en Remotion</div>
 {items.map((propuesta,i)=><React.Fragment key={propuesta.id}>
 <div style={{position:'absolute',left:56+i*560,top:140,width:528,height:938.6666667,overflow:'hidden',borderRadius:18,boxShadow:'0 10px 25px #0a222b2b'}}>
 <div style={{position:'absolute',width:1080,height:1920,transform:'scale(0.4888888889)',transformOrigin:'top left'}}><PropuestaFrame propuesta={propuesta} prefijo={'lamina-'+propuesta.id+'-'}/></div>
 </div>
 <div style={{position:'absolute',left:56+i*560,top:1102,width:528,color:'#203c43',fontSize:27,fontWeight:750}}>{String(propuesta.numero).padStart(2,'0')} · {propuesta.nombre}</div>
 <div style={{position:'absolute',left:56+i*560,top:1149,width:528,color:'#64736e',fontSize:23}}>{propuesta.gesto}</div>
 </React.Fragment>)}
 <div style={{position:'absolute',left:56,bottom:24,color:'#64736e',fontSize:22}}>Mismo estudio · Assets transparentes de imagegen · Propuestas estáticas de composición</div>
 </AbsoluteFill>;
};
const Lamina1:React.FC=()=> <Lamina pagina={1}/>;
const Lamina2:React.FC=()=> <Lamina pagina={2}/>;
export const PropuestasRoot:React.FC=()=> <>
 <PezImagenRoot/>
 {catalogo.map(propuesta=><Composition key={propuesta.id} id={propuesta.composicion} component={()=> <PropuestaFrame propuesta={propuesta}/>} width={1080} height={1920} fps={30} durationInFrames={1}/>)}
 <Composition id="ComparativaPersonajes1" component={Lamina1} width={2880} height={1280} fps={30} durationInFrames={1}/>
 <Composition id="ComparativaPersonajes2" component={Lamina2} width={2880} height={1280} fps={30} durationInFrames={1}/>
 </>;
