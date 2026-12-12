import {clamp,ease,smooth,mix,squash} from '../movimiento';
export type Style='recortes'|'marioneta';
export type Point={x:number;y:number};
type Key=[number,number];
export const at=(t:number,keys:Key[])=>{
 if(t<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0])return mix(keys[i-1][1],keys[i][1],smooth((t-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));
 return keys[keys.length-1][1];
};
export const add=(a:Point,b:Point):Point=>({x:a.x+b.x,y:a.y+b.y});
export const lerpPoint=(a:Point,b:Point,p:number):Point=>({x:mix(a.x,b.x,p),y:mix(a.y,b.y,p)});
export function ik(a:Point,b:Point,l1:number,l2:number,bend=1):Point{
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
 if(d>l1+l2+.001||d<Math.abs(l1-l2)-.001)throw Error('Objetivo fuera del alcance del personaje: '+d);
 const angle=Math.atan2(dy,dx)+bend*Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*Math.max(.001,d)))));
 return {x:a.x+Math.cos(angle)*l1,y:a.y+Math.sin(angle)*l1};
}
export function pose(t:number,style:Style){
 const boxTop=style==='marioneta'?1130:1300,slot={x:790,y:boxTop-20};
 const origin={x:410+at(t,[[0,-12],[.25,-22],[.7,0],[2.25,0],[3.2,15],[4.5,-12],[6.35,-12],[6.65,-52],[7.1,-36],[8.8,-10],[10.5,-5],[11.4,0],[15,0]]),y:795+at(t,[[0,0],[.2,8],[.7,0],[3.2,5],[4.4,0],[6.5,0],[6.7,12],[7.2,5],[9,0],[15,0]])};
 const right={x:at(t,[[0,610],[.23,600],[.65,640],[1.8,652],[2.35,640],[3.18,790],[3.5,780],[4.45,720],[5.5,724],[6.5,735],[6.8,715],[8.4,730],[10.2,730],[15,730]]),y:at(t,[[0,1020],[.23,1060],[.65,760],[1.8,742],[2.35,760],[3.18,slot.y],[3.5,slot.y-28],[4.45,slot.y-330],[5.5,slot.y-350],[6.5,slot.y-340],[6.8,slot.y-315],[8.4,930],[10.2,930],[15,930]])};
 const left={x:at(t,[[0,210],[1,205],[3,200],[6.3,225],[7.2,260],[8.7,245],[10.4,245],[11.1,245],[15,245]]),y:at(t,[[0,1120],[1,1110],[3,1110],[6.3,1130],[7.2,1030],[8.7,1060],[10.4,1060],[11.1,1110],[15,1110]])};
 const shoulderL=add(origin,{x:-120,y:220}),shoulderR=add(origin,{x:120,y:220});
 const elbowL=ik(shoulderL,left,140,135,1),elbowR=ik(shoulderR,right,200,190,1);
 const hipL=add(origin,{x:-58,y:477}),hipR=add(origin,{x:58,y:477});
 const ankleL={x:330,y:1472},ankleR={x:490,y:1472};
 const kneeL=ik(hipL,ankleL,115,110,1),kneeR=ik(hipR,ankleR,115,110,-1);
 const blink=[1.3,4.85,9.2,13.2].reduce((v,b)=>Math.min(v,at(t,[[b,1],[b+.055,.06],[b+.11,.06],[b+.19,1]])),1);
 const headAngle=at(t,[[0,-5],[.3,-9],[.8,-5],[1.4,-1],[2.4,4],[3.2,10],[4.6,-7],[5.6,-5],[6.45,-5],[6.7,14],[7.2,9],[8.5,6],[10.5,3],[11.2,-5],[12.4,-2],[15,-2]])+squash(t,6.65)*2;
 const head={x:origin.x+at(t,[[0,0],[3,5],[4.5,-5],[6.5,-5],[6.75,10],[7.3,0],[15,0]]),y:origin.y-3+at(t,[[0,0],[6.5,0],[6.75,-5],[7.5,0],[15,0]])};
 const gaze=at(t,[[0,8],[1.1,8],[1.7,0],[2.5,10],[3.5,10],[6.3,7],[6.9,-8],[8.7,-4],[10.5,0],[15,0]]);
 const smile=at(t,[[0,.25],[.5,.9],[1.5,.65],[2.5,.2],[3.5,.2],[5.9,.15],[6.5,.2],[6.72,1],[8.3,.55],[9.2,.1],[10.9,0],[12,.06],[13.5,.16],[15,.16]]);
 const surprised=t>=6.5&&t<9.1;
 const tagHeld=t<2.35,drop=clamp((t-2.35)/.62);
 const tag=tagHeld?right:{x:mix(640,580,ease(drop)),y:mix(760,style==='marioneta'?1255:1415,drop*drop)};
 const tagAngle=tagHeld?at(t,[[0,-25],[.25,-30],[.65,-10],[.82,-4],[1.1,-8],[1.8,-13],[2.35,-8]]):mix(-8,-18,ease(drop));
 const tailProgress=ease((t-6.48)/1.12);
 const tailL=t<10.4?add(left,{x:-10,y:10}):lerpPoint({x:235,y:1070},{x:220,y:1180},smooth((t-10.4)/.45));
 const card=ease((t-10.7)/.5),cardAngle=-5+squash(t,11.18)*10;
 return {t,style,boxTop,slot,origin,right,left,shoulderL,shoulderR,elbowL,elbowR,hipL,hipR,kneeL,kneeR,ankleL,ankleR,head,headAngle,blink,gaze,smile,surprised,tagHeld,tag,tagAngle,tailProgress,tailL,card,cardAngle,gripping:t>=3.18};
}
export type Pose=ReturnType<typeof pose>;
export function camera(t:number){
 if(t<2.8)return {z:1.2,x:530-mix(0,10,ease(t/2.8)),y:1100};
 if(t<6.5)return {z:1.34,x:600,y:1075-mix(0,12,ease((t-2.8)/3.7))};
 if(t<10.8)return {z:1.05,x:535,y:1130};
 return {z:1.32,x:455,y:1045};
}
export function tailPath(p:Pose){
 const start={x:p.right.x-42,y:p.right.y+8},hold=p.tailL;
 return 'M '+start.x+' '+start.y+' C '+(start.x-70)+' '+(start.y-90)+' '+(hold.x+160)+' '+(hold.y-140)+' '+hold.x+' '+hold.y+' C '+(hold.x-130)+' '+(hold.y+110)+' 240 1400 230 1460 C 210 1550 440 1540 520 1555 C 690 1580 720 1515 920 1600';
}