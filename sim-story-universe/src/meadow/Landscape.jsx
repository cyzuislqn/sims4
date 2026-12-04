import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { Pieces, useCloth } from './Materials.jsx';

export const ground = (x, z) => .18 * Math.sin(x * .63 + z * .51) + .13 * Math.cos(z * .87 - x * .26);
export const colors = { cream: '#fff3d9', sage: '#a5b789', bark: '#937561', pink: '#ce9397', pond: '#a6c5cc' };

function flower(parts, x, y, z, size, tint) {
  parts.push([[x,y,z],[size*.45,size*.38,size*.45],'#e1b46f']);
  for (let k=0;k<5;k++) {
    const angle=k*Math.PI*2/5;
    parts.push([[x+Math.cos(angle)*size*.62,y-.015,z+Math.sin(angle)*size*.62],[size*.52,size*.27,size*.52],tint]);
  }
}

export function Landscape({ width, light, reduced }) {
  const { swatch } = useCloth();
  const clouds = useRef(null), plants = useRef(null), butterfly = useRef(null), wing = useRef(null);
  const time = useRef(0);
  const land = useMemo(() => {
    const parts=[];
    // Distant overlapping felt hills, and the foreground bank around the pond.
    for(let i=-3;i<=3;i++) parts.push([[i*width*.23,-1.05,-5.7+(i%2)*.6],[width*.24,1.9+(i%3)*.17,3.8],i%2?'#b4c39f':'#9db38f']);
    const pondX=width*.25;
    const pondY=ground(pondX,1.7)+.13;
    parts.push([[pondX,pondY,1.7],[1.28,.17,.77],'#d2c2a3'],[[pondX,pondY+.09,1.7],[1.17,.13,.67],colors.pond]);
    for(let k=0;k<10;k++){
      const a=k*.6;
      parts.push([[pondX+1.23*Math.cos(a),pondY+.12,1.7+.72*Math.sin(a)],[.095,.075,.08],k%2?'#c5b7a4':'#cbd2b1']);
    }
    for(let n=0;n<56;n++){
      const x=(n/55-.5)*width*1.04,z=-1.05+.47*Math.sin(x*.72);
      parts.push([[x,ground(x,z)+.034,z],[width/160,.025,.039],'#eee0ba',[0,-.28*Math.cos(x*.72),0]]);
    }
    for (const [fraction,z,height] of [[-.40,-2.4,1.5],[-.32,-3,1.05],[.39,-2,1.42],[.46,-3,1.95],[.10,-4,1.15]]) {
      const x=width*fraction, y=ground(x,z);
      parts.push([[x,y+height*.48,z],[.14,height*.58,.14],colors.bark]);
      for(let j=0;j<4;j++) parts.push([[x+Math.sin(j*2.1)*.32,y+height+(j===0?.34:0),z+Math.cos(j*2.1)*.26],[.53,.66,.5],j%2?'#93a780':'#aabb96']);
    }
    return parts;
  },[width]);
  const terrain=useMemo(()=>{
    const vertices=[], indices=[], uv=[];
    const nx=52,nz=24;
    for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
      const px=(x/nx-.5)*width*1.45,pz=-6+z/nz*14;
      vertices.push(px,ground(px,pz),pz);uv.push(x/nx*6,z/nz*4);
      if(x<nx&&z<nz){let a=z*(nx+1)+x;indices.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
    }
    return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),uv:new Float32Array(uv)};
  },[width]);
  const flowers=useMemo(()=>{
    const parts=[];
    for(let k=0;k<(light?20:52);k++){
      const x=Math.sin(k*82.71)*width*.48,z=Math.cos(k*11.37)*2.65;
      if(Math.abs(x-width*.25)<1.5&&Math.abs(z-1.7)<1)continue;
      flower(parts,x,ground(x,z)+.085,z,.095+(k%4)*.014,k%3===0?colors.pink:colors.cream);
    }
    return parts;
  },[light,width]);
  const sky=useMemo(()=>[-.36,.06,.37].flatMap((f,i)=>Array.from({length:5},(_,k)=>[
    [width*f+(k-2)*.34,2.1+Math.sin(k*Math.PI/4)*.26+i%2*.25,-5.6],
    [.48,.30+Math.sin(k*Math.PI/4)*.08,.38],'#fff4e0'])),[width]);
  useFrame((_, dt)=>{
    if(reduced)return;
    const t=time.current+=Math.min(.06,dt);
    clouds.current.position.x=Math.sin(t*.13)*.38;
    plants.current.rotation.z=Math.sin(t*1.25)*.003;
    butterfly.current.position.set(Math.sin(t*.72)*.75,.72+Math.sin(t*2.1)*.13,.7+Math.cos(t*.64)*.42);
    wing.current.rotation.z=.38+Math.sin(t*8)*.48;
  });
  const hx=-width*.16,hz=-2.75;
  return <>
    <mesh><bufferGeometry onUpdate={g=>g.computeVertexNormals()}>
      <bufferAttribute attach="attributes-position" args={[terrain.vertices,3]}/><bufferAttribute attach="attributes-uv" args={[terrain.uv,2]}/><bufferAttribute attach="index" args={[terrain.indices,1]}/>
    </bufferGeometry><meshStandardMaterial color="#afbd96" map={swatch} bumpMap={light ? null : swatch} bumpScale={.018} roughness={1}/></mesh>
    <Pieces parts={land}/><group ref={plants}><Pieces parts={flowers}/></group><group ref={clouds}><Pieces parts={sky}/></group>
    <group position={[hx,ground(hx,hz)+.05,hz]} rotation-y={-.25}>
      <RoundedBox position-y={.53} args={[1.45,1.08,1.05]} radius={.095} smoothness={2}><meshStandardMaterial color="#ead7b6" roughness={1}/></RoundedBox>
      {[-1,1].map(side=><RoundedBox key={side} position={[side*.44,1.29,0]} rotation-z={-side*.51} args={[1.08,.20,1.34]} radius={.08} smoothness={2}><meshStandardMaterial color="#bb8584" roughness={1}/></RoundedBox>)}
      <Pieces parts={[[[0,.37,.54],[.21,.38,.07],'#9c7d68'],[[.46,.65,.55],[.16,.19,.05],'#acc9cd'],[[-.46,.65,.55],[.16,.19,.05],'#acc9cd']]}/>
    </group>
    <group ref={butterfly} position={[0,.72,.7]}><group ref={wing}><Pieces parts={[[[-.10,0,0],[.12,.025,.10],colors.pink, [0,0,-.5]],[[.10,0,0],[.12,.025,.10],'#dfb285',[0,0,.5]]]}/></group></group>
  </>;
}
