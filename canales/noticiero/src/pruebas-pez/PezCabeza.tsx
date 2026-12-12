import React from 'react';
import {staticFile} from 'remotion';
export type AcabadoPez='realista'|'suavizada';
export type PosePez={apertura:number;miradaX:number;miradaY:number;inclinacion:number;parpadeo?:number;ceja?:number;desplazamientoX?:number;desplazamientoY?:number};
export const posePez:PosePez={apertura:0.42,miradaX:12,miradaY:2,inclinacion:-3} as const;
export const cabezaPez='M -314 119 C -374 15 -358 -180 -295 -284 C -232 -394 -130 -448 5 -431 C 148 -429 237 -345 286 -247 C 333 -167 335 -79 362 -7 C 385 58 367 127 327 161 C 331 232 257 316 157 330 C -45 364 -243 292 -314 119 Z';
const branquia='M -217 -202 C -337 -145 -351 46 -274 173 Q -232 258 -128 282 C -190 197 -170 80 -143 5 C -126 -70 -147 -156 -217 -202 Z';
const labioSuperior='M -26 126 C 43 92 142 47 241 39 C 307 30 352 45 369 73 C 385 99 374 123 354 131 C 334 139 311 121 273 124 C 151 128 65 157 4 157 C -20 157 -35 145 -26 126 Z';
const mandibula='M -26 149 C 72 150 210 118 343 132 C 368 145 354 184 334 203 C 304 277 245 323 148 330 C 23 347 -80 318 -133 273 C -177 237 -156 190 -100 175 Q -55 163 -26 149 Z';
const labioInferior='M -26 149 C 76 157 229 116 343 132 C 366 137 362 159 346 176 C 303 203 197 202 118 207 C 45 211 -9 200 -31 183 Q -45 166 -26 149 Z';
export const PezDefs:React.FC<{acabado:AcabadoPez;prefijo:string}>=({acabado,prefijo})=>{
 const real=acabado==='realista',id=(s:string)=>prefijo+s,ref=staticFile('pruebas-pez/referencia-'+acabado+'.png');
 return <defs>
 <radialGradient id={id('piel')} cx=".32" cy=".18" r=".88"><stop stopColor={real?'#a5a48a':'#a1a38b'}/><stop offset=".3" stopColor={real?'#767c69':'#858b73'}/><stop offset=".63" stopColor={real?'#5b6355':'#6c775f'}/><stop offset=".85" stopColor={real?'#465347':'#536650'}/><stop offset="1" stopColor="#2c4140"/></radialGradient>
 <radialGradient id={id('mejilla')} cx=".35" cy=".28" r=".86"><stop stopColor="#bbb79b"/><stop offset=".43" stopColor="#989c80"/><stop offset=".77" stopColor="#616e5a"/><stop offset="1" stopColor="#354b44"/></radialGradient>
 <radialGradient id={id('barbilla')} cx=".59" cy=".16" r=".84"><stop stopColor="#bcb79c"/><stop offset=".4" stopColor={real?'#aaa78a':'#b2af90'}/><stop offset=".76" stopColor="#7d896e"/><stop offset="1" stopColor="#3a5146"/></radialGradient>
 <linearGradient id={id('labio')} x1=".1" y1="0" x2=".3" y2="1"><stop stopColor={real?'#d1af95':'#c2ad90'}/><stop offset=".27" stopColor={real?'#b5977f':'#ad9a7d'}/><stop offset=".55" stopColor={real?'#9e806a':'#96876c'}/><stop offset=".86" stopColor="#74614f"/><stop offset="1" stopColor="#414b3e"/></linearGradient>
 <radialGradient id={id('ojo')} cx=".28" cy=".24" r=".9"><stop stopColor="#fff0d0"/><stop offset=".55" stopColor="#e8d5ac"/><stop offset="1" stopColor="#9d8e68"/></radialGradient>
 <radialGradient id={id('iris')} cx=".4" cy=".35" r=".7"><stop stopColor="#ae8040"/><stop offset=".55" stopColor="#89602a"/><stop offset=".86" stopColor="#513d24"/><stop offset="1" stopColor="#322e24"/></radialGradient>
 <linearGradient id={id('boca')} x1=".2" y1="0" x2=".5" y2="1"><stop stopColor="#0d1718"/><stop offset=".55" stopColor="#201f22"/><stop offset="1" stopColor="#443739"/></linearGradient>
 <linearGradient id={id('escama')} x1=".15" y1="0" x2=".85" y2="1"><stop stopColor="#c0ad6e" stopOpacity=".38"/><stop offset=".38" stopColor="#5d6659" stopOpacity=".08"/><stop offset="1" stopColor="#263f3c" stopOpacity=".34"/></linearGradient>
 <linearGradient id={id('manga')} x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#2e383d"/><stop offset=".48" stopColor="#17282f"/><stop offset="1" stopColor="#0e1a21"/></linearGradient>
 <radialGradient id={id('luz')} cx=".15" cy=".12" r=".9"><stop stopColor="#fff2d4" stopOpacity=".22"/><stop offset=".62" stopColor="#ece7cc" stopOpacity="0"/><stop offset="1" stopColor="#122e3b" stopOpacity=".28"/></radialGradient>
 <filter id={id('sombra')} x="-25%" y="-25%" width="160%" height="170%"><feDropShadow dx="12" dy="20" stdDeviation="17" floodColor="#051321" floodOpacity=".48"/></filter>
 <filter id={id('relieve')} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="3" dy="5" stdDeviation="4" floodColor="#27362d" floodOpacity=".47"/></filter>
 <filter id={id('grano')} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={real?.58:.26} numOctaves={real?3:2} seed="37" result="ruido"/><feColorMatrix in="ruido" type="saturate" values="0" result="gris"/><feComponentTransfer in="gris" result="mate"><feFuncA type="linear" slope={real?.16:.045}/></feComponentTransfer><feComposite in="mate" in2="SourceGraphic" operator="in" result="grano"/><feBlend in="SourceGraphic" in2="grano" mode="soft-light"/></filter>
 <pattern id={id('texturaCorona')} patternUnits="userSpaceOnUse" width="108" height="74" overflow="hidden"><image href={ref} x="-210" y="-216" width="1536" height="1024"/></pattern>
 <pattern id={id('texturaMejilla')} patternUnits="userSpaceOnUse" width="62" height="88" overflow="hidden"><image href={ref} x="-148" y="-510" width="1536" height="1024"/></pattern>
 <radialGradient id={id('volumen')} cx=".38" cy=".28" r=".67"><stop stopColor="#eee1b9" stopOpacity=".1"/><stop offset=".54" stopColor="#162d2d" stopOpacity="0"/><stop offset=".85" stopColor="#172e2c" stopOpacity=".22"/><stop offset="1" stopColor="#142c2e" stopOpacity=".54"/></radialGradient>
 <radialGradient id={id('morro')} cx=".55" cy=".16" r=".82"><stop stopColor="#d6caa5" stopOpacity=".38"/><stop offset=".5" stopColor="#a2a27f" stopOpacity=".07"/><stop offset="1" stopColor="#193c37" stopOpacity="0"/></radialGradient>
 <clipPath id={id('cabezaClip')}><path d={cabezaPez}/></clipPath>
 <clipPath id={id('coronaClip')}><path d="M -360 -470 H 340 V -205 Q 50 -235 -115 -130 Q -232 -116 -360 14 Z"/></clipPath>
 <clipPath id={id('labioClip')}><path d={labioSuperior}/></clipPath>
 </defs>;
};
const Ojo:React.FC<{prefijo:string;acabado:AcabadoPez;x:number;y:number;escala:number;nombre:string;pose:PosePez}>=({prefijo,acabado,x,y,escala,nombre,pose})=>{
 const id=(s:string)=>prefijo+s,real=acabado==='realista',clip=id('irisClip'+nombre),ocular=id('ocularClip'+nombre),blink=Math.max(0,Math.min(1,pose.parpadeo??0)),brow=pose.ceja??0,top=-26+44*blink,bottom=66-51*blink;
 return <g transform={'translate('+x+' '+y+') rotate(-7) scale('+escala+')'}>
 <ellipse rx="79" ry="90" fill="#515b4c" opacity=".65"/>
 <ellipse rx="67" ry="79" fill={'url(#'+id('mejilla')+')'} filter={'url(#'+id('relieve')+')'}/>
 <ellipse cy="1" rx="56" ry="66" fill={'url(#'+id('ojo')+')'}/>
 <defs><clipPath id={clip}><ellipse cx={pose.miradaX} cy={pose.miradaY} rx="40" ry="49"/></clipPath></defs>
 <ellipse cx={pose.miradaX} cy={pose.miradaY} rx="40" ry="49" fill={'url(#'+id('iris')+')'}/>
 <g clipPath={'url(#'+clip+')'} opacity={real?.4:.14}>
 {Array.from({length:real?52:15},(_,i)=>{const a=i*Math.PI*2/(real?52:15);return <path key={i} d={'M '+(pose.miradaX+Math.cos(a)*27)+' '+(pose.miradaY+Math.sin(a)*31)+' L '+(pose.miradaX+Math.cos(a)*42)+' '+(pose.miradaY+Math.sin(a)*51)} stroke={i%3===0?'#d2a15d':'#46391e'} strokeWidth={real?1.2:1.8}/>;})}
 </g>
 <ellipse cx={pose.miradaX+2} cy={pose.miradaY+1} rx="24" ry="31" fill="#111b1b"/>
 <g transform={brow===0?undefined:'translate(0 '+(-brow*12)+')'}><path d="M -65 -21 C -72 -96 9 -113 60 -67 Q 72 -52 68 -28 C 27 -46 -24 -37 -65 -21 Z" fill={'url(#'+id('piel')+')'} filter={'url(#'+id('relieve')+')'}/>
 <path d="M -64 -21 C -24 -39 28 -45 65 -29" stroke="#414d40" strokeWidth="4" fill="none" opacity=".52"/></g>
 <path d="M -48 49 Q 4 83 48 44" stroke="#c9bd98" strokeWidth="4" fill="none" opacity=".48"/>
 <rect x="0" y="-26" width="16" height="12" rx="3" transform="rotate(-15)" fill="#fff7df" opacity=".84"/>
 <circle cx="27" cy="18" r="3" fill="#aec0bc" opacity=".45"/>
 {blink>0&&<g>
 <defs><clipPath id={ocular}><ellipse cy="1" rx="56" ry="66"/></clipPath></defs>
 <g clipPath={'url(#'+ocular+')'}>
 <path d={'M -75 -105 H 75 V '+(top+8)+' Q 0 '+(top-8)+' -75 '+(top+8)+' Z'} fill={'url(#'+id('piel')+')'}/>
 <path d={'M -75 '+bottom+' Q 0 '+(bottom-12)+' 75 '+bottom+' V 105 H -75 Z'} fill={'url(#'+id('mejilla')+')'}/>
 <path d={'M -58 '+(bottom+3)+' Q 0 '+(bottom-9)+' 58 '+(bottom+3)} fill="none" stroke="#535d4c" strokeWidth="3" opacity=".6"/>
 </g>
 </g>}
 </g>;
};
export const PezCabeza:React.FC<{acabado:AcabadoPez;prefijo:string;pose?:PosePez}>=({acabado,prefijo,pose=posePez})=>{
 const id=(s:string)=>prefijo+s,u=(s:string)=>'url(#'+id(s)+')',real=acabado==='realista',angle=pose.apertura*27;
 const a=angle*Math.PI/180,hx=-26,hy=149,rx=hx+(353-hx)*Math.cos(a)-(144-hy)*Math.sin(a),ry=hy+(353-hx)*Math.sin(a)+(144-hy)*Math.cos(a);
 const scales=real?Array.from({length:9},(_,r)=>Array.from({length:13},(_,c)=>({x:-373+c*55+(r%2)*27,y:-449+r*40,w:31,h:22}))).flat():Array.from({length:3},(_,r)=>Array.from({length:5},(_,c)=>({x:-256+c*76+(r%2)*25,y:-399+r*57,w:48,h:31}))).flat();
 return <g transform={(pose.desplazamientoX||pose.desplazamientoY?'translate('+(pose.desplazamientoX??0)+' '+(pose.desplazamientoY??0)+') ':'')+'rotate('+pose.inclinacion+')'}>
 <path d="M -214 196 Q -245 354 -220 458 Q -70 495 95 458 Q 77 350 149 272 Z" fill={u('manga')} filter={u('sombra')}/>
 <path d="M -191 325 Q -46 354 71 314 M -196 369 Q -49 401 70 366 M -200 419 Q -73 444 73 410" stroke="#566066" strokeWidth="12" fill="none" opacity=".14" strokeLinecap="round"/>
 <g filter={u('sombra')}>
 <Ojo prefijo={prefijo} acabado={acabado} x={297} y={-174} escala={.31} nombre="lejano" pose={pose}/>
 <path d={cabezaPez} fill={u('piel')} filter={u('grano')}/>
 <g clipPath={u('cabezaClip')}>
 <rect x="-380" y="-460" width="790" height="850" fill={u('texturaCorona')} opacity={real?.11:.025}/>
 <g clipPath={u('coronaClip')}>
 {scales.map((s,i)=><g key={i} transform={'translate('+s.x+' '+s.y+') rotate(-9)'}><path d={'M '+(-s.w)+' 0 Q 0 '+(-s.h)+' '+s.w+' 0 Q '+(s.w*.7)+' '+(s.h*1.18)+' 0 '+(s.h*1.38)+' Q '+(-s.w*.7)+' '+(s.h*1.18)+' '+(-s.w)+' 0 Z'} fill={u('escama')} stroke="#8e936e" strokeWidth={real?1.4:1.8} strokeOpacity={real?.18:.19}/><path d={'M '+(-s.w*.82)+' '+(s.h*.34)+' Q 0 '+(s.h*1.77)+' '+(s.w*.83)+' '+(s.h*.3)} stroke="#c5b988" strokeOpacity={real?.12:.13} strokeWidth="1.3" fill="none"/></g>)}
 </g>
 <path d="M -322 39 Q -244 196 -87 212 Q 11 225 57 312 L -86 358 L -337 222 Z" fill={u('mejilla')} opacity=".47"/>
 <path d={cabezaPez} fill={u('luz')}/><path d={cabezaPez} fill={u('volumen')}/>
 </g>
 <path d={branquia} fill={u('mejilla')} filter={u('grano')}/>
 <path d="M -212 -188 C -307 -114 -320 62 -244 176 Q -203 237 -134 270" stroke="#dee0c5" strokeWidth="4" opacity={real?.19:.12} fill="none" strokeLinecap="round"/>
 <path d="M -135 5 C -169 87 -179 197 -127 278" stroke="#3b514a" strokeWidth="4" fill="none" opacity=".28" strokeLinecap="round"/>
 <Ojo prefijo={prefijo} acabado={acabado} x={-43} y={-101} escala={1} nombre="principal" pose={pose}/>
 <path d="M 50 -74 C 127 -119 264 -118 322 -22 Q 349 17 353 65 Q 236 35 104 93 Q 47 9 50 -74 Z" fill={u('morro')}/>
 <path d={'M -26 149 Q 158 104 359 107 L '+rx+' '+ry+' Q 145 288 -50 194 Z'} fill={u('boca')}/>
 <g transform={'translate('+hx+' '+hy+') rotate('+angle+') translate('+(-hx)+' '+(-hy)+')'}>
 <path d={mandibula} fill={u('barbilla')} filter={u('grano')}/>
 <path d={mandibula} fill={u('texturaMejilla')} opacity={real?.07:.018}/>
 <path d="M -19 157 Q 170 140 343 140 Q 286 190 75 196 Q 8 194 -19 157 Z" fill="#483a39" opacity=".9"/>
 <path d={labioInferior} fill={u('labio')}/>
 <path d="M -20 169 Q 128 203 344 150" stroke="#d4b69c" strokeWidth={real?3:2} opacity={real?.3:.17} fill="none" strokeLinecap="round"/>
 <path d="M -93 248 Q 98 341 282 237" stroke="#e1d3b6" strokeWidth="8" strokeLinecap="round" opacity={real?.11:.07} fill="none"/>
 </g>
 <path d={labioSuperior} fill={u('labio')} filter={u('grano')}/>
 <g clipPath={u('labioClip')} opacity={real?.33:0}>
 {Array.from({length:37},(_,i)=>{const x=9+i*9,y=132-x*.2;return <path key={i} d={'M '+x+' '+(y-20)+' q -3 8 1 18 t 1 13'} stroke={i%3===0?'#dcc0a2':'#6b5c4e'} strokeWidth={i%3===0?1.3:.9} fill="none"/>;})}
 </g>
 <path d="M -14 128 C 76 91 208 50 299 55 Q 335 56 351 75" stroke="#ddc2a3" strokeWidth={real?3:2} strokeLinecap="round" opacity={real?.35:.19} fill="none"/>
 <path d="M -8 152 Q 150 110 282 120 Q 328 119 349 128" stroke="#504d40" strokeWidth="4" strokeLinecap="round" opacity=".65" fill="none"/>
 <path d="M -37 141 Q -62 153 -63 180" stroke="#4e5a4e" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".5"/>
 </g>
 </g>;
};
