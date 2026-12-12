import React from 'react';
const gray='url(#feltCharcoal)';
const sleeve='M -95 115 C -140 150 -148 204 -141 271 C -124 367 -151 474 -143 574 Q 0 617 143 574 C 151 474 124 367 141 271 C 148 204 140 150 95 115 Z';
const head='M -168 0 C -178 -90 -119 -155 -31 -161 C 58 -174 140 -126 162 -45 C 184 24 148 103 88 147 C 38 181 -58 171 -112 127 C -158 90 -173 48 -168 0 Z';
const mask='M -145 -46 C -142 -94 -98 -121 -62 -101 Q -32 -91 -16 -69 Q 12 -113 63 -108 C 113 -102 145 -55 148 -8 L 164 77 Q 116 143 25 157 Q -73 153 -124 105 Q -165 49 -145 -46 Z';
const upperJaw='M -91 23 Q -28 -9 51 5 Q 121 9 202 53 Q 229 65 226 84 Q 215 102 184 104 L -45 95 Q -106 84 -111 55 Q -115 37 -91 23 Z';
export const TachoDefs:React.FC=()=> <defs>
 <filter id="tachoGray" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values=".7 0 0 0 .25 0 .7 0 0 .24 0 0 .7 0 .23 0 0 0 1 0"/></filter>
 <filter id="tachoCream" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values=".12 .16 .12 0 .79 .12 .16 .12 0 .72 .12 .16 .12 0 .60 0 0 0 1 0"/></filter>
 <filter id="tachoPink" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values=".2 .15 .15 0 .63 .12 .12 .12 0 .29 .12 .12 .12 0 .28 0 0 0 1 0"/></filter>
 <linearGradient id="tachoSleeveShade" x1="0" y1="0" x2="1" y2=".25"><stop stopColor="#f7f0dc" stopOpacity=".17"/><stop offset=".37" stopColor="#ffffff" stopOpacity="0"/><stop offset="1" stopColor="#10252d" stopOpacity=".3"/></linearGradient>
 <radialGradient id="tachoFaceShade" cx=".25" cy=".18" r=".9"><stop stopColor="#fff9df" stopOpacity=".25"/><stop offset=".6" stopColor="#b7a17d" stopOpacity="0"/><stop offset="1" stopColor="#968463" stopOpacity=".18"/></radialGradient>
 <radialGradient id="tachoEye" cx=".28" cy=".23" r=".85"><stop stopColor="#fffdf1"/><stop offset=".64" stopColor="#f8f0db"/><stop offset="1" stopColor="#d6cbb3"/></radialGradient>
 <linearGradient id="tachoNose" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ef9e8a"/><stop offset="1" stopColor="#ce746c"/></linearGradient>
 </defs>;
const Paw:React.FC<{x:number;y:number;angle:number}>=({x,y,angle})=><g transform={'translate('+x+' '+y+') rotate('+angle+')'} filter="url(#smallRelief)">
 <path d="M -32 17 Q -42 -11 -20 -30 Q -7 -44 5 -29 Q 24 -44 33 -22 Q 49 -14 38 7 Q 37 35 8 40 Q -21 40 -32 17 Z" fill={gray} filter="url(#tachoGray)"/>
 <ellipse cx="4" cy="5" rx="19" ry="22" fill={gray} filter="url(#tachoPink)" opacity=".9"/>
 <path d="M -17 -19 l 0 9 M 2 -25 l 0 9 M 21 -15 l -2 7" stroke="#eab0a0" strokeWidth="6" strokeLinecap="round" opacity=".8"/>
 </g>;
