export const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const ease=(x:number)=>{const t=clamp(x);return 1-Math.pow(1-t,3);};
export const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
export const enter=(t:number,start:number,duration=.65)=>ease((t-start)/duration);
export const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
export const squash=(t:number,start:number)=>Math.sin(Math.max(0,t-start)*15)*Math.exp(-Math.max(0,t-start)*6)*(t>=start?1:0);
export function walk(t:number,start:number,duration:number,from:number,to:number,scale:number){
 const p=smooth((t-start)/duration),x=mix(from,to,p);
 const foot=(side:number)=>{const a=side<0?.08:.48,b=side<0?.47:.9;const q=smooth((clamp((t-start)/duration)-a)/(b-a));return {x:(mix(from+side*65*scale,to+side*65*scale,q)-x)/scale,y:530-Math.sin(Math.PI*q)*42};};
 return {x,left:foot(-1),right:foot(1)};
}