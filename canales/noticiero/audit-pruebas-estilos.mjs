import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import ts from 'typescript';
const code=fs.readFileSync('src/pruebas-estilos/actuacion.ts','utf8').replace("'../movimiento'","'"+pathToFileURL(path.resolve('src/movimiento.ts')).href+"'");
const output=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {pose,camera}=await import('data:text/javascript;base64,'+Buffer.from(output).toString('base64'));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const result=[];
for(const style of ['recortes','marioneta']){
 let maxError=0,minFaceX=Infinity,maxFaceX=-Infinity;
 for(let f=0;f<450;f++){
 const p=pose(f/30,style),c=camera(f/30);
 for(const [a,b,length] of [[p.shoulderR,p.elbowR,200],[p.elbowR,p.right,190],[p.shoulderL,p.elbowL,140],[p.elbowL,p.left,135],[p.hipL,p.kneeL,115],[p.kneeL,p.ankleL,110],[p.hipR,p.kneeR,115],[p.kneeR,p.ankleR,110]]){
 const error=Math.abs(dist(a,b)-length);assert(error<1e-6);maxError=Math.max(maxError,error);
 }
 assert.equal(p.ankleL.x,330);assert.equal(p.ankleR.x,490);assert.equal(p.ankleL.y,1472);assert.equal(p.ankleR.y,1472);
 assert.deepEqual(p,pose(f/30,style));
 if(p.tagHeld){assert.equal(p.tag.x,p.right.x);assert.equal(p.tag.y,p.right.y);}
 const faceX=540+(p.head.x-c.x)*c.z,faceY=1000+(p.head.y-c.y)*c.z;
 assert(faceX>150&&faceX<930);assert(faceY>300&&faceY<1100);minFaceX=Math.min(minFaceX,faceX);maxFaceX=Math.max(maxFaceX,faceX);
 }
 result.push({style,frames:450,finiteReachablePoses:true,maxBoneLengthError:maxError,feetFixed:true,tagGrip:true,deterministic:true,faceCenterX:[minFaceX,maxFaceX]});
}
fs.writeFileSync('qa/pruebas-estilos/articulaciones.json',JSON.stringify({passed:true,results:result},null,2));
console.log('Articulaciones, alcance, pies apoyados y encuadre: aprobados para 900 estados.');