const Arm:React.FC<{from:{x:number;y:number};to:{x:number;y:number}}>=({from,to})=>{const d=Math.hypot(to.x-from.x,to.y-from.y),a=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI;return <g transform={'translate('+from.x+' '+from.y+') rotate('+a+')'}><rect x="-34" y="-36" width={d+68} height="72" rx="36" fill={gray} filter="url(#tachoGray)"/></g>;};
export const TachoMano:React.FC<{talking:boolean}>=({talking})=>{
 const angle=talking?25:0,rad=angle*Math.PI/180,hx=-105,hy=65;
 const lowerRight={x:hx+307*Math.cos(rad)-31*Math.sin(rad),y:hy+307*Math.sin(rad)+31*Math.cos(rad)};
 const left=talking?{x:-241,y:164}:{x:-220,y:195},right=talking?{x:241,y:143}:{x:224,y:195};
 return <g>
 <ellipse cx="4" cy="604" rx="158" ry="20" fill="#172f34" opacity=".13"/>
 <path d="M -132 460 C -245 446 -259 555 -194 571 Q -165 577 -151 552" stroke="#c78077" strokeWidth="20" fill="none" strokeLinecap="round"/>
 <path d="M -132 460 C -245 446 -259 555 -194 571" stroke="#e3a190" strokeWidth="8" fill="none" strokeLinecap="round"/>
 <g filter="url(#relief)">
 <path d={sleeve} fill={gray} filter="url(#tachoGray)"/>
 <path d={sleeve} fill="url(#tachoSleeveShade)"/>
 <path d="M -95 255 Q -113 406 -99 538 M 105 294 Q 113 430 104 546" fill="none" stroke="#e3d9c8" strokeWidth="7" strokeLinecap="round" opacity=".09"/>
 <path d="M -134 565 Q 0 599 134 565 L 139 589 Q 0 626 -139 589 Z" fill="#444d4e"/>
 <ellipse cy="593" rx="131" ry="21" fill="#283438"/>
 <path d="M -134 584 Q 0 618 134 584" stroke="#8b8b80" strokeWidth="9" fill="none" strokeLinecap="round"/>
 <path d="M -126 582 Q 0 611 126 582" stroke="#beb6a4" strokeWidth="1.7" strokeDasharray="3 6" opacity=".6" fill="none"/>
 <Arm from={{x:-119,y:244}} to={left}/>
 <Arm from={{x:119,y:238}} to={right}/>
 <Paw {...left} angle={talking?-25:-8}/><Paw {...right} angle={talking?25:12}/>
 </g>
 <g transform={'translate(0 -3) rotate('+(talking?3:-4)+')'}>
 <g filter="url(#relief)">
 <g transform="translate(-134 -149) rotate(-16)"><ellipse rx="65" ry="78" fill={gray}/><ellipse cy="5" rx="43" ry="53" fill={gray} filter="url(#tachoPink)"/><path d="M -37 18 Q -47 -29 -14 -45" stroke="#e7ab9a" strokeWidth="5" opacity=".25" fill="none" strokeLinecap="round"/></g>
 <g transform="translate(119 -172) rotate(17)"><ellipse rx="65" ry="78" fill={gray}/><ellipse cy="5" rx="43" ry="53" fill={gray} filter="url(#tachoPink)"/><path d="M -37 18 Q -47 -29 -14 -45" stroke="#e7ab9a" strokeWidth="5" opacity=".25" fill="none" strokeLinecap="round"/></g>
 <path d={head} fill={gray} filter="url(#tachoGray)"/>
 <path d={head} fill="url(#tachoSleeveShade)" opacity=".6"/>
 <path d={mask} fill={gray} filter="url(#tachoCream)"/>
 <path d={mask} fill="url(#tachoFaceShade)"/>
 
 <g transform={'translate(-105 65) rotate('+angle+')'}>
 <path d="M 0 9 Q 150 31 307 31 Q 313 55 289 71 Q 171 93 20 82 Q -10 70 -18 29 Q -9 22 0 9 Z" fill={gray} filter="url(#tachoCream)"/>
 {talking&&<path d="M 7 14 Q 151 36 301 35 Q 278 57 240 65 Q 114 74 26 50 Z" fill="#5a3035"/>}
 
 <path d="M 21 71 Q 160 94 279 67" fill="none" stroke="#d1c0a0" strokeWidth="3" opacity=".6"/>
 </g>
 {talking&&<path d={'M -105 65 Q 42 79 202 96 L '+lowerRight.x+' '+lowerRight.y+' Q -43 171 -105 65 Z'} fill="#44272b"/>}
 {talking&&<g transform={'translate(-105 65) rotate('+angle+')'}><ellipse cx="177" cy="53" rx="62" ry="17" fill="#db8f87"/></g>}
 <path d={upperJaw} fill={gray} filter="url(#tachoCream)"/>
 <path d={upperJaw} fill="url(#tachoFaceShade)" opacity=".8"/>
 <path d="M -86 89 Q 46 110 188 100" stroke="#8c7561" strokeWidth="3" fill="none" opacity={talking?.5:.75}/>
 <path d="M 191 55 Q 214 43 233 57 Q 246 68 232 80 L 218 92 Q 209 97 198 83 L 187 72 Q 182 63 191 55 Z" fill="url(#tachoNose)" stroke="#ce7e72" strokeWidth="2"/>
 <path d="M 199 58 Q 214 51 226 60" fill="none" stroke="#f8beaa" strokeWidth="4" opacity=".5" strokeLinecap="round"/>
 </g>
 <g filter="url(#smallRelief)">
 <g transform="translate(-49 -135) rotate(-4)"><ellipse rx="39" ry="47" fill="url(#tachoEye)" stroke="#d9ceb8" strokeWidth="2"/><ellipse cx={talking?9:6} cy={talking?1:5} rx="15" ry="23" fill="#253236"/><ellipse cx={talking?4:1} cy={talking?-8:-4} rx="3" ry="4" fill="#fff9df" opacity=".65"/></g>
 <g transform="translate(43 -143) rotate(4)"><ellipse rx="39" ry="47" fill="url(#tachoEye)" stroke="#d9ceb8" strokeWidth="2"/><ellipse cx={talking?9:6} cy={talking?1:5} rx="15" ry="23" fill="#253236"/><ellipse cx={talking?4:1} cy={talking?-8:-4} rx="3" ry="4" fill="#fff9df" opacity=".65"/></g>
 </g>
 </g>
 </g>;
};