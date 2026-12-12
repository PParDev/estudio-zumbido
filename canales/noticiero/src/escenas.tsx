import React from 'react';
import mexico from '../public/mexico.geo.json';
import world from '../public/world.geo.json';
import {Mascota,ink,cream,mint,coral} from './Mascota';
import {enter,mix,squash,walk} from './movimiento';
type Geometry={type:string;coordinates:unknown};
function geometryPath(g:Geometry,project:(p:number[])=>number[]){const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates;return (polygons as number[][][][]).map(poly=>poly.map(ring=>ring.map((p,i)=>(i?'L':'M')+project(p).map(n=>n.toFixed(2)).join(' ')).join(' ')+'Z').join(' ')).join(' ');}
const projectMX=(p:number[])=>[(p[0]+118)*24,(33-p[1])*27];
const mx=geometryPath(mexico.geometry as Geometry,projectMX);
const wp=(world.features as {geometry:Geometry}[]).map(f=>geometryPath(f.geometry,p=>[(p[0]+180)*2,(90-p[1])*2])).join(' ');
const point=projectMX([-93.598,16.475]);
const Text:React.FC<{x:number;y:number;size?:number;fill?:string;weight?:number;anchor?:'middle'|'start'|'end';children:React.ReactNode}>=({x,y,size=32,fill=ink,weight=600,anchor='start',children})=><text x={x} y={y} fill={fill} fontSize={size} fontWeight={weight} textAnchor={anchor} fontFamily="Segoe UI, Arial, sans-serif">{children}</text>;
const Label:React.FC<{x:number;y:number;children:React.ReactNode;dark?:boolean}>=({x,y,children,dark})=><g transform={'translate('+x+' '+y+')'}><rect width={Math.max(245,String(children).length*13+42)} height="48" rx="24" fill={dark?ink:'#e6e7da'}/><Text x={Math.max(245,String(children).length*13+42)/2} y={32} size={23} anchor="middle" fill={dark?cream:ink}>{children}</Text></g>;
const Stage:React.FC<{children:React.ReactNode;dark?:boolean}>=({children,dark})=><g><defs><clipPath id="stageClip"><rect x="60" y="20" width="920" height="1010" rx="44"/></clipPath></defs><g clipPath="url(#stageClip)"><rect x="60" y="20" width="920" height="1010" rx="44" fill={dark?ink:'url(#paper)'}/><path d="M 88 865 H 950" stroke={dark?'#657574':'#d0d5c5'} strokeWidth="2"/>{children}</g></g>;
function Pin({x,y,t}:{x:number;y:number;t:number}){return <g transform={'translate('+x+' '+y+')'}><circle r={22+8*Math.sin(t*3)} fill={coral} opacity=".12"/><path d="M 0 0 C -43 -47 -34 -81 0 -81 C 34 -81 43 -47 0 0 Z" fill={coral} stroke={cream} strokeWidth="5"/><circle cy="-51" r="10" fill={cream}/></g>;}
const Check:React.FC<{x:number;y:number;s?:number;color?:string}>=({x,y,s=1,color=mint})=><path d="M -25 0 L -5 20 L 31 -23" transform={'translate('+x+' '+y+') scale('+s+')'} stroke={color} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none"/>;
const Paper:React.FC<{x:number;y:number;angle?:number;title:string;small?:boolean;check?:boolean}>=({x,y,angle=0,title,small,check})=><g transform={'translate('+x+' '+y+') rotate('+angle+') scale('+(small?.72:1)+')'}><rect x="-116" y="-155" width="232" height="310" rx="15" fill="#10262a" opacity=".12" transform="translate(9 12)"/><rect x="-116" y="-155" width="232" height="310" rx="15" fill={cream} stroke="#c5cebf" strokeWidth="3"/><rect x="-90" y="-123" width="60" height="9" rx="4.5" fill={mint}/><Text x={-90} y={-74} size={24}>{title}</Text><path d="M -89 -33 H 83 M -89 -4 H 69 M -89 25 H 83 M -89 54 H 30" stroke="#bcc8bb" strokeWidth="9" strokeLinecap="round"/>{check&&<Check x={55} y={110} s={.65}/>}</g>;
const Globe:React.FC<{x:number;y:number;r?:number;phase:number}>=({x,y,r=185,phase})=><g transform={'translate('+x+' '+y+')'}><defs><clipPath id="globeClip"><circle r={r}/></clipPath></defs><circle r={r+10} fill={ink} opacity=".1" transform="translate(7 14)"/><g clipPath="url(#globeClip)"><circle r={r} fill="#b5d6cb"/><g transform={'translate('+(-r*2+phase*15)+' '+(-r)+') scale('+(r/180)+')'}><path d={wp} fill="#4c7a6e" stroke="#b5d6cb" strokeWidth=".5"/></g>{[-.5,0,.5].map(p=><ellipse key={p} cx="0" cy={r*p} rx={r*Math.sqrt(1-p*p)} ry={r*.09} fill="none" stroke="#f6f1e8" opacity=".3" strokeWidth="2"/>)}<ellipse rx={r*.42} ry={r} fill="none" stroke={cream} strokeWidth="2" opacity=".25"/></g><circle r={r} fill="none" stroke="#356357" strokeWidth="4"/></g>;
export const Mexico:React.FC<{t:number}>=({t})=>{
 if(t<3.6){const a=enter(t,0,.45);return <Stage>
 <Label x={100} y={60}>MÉXICO · 30 NOV</Label>
 <g transform={'translate(0 '+mix(60,0,a)+')'}><Text x={400} y={466} size={282} anchor="middle">6.8</Text><Text x={400} y={536} size={34} anchor="middle">MAGNITUD · CHIAPAS</Text></g>
 <g transform="translate(145 616) scale(.29)"><path d={mx} fill="#b4cfb6" stroke="#587e70" strokeWidth="5"/><Pin x={point[0]} y={point[1]} t={t}/></g>
 <Mascota t={t} x={779} y={600} s={.48} clipboard handR={{x:-180,y:90}}/>
 <Text x={110} y={938} size={29}>Registro del 30 de noviembre</Text><Text x={110} y={978} size={24} fill="#65766d">Magnitud y hora contrastadas en fuentes científicas.</Text>
 </Stage>;}
 if(t<12){const zoom=mix(1.12,1,enter(t,3.6,.7));return <Stage>
 <Label x={100} y={60}>MÉXICO · 30 NOV</Label>
 <g transform={'translate(120 265) scale('+zoom+')'}><path d={mx} fill="#aec9af" stroke="#587e70" strokeWidth="3" strokeLinejoin="round"/><Pin x={point[0]} y={point[1]} t={t}/><path d={'M '+(point[0]+22)+' '+(point[1]-40)+' L 650 440'} stroke={coral} strokeWidth="2"/><Text x={650} y={475} size={28} anchor="middle">CHIAPAS</Text></g>
 <g transform={'translate(123 '+mix(240,205,enter(t,3.6))+')'} opacity={enter(t,0,.4)}><Text x={0} y={0} size={77}>6.8</Text><Text x={5} y={37} size={24}>MAGNITUD</Text></g>
 <Mascota t={t} x={280} y={600} s={.48} clipboard handR={{x:-145,y:60}}/>
 <Text x={110} y={936} size={28}>Localización del origen · USGS</Text><Text x={110} y={979} size={23} fill="#65766d">Mapa ilustrativo. No representa intensidad ni daños.</Text>
 </Stage>;}
 if(t<21){const q=t-12,a=enter(q,0),hand=enter(q,.5,1);return <Stage>
 <Label x={100} y={60}>HORA DEL REGISTRO</Label>
 <g transform={'translate('+mix(-400,392,a)+' 395)'}>
 <circle cx="8" cy="15" r="220" fill="#192f30" opacity=".12"/><circle r="220" fill={cream} stroke={ink} strokeWidth="12"/>
 {Array.from({length:12},(_,i)=><path key={i} d="M 0 -183 L 0 -166" transform={'rotate('+i*30+')'} stroke={ink} strokeWidth="6" strokeLinecap="round"/>)}
 <path d="M 0 0 L 0 -119" stroke={ink} strokeWidth="12" strokeLinecap="round" transform={'rotate('+mix(0,228,hand)+')'}/>
 <path d="M 0 0 L 0 -165" stroke={coral} strokeWidth="8" strokeLinecap="round" transform={'rotate('+mix(0,216,hand)+')'}/><circle r="14" fill={ink}/>
 <Text x={0} y={310} size={65} anchor="middle">07:36</Text><Text x={0} y={356} size={28} anchor="middle">Hora del centro de México</Text>
 </g>
 <Mascota t={t} x={800} y={600} s={.48} clipboard handR={{x:-215,y:120}}/>
 <Text x={110} y={933} size={28}>30 NOV 2026 · 13:36 UTC</Text><Text x={110} y={978} size={24} fill="#65766d">Los parámetros pueden actualizarse.</Text>
 </Stage>;}
 if(t<29){const q=t-21;return <Stage>
 <Label x={100} y={60}>DATOS CON CONTEXTO</Label>
 <g transform={'translate('+mix(-340,325,enter(q,0))+' 344) rotate('+mix(-20,-5,enter(q,0))+')'}><rect x="-190" y="-130" width="380" height="260" rx="26" fill={ink}/><Text x={0} y={-46} size={27} anchor="middle" fill={cream}>MAGNITUD</Text><Text x={0} y={77} size={127} anchor="middle" fill={cream}>6.8</Text></g>
 <g opacity={enter(q,.6)}><Text x={710} y={347} size={130} anchor="middle" fill={coral}>≠</Text><Text x={700} y={429} size={34} anchor="middle">BALANCE</Text><Text x={700} y={472} size={34} anchor="middle">DE DAÑOS</Text></g>
 <Paper x={300} y={715} title="FUENTE" small angle={-6}/>
 <Mascota t={t} x={690} y={600} s={.48} clipboard handR={{x:-180,y:270}}/>
 <Text x={110} y={938} size={29}>Sin cifras sin corroborar</Text><Text x={110} y={978} size={23} fill="#65766d">Este corte no ofrece un balance de víctimas o daños.</Text>
 </Stage>;}
 const q=t-29;return <Stage><Label x={100} y={60}>CONSULTA FUENTES</Label>
 <g transform={'translate('+mix(-400,340,enter(q,0))+' 425) rotate(-4)'}><rect x="-180" y="-235" width="360" height="470" rx="30" fill={ink}/><rect x="-157" y="-192" width="314" height="376" rx="13" fill={cream}/><circle cy="213" r="10" fill="#687c77"/><Text x={0} y={-133} size={27} anchor="middle">AUTORIDADES</Text><Text x={0} y={-95} size={27} anchor="middle">LOCALES</Text><path d="M -103 -35 H 104 M -103 2 H 72 M -103 40 H 104" stroke="#b8c9bb" strokeWidth="12" strokeLinecap="round"/><rect x="-104" y="88" width="208" height="52" rx="26" fill="#b4d4c7"/><Text x={0} y={122} size={23} anchor="middle">FECHA Y HORA</Text></g>
 <Mascota t={t} x={744} y={600} s={.48} clipboard handR={{x:-220,y:60}}/>
 <Text x={110} y={937} size={28}>Información fechada y verificable</Text><Text x={110} y={978} size={24} fill="#65766d">Las indicaciones de seguridad: con la autoridad local.</Text>
 </Stage>;
};
export const Climate:React.FC<{t:number}>=({t})=>{
 const q=t-36; const stampMove=-45*enter(q,14,.16)+50*enter(q,14.16,.12)-5*enter(q,14.28,.2)+squash(q,14.28)*7;
 if(q<5.5)return <Stage dark><Label x={100} y={60} dark>BALANCE · 23 NOV</Label><Globe x={525} y={396} r={238} phase={q}/><g transform={'translate(0 '+mix(90,0,enter(q,.3))+')'}><rect x="120" y="703" width="800" height="58" rx="29" fill="#a8bdad"/><rect x="165" y="754" width="21" height="108" rx="10" fill="#839a8c"/><rect x="852" y="754" width="21" height="108" rx="10" fill="#839a8c"/><Paper x={302} y={626} title="ACUERDOS" small angle={-12} check/><Paper x={734} y={626} title="PENDIENTES" small angle={12}/></g><Text x={110} y={943} size={30} fill={cream}>Antalya, Türkiye · COP31</Text><Text x={110} y={984} size={24} fill="#c3d4ca">Balance de ONU Cambio Climático</Text></Stage>;
 const r=q-5.5,progress=enter(r,.1,1.1);
 return <Stage>
 <Label x={100} y={60}>ACUERDOS + PENDIENTES</Label>
 <g transform={'translate(305 '+mix(-260,350,progress)+') rotate('+mix(-12,-5,progress)+')'}><Paper x={0} y={0} title="TRANSICIÓN" check/><Text x={0} y={-40} size={24} anchor="middle">JUSTA</Text></g>
 <g transform={'translate('+mix(1180,744,enter(r,.4))+' 350) rotate(5)'}><Paper x={0} y={0} title="DECISIÓN"/><Text x={0} y={-40} size={24} anchor="middle">GENERAL</Text><rect x="-99" y="77" width="198" height="49" rx="5" fill="#e5b968"/><Text x={0} y={110} size={24} anchor="middle">PENDIENTE</Text></g>
 <path d="M 133 570 H 918" stroke="#aab8a8" strokeWidth="15" strokeLinecap="round"/>
 <Mascota t={t} x={520} y={640} s={.4} face={q>14?'curious':'neutral'} handR={q>14?{x:260,y:200+stampMove/.4}:{x:180,y:300}}/>
 {q>14&&<g transform={'translate(624 '+(742+stampMove)+') rotate('+(-8+squash(q,14.28)*5)+')'}><path d="M 0 20 V -37" stroke={ink} strokeWidth="24" strokeLinecap="round"/><rect x="-60" y="9" width="120" height="41" rx="8" fill={ink}/><Text x={0} y={86} size={23} anchor="middle">¿TODO?</Text></g>}
 <Text x={110} y={943} size={28}>{q>14?'La palomita completa todavía espera.':'Avances parciales; decisión general sin acuerdo.'}</Text><Text x={110} y={982} size={23} fill="#65766d">{q>14?'COMENTARIO · Sobre el proceso negociador.':'No equivale a ausencia de todos los acuerdos.'}</Text>
 </Stage>;
};
const Cart:React.FC<{x:number;y:number;scale:number;t:number}>=({x,y,scale,t})=><g transform={'translate('+x+' '+y+') scale('+scale+')'}><path d="M 0 0 H 22 L 58 144 H 243 M 58 144 L 44 161 H 241" fill="none" stroke={ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/><path d="M 25 15 H 270 L 240 127 H 54 Z" fill="#d6e5d9" fillOpacity=".8" stroke="#5f8878" strokeWidth="6"/>{[100,161,218].map(x=><path key={x} d={'M '+x+' 25 L '+(x-15)+' 117'} stroke="#89aa98" strokeWidth="4"/>)}<path d="M 43 69 H 254" stroke="#89aa98" strokeWidth="4"/>{[82,229].map(x=><g key={x} transform={'translate('+x+' 186) rotate('+t*140+')'}><circle r="14" fill={ink}/><path d="M -7 0 H 7 M 0 -7 V 7" stroke="#899a8f" strokeWidth="3"/></g>)}<path d="M 76 -3 L 184 -3 L 184 49 L 76 49 Z" fill="#d6ae6d" stroke="#ba8b47" strokeWidth="3"/><path d="M 130 -3 V 49" stroke="#edcb8c" strokeWidth="13"/></g>;
const Box:React.FC<{x:number;y:number;label:string;rotation?:number}>=({x,y,label,rotation=0})=><g transform={'translate('+x+' '+y+') rotate('+rotation+')'}><path d="M -125 -85 H 99 L 125 -62 V 91 H -125 Z" fill="#dbb578" stroke="#b88d52" strokeWidth="3"/><path d="M -125 -85 L -96 -107 H 125 L 99 -85 Z M 99 -85 L 125 -107 V 91 L 99 114 V -85" fill="#b98b4f"/><path d="M -15 -85 V 91" stroke="#f0d5a5" strokeWidth="28"/><rect x="-92" y="-23" width="184" height="57" rx="4" fill={cream}/><Text x={0} y={15} size={25} anchor="middle">{label}</Text></g>;
export const Shopping:React.FC<{t:number}>=({t})=>{
 const q=t-56;
 if(q<6.2){const s=.4,w=walk(t,56.15,.95,310,440,s),sc=s*1.75;return <Stage>
 <Label x={100} y={60}>CYBER MONDAY</Label>
 <g transform={'translate(610 280) rotate('+(-9+Math.sin(q*3)*3)+')'}><path d="M -256 -103 H 180 L 260 0 L 180 103 H -256 Z" fill={coral}/><circle cx="188" r="15" fill={cream}/><Text x={-12} y={24} size={74} fill={cream} anchor="middle">OFERTA</Text><path d="M 203 0 Q 340 -70 331 -167" fill="none" stroke="#b7bca9" strokeWidth="5"/></g>
 <Mascota t={t} x={w.x} y={640} s={s} face="curious" walking={{start:56.15,duration:.95,from:310,to:440}} handR={{x:250,y:200}} handL={{x:-130,y:325}}/>
 <Cart x={w.x+250*s} y={640+200*s} scale={sc} t={q<1.1?q:1.1}/>
 <Text x={110} y={944} size={30}>Antes de correr: mira el total.</Text><Text x={110} y={984} size={24} fill="#65766d">Recomendaciones de Profeco · 26 NOV</Text>
 </Stage>;}
 if(q<13){const r=q-6.2,a=enter(r,.2,.8),b=enter(r,1.6,.6);return <Stage><Label x={100} y={60}>EL CARRITO COMPLETO</Label>
 <Box x={mix(-250,300,a)} y={330} label="PRODUCTO" rotation={mix(-20,-5,a)}/>
 <Text x={520} y={350} size={76} anchor="middle">+</Text>
 <Box x={mix(1250,750,a)} y={330} label="ENVÍO" rotation={mix(20,5,a)}/>
 <defs><clipPath id="receiptClip"><rect x="100" y="480" width="840" height="370"/></clipPath></defs><g clipPath="url(#receiptClip)"><g transform={'translate(530 '+mix(1150,671,b)+') rotate(-3)'}><path d="M -270 -105 H 270 V 136 L 243 119 L 215 136 L 187 119 L 159 136 L 131 119 L 103 136 L 75 119 L 47 136 L 19 119 L -9 136 L -37 119 L -65 136 L -93 119 L -121 136 L -149 119 L -177 136 L -205 119 L -233 136 L -270 119 Z" fill={cream} stroke="#adbcaa" strokeWidth="3"/><Text x={0} y={-31} size={28} anchor="middle">PRECIO A REVISAR</Text><Text x={0} y={62} size={86} anchor="middle">TOTAL</Text></g></g>
 <Text x={110} y={944} size={30}>Producto + envío = total</Text><Text x={110} y={984} size={24} fill="#65766d">Compara precios y consulta devoluciones.</Text>
 </Stage>;}
 const r=q-13;return <Stage><Label x={100} y={60}>QUE DECIDA TU BILLETERA</Label>
 <g transform={'translate(342 '+mix(190,280,enter(r,0))+') rotate(-5)'}><rect x="-195" y="-95" width="390" height="195" rx="18" fill={coral}/><Text x={0} y={24} size={58} fill={cream} anchor="middle">¡CORRE!</Text></g>
 <g transform={'translate('+mix(1200,721,enter(r,.7))+' 304) rotate(8)'}><rect x="-165" y="-91" width="330" height="182" rx="28" fill={ink}/><rect x="-15" y="-23" width="185" height="74" rx="14" fill="#59776b"/><circle cx="122" cy="14" r="10" fill="#ecbb70"/></g>
 <Mascota t={t} x={540} y={641} s={.4} face={q>16?'happy':'curious'} handR={{x:240,y:25}} handL={{x:-230,y:20}}/>
 <g transform={'translate(540 555) scale('+(.85+squash(r,.7)*.05)+')'}><rect x="-236" y="-54" width="472" height="108" rx="20" fill="#b6d8c6" stroke="#7fa18f" strokeWidth="3"/><Text x={0} y={-6} size={27} anchor="middle">MEJOR, UNA</Text><Text x={0} y={35} size={31} anchor="middle">SEGUNDA OPINIÓN</Text></g>
 <Text x={110} y={944} size={29}>El impulso no paga el envío.</Text><Text x={110} y={984} size={23} fill="#65766d">COMENTARIO · Sobre la presión del marketing.</Text>
 </Stage>;
};
export const Closing:React.FC<{t:number}>=({t})=><Stage dark><Label x={100} y={60} dark>EDICIÓN · 30 NOV 2026</Label><g transform={'translate(520 '+mix(340,304,enter(t,76))+')'}><Text x={0} y={0} size={114} fill={cream} anchor="middle">AL GRANO</Text><Text x={0} y={65} size={30} fill="#b8d3c4" anchor="middle">MÉXICO · MUNDO · BOLSILLO</Text></g><circle cx="520" cy="700" r="205" fill="#9fb9a4"/><Mascota t={t} x={520} y={640} s={.4} face="happy" handR={{x:215,y:-50+Math.sin(t*7)*15}}/><Text x={520} y={944} size={31} anchor="middle" fill={cream}>Fuentes y fecha en la descripción</Text><Text x={520} y={986} size={24} anchor="middle" fill="#b8d3c4">Ilustraciones originales · Mascota ficticia</Text></Stage>;