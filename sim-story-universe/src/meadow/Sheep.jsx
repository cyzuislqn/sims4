import React, { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

import { Pieces } from './Materials.jsx';
import { ground } from './Landscape.jsx';

export const actions = { idle:'Постоять', walk:'Гулять', graze:'Пастись', jump:'Прыгнуть', sleep:'Спать' };
const choices = ['idle','walk','graze','walk','sleep','graze','jump'];
const feet = [[-.27,0,-.17],[.26,0,-.17],[-.27,0,.17],[.26,0,.17]];
const face = [
  [[.16,-.08,0],[.27,.28,.24],'#cfac90'],
  [[.32,-.17,0],[.18,.14,.20],'#ddc1a7'],
  [[.10,.075,.25],[.10,.075,.18],'#c89f8d',[.36,0,-.12]],
  [[.10,.075,-.25],[.10,.075,.18],'#c89f8d',[-.36,0,-.12]],
  [[.32,-.04,.178],[.043,.048,.036],'#4c3b32'],
  [[.32,-.04,-.178],[.043,.048,.036],'#4c3b32'],
  [[.465,-.12,0],[.045,.04,.055],'#795b51'],
  [[.08,.14,0],[.22,.13,.21],'#f4e5d3']
];

export default function Sheep({ index, width, reduced, light, selected, command, onSelect }) {
  const root=useRef(), body=useRef(), head=useRef(), legs=useRef([]);
  const motion=useRef({state:index%2?'graze':'idle',age:0,duration:3+index*1.7,t:0,route:index*1.8,walk:0,applied:null});
  const fleece=useMemo(()=>{
    const parts=[[[0,0,0],[.52,.38,.35],'#f1e4ce']];
    const count=light?17:32;
    for(let i=0;i<count;i++){
      const y=1-2*(i+.5)/count, radius=Math.sqrt(1-y*y),angle=i*2.39996;
      parts.push([[.43*radius*Math.cos(angle),.30*y,.28*radius*Math.sin(angle)],[.18,.15,.15],i%4?'#f4e8d5':'#e7d8c3']);
    }
    parts.push([[-.52,-.04,0],[.14,.16,.13],'#efddc8']);
    return parts;
  },[light]);
  useFrame((_,delta)=>{
    const m=motion.current,dt=Math.min(.05,delta);
    if(command && m.applied!==command){
      m.state=command.action;m.age=0;m.duration=m.state==='jump'?.85:5;m.applied=command;
    } else if(!reduced && !selected && m.age>=m.duration){
      m.state=choices[Math.floor(Math.random()*choices.length)];
      m.age=0;m.duration=m.state==='jump'?.85:2.5+Math.random()*4;
    }
    if(!reduced){m.t+=dt;m.age+=dt;}
    const ease=reduced?1:1-Math.exp(-7*dt);
    m.walk+=((m.state==='walk'?1:0)-m.walk)*ease;
    if(!reduced)m.route+=dt*.42*m.walk;
    const homeX=[-.30,-.015,.30][index]*width;
    const x=homeX+Math.sin(m.route)*Math.min(.85,width*.045);
    const z=[1.15,2.18,-.60][index]+Math.cos(m.route)*.38;
    root.current.position.set(x,ground(x,z)+.02,z);
    const yaw=Math.atan2(.38*Math.sin(m.route),Math.min(.85,width*.045)*Math.cos(m.route));
    root.current.rotation.y+=Math.atan2(Math.sin(yaw-root.current.rotation.y),Math.cos(yaw-root.current.rotation.y))*ease;
    const sleep=m.state==='sleep',graze=m.state==='graze';
    const leap=m.state==='jump' && !reduced ? .55*Math.sin(Math.PI*Math.min(1,m.age/.85)) : 0;
    body.current.position.y+=((sleep?.36:.63)+leap+Math.sin(m.t*2)*.012-body.current.position.y)*ease;
    head.current.rotation.z+=((graze?-.97+Math.sin(m.t*3)*.10:sleep?-.58:0)-head.current.rotation.z)*ease;
    legs.current.forEach((leg,i)=>{leg.rotation.z=Math.sin(m.t*6+(i===0||i===3?0:Math.PI))*.55*m.walk;});
  }, -1);
  return <group ref={root}>
    <Pieces parts={[[[0,.01,0],[.58,.025,.32],'#99a87d']]}/>
    <group ref={body} position-y={.63}><Pieces parts={fleece}/>
      {feet.map(([x,,z],i)=><group key={i} position={[x,-.21,z]} ref={el=>legs.current[i]=el}>
        <Pieces parts={[[[0,-.16,0],[.074,.20,.076],'#b39179']]}/>
      </group>)}
      <group ref={head} position={[.36,.055,0]}><Pieces parts={face}/></group>
    </group>
    <Html center position={[0,.59,0]} zIndexRange={[4,2]}>
      <button className="sheep-hit" aria-label={'Овечка '+(index+1)} aria-expanded={selected}
        onClick={event=>{event.stopPropagation(); onSelect(index,event.currentTarget);}} />
    </Html>
  </group>;
}
