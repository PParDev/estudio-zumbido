import React from 'react';
import {AbsoluteFill,Html5Audio,Img,staticFile,useCurrentFrame} from 'remotion';
import {pose,camera,Style} from './actuacion';
import {Materiales,ivory} from './Materiales';
import {Personaje,Hands} from './Personaje';
import {Escenario,FrenteMesa} from './Escenario';
import {Oferta,Caja,Recibo,PapelDesbordado,Total,Rayitas} from './Objetos';
export const EscenaOferta:React.FC<{style:Style}>=({style})=>{
 const frame=useCurrentFrame(),t=frame/30,p=pose(t,style),cam=camera(t),felt=style==='marioneta';
 return <AbsoluteFill style={{background:felt?'#103c45':'#1556bd'}}>
 {felt&&<Img src={staticFile('pruebas-estilos/referencia-fieltro.png')} style={{position:'absolute',width:1,height:1,opacity:0}}/>}
 <Html5Audio src={staticFile('pruebas-estilos/efectos-'+style+'.wav')}/>
 <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position:'absolute',inset:0}}>
 <Materiales style={style}/>
 <g transform={'translate(540 1000) scale('+cam.z+') translate('+(-cam.x)+' '+(-cam.y)+')'}>
 <Escenario p={p}/>
 <Personaje p={p}/>
 <Caja p={p}/>
 <Recibo p={p}/>
 <Oferta p={p}/>
 <FrenteMesa p={p}/>
 <PapelDesbordado p={p}/>
 <Total p={p}/>
 <Hands p={p}/>
 <Rayitas p={p}/>
 </g>
 <g transform="translate(64 64)"><rect width="342" height="73" rx={felt?20:4} fill={ivory}/><rect x="15" y="13" width="47" height="47" rx={felt?12:4} fill="#153e4e"/><path d="M 27 49 L 39 25 L 51 49 M 31 42 H 47" stroke={ivory} strokeWidth="4" fill="none" strokeLinecap="round"/><text x="78" y="50" fontFamily="Segoe UI,Arial" fontWeight="800" fontSize="41" fill="#173e4c">AL GRANO</text></g>
 <text x="66" y="187" fontFamily="Segoe UI,Arial" fontSize="29" fontWeight="700" letterSpacing="2" fill={ivory}>{felt?'MARIONETA DE MESA':'RECORTES POP'}</text>
 <text x="65" y="1797" fontFamily="Segoe UI,Arial" fontSize="24" fontWeight="600" letterSpacing="1" fill={felt?'#ffdab1':'#173e4c'}>ESCENA FICTICIA · PRUEBA DE ESTILO · SIN VOZ</text>
 <path d="M 64 1831 H 980" stroke={felt?'#ffcc9e':'#173e4c'} opacity=".24" strokeWidth="4"/>
 <path d={'M 64 1831 H '+(64+916*frame/449)} stroke={felt?'#ffcc9e':'#173e4c'} strokeWidth="4"/>
 </svg>
 </AbsoluteFill>;
};