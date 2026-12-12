import React from 'react';
import {Point,Pose} from './actuacion';
import {fabric,shirt,ivory} from './Materiales';
const bodyShape='M -68 177 C -118 178 -150 205 -150 245 L -151 405 Q -150 475 -70 486 L 70 486 Q 150 475 151 405 L 150 245 C 150 205 118 178 68 177 Z';
const Segment:React.FC<{a:Point;b:Point;w:number;p:Pose}>=({a,b,w,p})=>{
 const d=Math.hypot(b.x-a.x,b.y-a.y),angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
 return <g transform={'translate('+a.x+' '+a.y+') rotate('+angle+')'}>
 <rect x={-w/2} y={-w/2} width={d+w} height={w} rx={w/2} fill={fabric(p.style)} stroke={p.style==='marioneta'?'#172a30':'#112b38'} strokeWidth="3"/>
 {p.style==='recortes'&&<rect x={-w/2} y={-w/2} width={d+w} height={w} rx={w/2} fill="url(#paperFibers)"/>}
 {p.style==='marioneta'&&<path d={'M 7 '+(-w*.25)+' H '+(d-7)} stroke="#a1afa7" opacity=".09" strokeWidth="3" strokeLinecap="round"/>}
 </g>;
};
export const Hands:React.FC<{p:Pose}>=({p})=><g>
 {[p.left,p.right].map((point,i)=><g key={i} transform={'translate('+point.x+' '+point.y+') rotate('+(i?12:-15)+')'} filter="url(#smallRelief)"><ellipse rx={p.style==='marioneta'?29:27} ry={p.style==='marioneta'?34:29} fill={fabric(p.style)} stroke="#142f38" strokeWidth="3"/><ellipse cx={i?-17:17} cy="-2" rx="12" ry="18" fill={fabric(p.style)}/>{p.style==='recortes'&&<ellipse rx="27" ry="29" fill="url(#paperFibers)"/>}</g>)}
 </g>;
export const Personaje:React.FC<{p:Pose}>=({p})=>{
 const felt=p.style==='marioneta';
 return <g>
 <g opacity=".18" fill="#082d3b"><ellipse cx="330" cy="1503" rx="54" ry="12"/><ellipse cx="490" cy="1503" rx="54" ry="12"/></g>
 <g filter="url(#relief)">
 <Segment a={p.hipL} b={p.kneeL} w={felt?29:26} p={p}/><Segment a={p.kneeL} b={p.ankleL} w={felt?28:25} p={p}/>
 <Segment a={p.hipR} b={p.kneeR} w={felt?29:26} p={p}/><Segment a={p.kneeR} b={p.ankleR} w={felt?28:25} p={p}/>
 {[330,490].map((x,i)=><g key={x} transform={'translate('+x+' 1480) rotate('+(i?6:-6)+')'}><ellipse rx="45" ry="20" fill={fabric(p.style)} stroke="#18343d" strokeWidth="3"/><path d="M -30 11 Q 0 16 30 11" fill="none" stroke="#586565" strokeWidth="3" opacity=".6"/></g>)}
 <g transform={'translate('+p.origin.x+' '+p.origin.y+')'}>
 <path d={bodyShape} fill={shirt(p.style)} stroke={felt?'#c38a32':'#e4a52b'} strokeWidth="4"/>
 {felt&&<path d={bodyShape} fill="#edb14a" opacity=".36"/>}
 <path d={bodyShape} fill={felt?'url(#bodyVolume)':'url(#paperFibers)'}/>
 <path d="M -60 188 Q 0 218 60 188" fill="none" stroke="#c68b28" strokeWidth={felt?9:5} opacity=".7"/>
 <path d="M -43 369 H 43 L 38 429 Q 0 455 -38 429 Z" fill={felt?'#e6ab4c':'#ffd468'} stroke="#eac075" strokeWidth="3"/>
 {felt&&<path d="M -37 375 H 37 L 33 424 Q 0 444 -33 424 Z" fill="none" stroke="#9b712c" strokeWidth="1.5" strokeDasharray="4 6" opacity=".6"/>}
 </g>
 <Segment a={p.shoulderL} b={p.elbowL} w={felt?43:35} p={p}/><Segment a={p.elbowL} b={p.left} w={felt?39:32} p={p}/>
 <Segment a={p.shoulderR} b={p.elbowR} w={felt?43:35} p={p}/><Segment a={p.elbowR} b={p.right} w={felt?39:32} p={p}/>
 {p.style==='recortes'&&[p.shoulderL,p.shoulderR,p.elbowL,p.elbowR,p.kneeL,p.kneeR].map((v,i)=><g key={i}><circle cx={v.x} cy={v.y} r={i<4?13:10} fill="#d6bc78" stroke="#f9e7b4" strokeWidth="2"/><circle cx={v.x-2} cy={v.y-2} r="3" fill="#fff1c9"/></g>)}
 </g>
 <g transform={'translate('+p.head.x+' '+p.head.y+') rotate('+p.headAngle+')'}>
 <circle r="190" fill={fabric(p.style)} stroke={felt?'#24343b':'#152f3c'} strokeWidth="4" filter="url(#relief)"/>
 <circle r="188" fill={felt?'url(#headVolume)':'url(#paperFibers)'}/>
 {felt&&<path d="M -135 -131 Q -183 -83 -185 3 Q -188 60 -151 116" fill="none" stroke="#6e7772" strokeWidth="2.5" strokeDasharray="3 6" opacity=".35"/>}
 <g transform={'translate('+p.gaze+' 0)'} filter="url(#smallRelief)">
 <ellipse cx="-65" cy="0" rx="24" ry={44*p.blink} fill={ivory} transform="rotate(-5 -65 0)"/><ellipse cx="65" cy="0" rx="24" ry={44*p.blink} fill={ivory} transform="rotate(5 65 0)"/>
 </g>
 {p.surprised?<g><ellipse cy="105" rx="26" ry={20+p.smile*24} fill={felt?'#301e24':ivory}/>{felt&&<path d="M -16 119 Q 0 109 16 119 Q 0 144 -16 119" fill="#db8569"/>}</g>:p.smile>.24?<g><path d={'M -48 78 Q 0 108 48 78 Q 40 '+(90+p.smile*60)+' 0 '+(98+p.smile*60)+' Q -40 '+(90+p.smile*60)+' -48 78 Z'} fill={felt?'#362027':ivory}/>{felt&&<path d={'M -24 '+(102+p.smile*35)+' Q 0 '+(88+p.smile*35)+' 24 '+(102+p.smile*35)+' Q 0 '+(113+p.smile*35)+' -24 '+(102+p.smile*35)} fill="#d88769"/>}</g>:<path d={p.t<12?'M -28 104 Q 0 96 28 104':'M -28 96 Q 0 117 28 96'} stroke={ivory} fill="none" strokeWidth="8" strokeLinecap="round"/>}
 </g>
 </g>;
};