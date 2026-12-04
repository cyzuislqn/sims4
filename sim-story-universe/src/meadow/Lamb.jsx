import React, { useEffect, useLayoutEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as T from 'three';
import woolURL from '../assets/carded-wool.jpg';

const coats = ['#F7F1E5', '#EDE3D1', '#D8C8B3'];
const sizes = {
  body: [.57,.43,.405], face: [.263,.266,.252], fringe: [.254,.162,.277],
  ear: [.093,.082,.211], paw: [.096,.182,.095], nose: [.040,.035,.053],
};

function sculpt(kind, direction) {
  const {x,y,z} = direction;
  const [a,b,c] = sizes[kind];
  const ripple = 1 + .014*Math.sin(5*x+3*y)*Math.cos(6*z-3*y)
    + .009*Math.sin(9*z+5*x)*Math.sin(7*y-2*x);
  const p = new T.Vector3(a*x,b*y,c*z).multiplyScalar(ripple);
  if (kind === 'body') {
    p.y += .035*(1-x*x) - .025*x;
    p.z *= 1-.08*x;
  } else if (kind === 'face') {
    p.x += .048*(1-y)*Math.max(0,x);
    p.z *= 1+.08*y;
  } else if (kind === 'fringe') {
    p.y += .018*Math.sin(z*7+x*3)*(1-y*y);
  } else if (kind === 'ear') {
    p.y -= .068*z*z;
    p.x += .033*z*z;
  } else if (kind === 'paw') {
    p.x += .027*y*y;
  } else if (kind === 'nose') {
    p.z *= .8+.42*y;
  }
  return p;
}

function skin(kind, light) {
  const geometry = new T.SphereGeometry(1,light?24:48,light?16:32);
  const positions=geometry.attributes.position;
  const direction=new T.Vector3();
  for(let i=0;i<positions.count;i++){
    const p=sculpt(kind,direction.fromBufferAttribute(positions,i));
    positions.setXYZ(i,p.x,p.y,p.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// Short hooked staples start below the skin, rise, then fold back into the fleece.
// Their tips extend beyond the silhouette from any viewing angle.
function staples(kind, count) {
  const coords=[], shades=[];
  let seed=341+count;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const dims=sizes[kind];
  for(let i=0;i<count;i++){
    const y=1-2*(i+.5)/count, angle=i*2.39996323+rand()*.04;
    const ring=Math.sqrt(1-y*y);
    const dir=new T.Vector3(ring*Math.cos(angle),y,ring*Math.sin(angle));
    const base=sculpt(kind,dir);
    const normal=new T.Vector3(dir.x/dims[0],dir.y/dims[1],dir.z/dims[2]).normalize();
    const tangent=new T.Vector3().crossVectors(normal,Math.abs(normal.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().applyAxisAngle(normal,rand()*Math.PI*2);
    const across=normal.clone().cross(tangent);
    const length=(kind==='body'||kind==='fringe'?.031:.013)*(.5+rand());
    const shade=(.58+rand()*.34)*(.56+.44*Math.max(0,normal.dot(new T.Vector3(-.32,.82,.47))));
    let prev=base.clone().addScaledVector(normal,-.004);
    for(let j=1;j<=4;j++){
      const t=j/4;
      const next=base.clone().addScaledVector(normal,length*(Math.sin(t*2.35)-.06))
        .addScaledVector(tangent,length*(t+.5*Math.sin(3*t)))
        .addScaledVector(across,length*.5*(1-Math.cos(4*t)));
      coords.push(...prev.toArray(),...next.toArray());
      shades.push(shade,shade*.95,shade*.89,shade,shade*.95,shade*.89);
      prev=next;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  return geo;
}

function WoolPart({kind,color,light,nap=0,...props}) {
  const texture=useTexture(woolURL);
  useLayoutEffect(()=>{
    texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;
    texture.repeat.set(3,2);
    texture.colorSpace=T.SRGBColorSpace;
    texture.needsUpdate=true;
  },[texture]);
  const geometry=useMemo(()=>skin(kind,light),[kind,light]);
  const fibres=useMemo(()=>nap?staples(kind,light?Math.ceil(nap*.30):nap):null,[kind,light,nap]);
  useEffect(()=>()=>{geometry.dispose();fibres?.dispose();},[geometry,fibres]);
  return <group {...props}>
    <mesh geometry={geometry}><meshPhysicalMaterial color={color} map={texture} bumpMap={texture} bumpScale={.012}
      roughness={1} sheen={.55} sheenColor="#fff5e1" sheenRoughness={1} specularIntensity={.09}/></mesh>
    {fibres && <lineSegments geometry={fibres}><lineBasicMaterial vertexColors color={color} transparent opacity={.36} depthWrite={false}/></lineSegments>}
  </group>;
}

export default function Lamb({ index=0, light=false, body, head, legs, ears }) {
  const coat=coats[index];
  return <group ref={body} position-y={.56}>
    <WoolPart kind="body" color={coat} light={light} nap={4600}/>
    {[-1,1].flatMap((side,i)=>[-1,1].map((front,j)=>
      <group key={i*2+j} position={[front*.285,-.247,side*.206]} ref={el=>{if(legs)legs.current[i*2+j]=el;}}>
        <WoolPart kind="paw" position-y={-.116} color="#C4AF96" light={light}/>
      </group>))}
    <group ref={head} position={[.386,.145,0]}>
      <WoolPart kind="face" position={[.11,.005,0]} color="#F7EAD8" light={light} nap={650}/>
      <WoolPart kind="fringe" position={[.065,.205,0]} rotation-z={-.12} color={coat} light={light} nap={1200}/>
      {[-1,1].map((side,i)=><group key={side}>
        <group ref={el=>{if(ears)ears.current[i]=el;}} position={[.056,.13,side*.18]} rotation-x={side*.35}>
          <WoolPart kind="ear" position-z={side*.135} color={coat} light={light} nap={180}/>
          <WoolPart kind="ear" position={[.046,-.002,side*.148]} scale={[.56,.66,.72]} color="#D8ADAA" light={light}/>
        </group>
        <mesh position={[.290,.043,side*.187]}><sphereGeometry args={[.023,12,10]}/><meshStandardMaterial color="#39312C" roughness={.63}/></mesh>
      </group>)}
      <WoolPart kind="nose" position={[.410,-.057,0]} color="#AE8279" light={light}/>
    </group>
  </group>;
}
