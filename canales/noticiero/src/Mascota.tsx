import React from 'react';
import {walk} from './movimiento';
export const ink='#263638';
export const cream='#f6f1e8';
export const mint='#73b6a5';
export const coral='#c85a46';
type Point={x:number;y:number};
export const Defs:React.FC=()=> <defs>
 <linearGradient id="head" x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#485a5e"/><stop offset=".6" stopColor="#28393d"/><stop offset="1" stopColor="#17272b"/></linearGradient>
 <linearGradient id="body" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#f2c679"/><stop offset=".6" stopColor="#e9ab59"/><stop offset="1" stopColor="#bf7f38"/></linearGradient>
 <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fffdf6"/><stop offset="1" stopColor="#e4e6d9"/></linearGradient>
 <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#dbe9e4"/><stop offset="1" stopColor="#afcfc4"/></linearGradient>
 <radialGradient id="warm"><stop stopColor="#fff9e9"/><stop offset="1" stopColor="#f0e8da"/></radialGradient>
</defs>;
export const Mascota:React.FC<{t:number;x:number;y:number;s?:number;face?:'neutral'|'happy'|'curious';handR?:Point;handL?:Point;walking?:{start:number;duration:number;from:number;to:number};clipboard?:boolean}>=({t,x,y,s=.42,face='neutral',handR,handL,walking,clipboard})=>{
 const w=walking?walk(t,walking.start,walking.duration,walking.from,walking.to,s):null;
 const root=w?.x??x;
 const step=w?Math.sin(Math.max(0,Math.min(1,(t-walking!.start)/walking!.duration))*Math.PI*4)*5:0;
 const blink=Math.abs((t+.7)%4.7-4.2)<.075?.1:1;
 const look=face==='curious'?9:face==='happy'?-3:0;
 const left=w?.left??{x:-65,y:530},right=w?.right??{x:65,y:530};
 const aL=handL??{x:-154,y:377},aR=handR??{x:154,y:377};
 const arm=(side:number,p:Point)=> <g><path d={'M '+side*112+' '+(245+step)+' Q '+side*190+' 300 '+p.x+' '+p.y} fill="none" stroke="#233338" strokeWidth="20" strokeLinecap="round"/><ellipse cx={p.x} cy={p.y} rx="18" ry="23" fill="url(#head)" transform={'rotate('+side*-12+' '+p.x+' '+p.y+')'}/></g>;
 return <g transform={'translate('+root+' '+y+') scale('+s+')'}>
 <ellipse cx="0" cy="553" rx="165" ry="17" fill={ink} opacity=".13"/>
 <path d={'M -53 '+(400+step)+' Q -58 472 '+left.x+' '+left.y+' M 53 '+(400+step)+' Q 58 472 '+right.x+' '+right.y} fill="none" stroke="#25373b" strokeWidth="24" strokeLinecap="round"/>
 {[left,right].map((f,i)=><g key={i}><ellipse cx={f.x} cy={f.y} rx="39" ry="20" fill="#26383c"/><path d={'M '+(f.x-27)+' '+(f.y+11)+' L '+(f.x+27)+' '+(f.y+11)} stroke="#617171" strokeWidth="5" strokeLinecap="round"/></g>)}
 <g transform={'translate(0 '+step+')'}>
 <path d="M -62 186 C -108 184 -126 211 -130 258 C -134 299 -139 347 -127 378 C -115 410 -79 422 0 422 C 79 422 115 410 127 378 C 139 347 134 299 130 258 C 126 211 108 184 62 186 Z" fill="url(#body)" stroke="#b78141" strokeWidth="4"/>
 <path d="M -96 246 Q -113 318 -96 369" fill="none" stroke="#ffe1a5" strokeWidth="9" opacity=".5" strokeLinecap="round"/>
 <path d="M -60 208 Q 0 239 60 208" fill="none" stroke="#d4974d" strokeWidth="9"/>
 <path d="M -38 318 L 38 318 L 34 363 Q 0 379 -34 363 Z" fill="#edbd76" stroke="#dca458" strokeWidth="3"/>
 </g>
 {arm(-1,aL)}{arm(1,aR)}
 {clipboard&&<g transform={'translate('+(aL.x-24)+' '+(aL.y-100)+') rotate(-9)'}><rect x="-58" y="-23" width="116" height="160" rx="10" fill="#fcf7e9" stroke="#8b9a91" strokeWidth="5"/><rect x="-26" y="-35" width="52" height="22" rx="5" fill="#6b8f83"/><path d="M -34 18 H 34 M -34 48 H 34 M -34 78 H 15" stroke="#a2b6aa" strokeWidth="8" strokeLinecap="round"/></g>}
 <g transform={'translate('+(step*-.5)+' '+(step*.6)+') rotate('+look+')'}>
 <circle r="215" fill="url(#head)" stroke="#24363a" strokeWidth="5"/>
 <path d="M -169 -95 Q -119 -181 -25 -184" fill="none" stroke="#81918d" opacity=".25" strokeWidth="11" strokeLinecap="round"/>
 <g transform={'translate('+(face==='curious'?13:0)+' 0)'}>
 <ellipse cx="-66" cy="8" rx="17" ry={35*blink} fill={cream}/><ellipse cx="66" cy="8" rx="17" ry={35*blink} fill={cream}/>
 <path d={face==='happy'?'M -35 83 Q 0 121 35 83':face==='curious'?'M -15 91 Q 2 80 20 91':'M -24 88 Q 0 96 24 88'} fill="none" stroke={cream} strokeWidth="9" strokeLinecap="round"/>
 </g>
 </g>
 </g>;
};