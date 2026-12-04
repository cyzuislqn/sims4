import React, { useRef } from 'react';
import { Html, Shadow } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

import Lamb from './Lamb.jsx';
import { ground } from './Landscape.jsx';

export const actions = { idle:'Постоять', walk:'Гулять', graze:'Пастись', jump:'Прыгнуть', sleep:'Спать' };
const choices = ['idle','walk','graze','walk','sleep','graze','jump'];
export default function Sheep({ index, width, reduced, light, selected, command, onSelect }) {
  const root=useRef(), body=useRef(), head=useRef(), legs=useRef([]), ears=useRef([]);
  const motion=useRef({state:index%2?'graze':'idle',age:0,duration:3+index*1.7,t:0,route:index*1.8,walk:0,applied:null});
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
    const leap = m.state==='jump' && !reduced ? .46*Math.sin(Math.PI*Math.min(1,m.age/.66)) : 0;
    const landing = m.state==='jump' && !reduced ? Math.exp(-(((m.age-.70)/.085)**2)) : 0;
    const phase=m.t*(1.85+index*.13)+index;
    const breath=reduced?0:Math.sin(phase)*.008;
    body.current.position.y+=((sleep?.40:.56)+leap+breath-body.current.position.y)*ease;
    body.current.rotation.x=Math.sin(phase*3)*.035*m.walk;
    body.current.scale.set(1+.033*landing,1+breath-.085*landing,1+.04*landing);
    head.current.rotation.z+=((graze?-.97+Math.sin(phase*1.6)*.07:sleep?-.52:0)-head.current.rotation.z)*ease;
    ears.current.forEach((ear,i)=>{
      const twitch=reduced?0:Math.sin(phase*3)*(.018+.055*Math.max(0,Math.sin(phase*.47))**8);
      ear.rotation.x+=(((i?1:-1)*(.35+(sleep?.16:0)+twitch))-ear.rotation.x)*ease;
    });
    legs.current.forEach((leg,i)=>{leg.rotation.z=Math.sin(phase*3+(i===0||i===3?0:Math.PI))*.38*m.walk;});
  }, -1);
  return <group ref={root}>
    <Shadow position-y={.014} scale={[1.47,.84,1]} color="#74614f" opacity={.32}/>
    <Lamb index={index} light={light} body={body} head={head} legs={legs} ears={ears}/>
    <Html center position={[0,.59,0]} zIndexRange={[4,2]}>
      <button className="sheep-hit" aria-label={'Овечка '+(index+1)} aria-expanded={selected}
        onClick={event=>{event.stopPropagation(); onSelect(index,event.currentTarget);}} />
    </Html>
  </group>;
}
