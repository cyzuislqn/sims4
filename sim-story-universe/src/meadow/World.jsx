import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { Materials } from './Materials.jsx';
import { Landscape } from './Landscape.jsx';
import Sheep, { actions } from './Sheep.jsx';

function Diorama({ reduced, selected, commands, select, light }) {
  const size=useThree(state=>state.size);
  const width=Math.max(9.8,Math.min(26, size.width/size.height*8.5));
  return <>
    <OrthographicCamera makeDefault position={[0,6,12]} rotation={[-.43,0,0]}
      zoom={Math.min(size.width/width,size.height/6.4)} near={.1} far={80}/>
    <hemisphereLight args={['#fff5e3','#b7a598',1.8]}/>
    <directionalLight position={[-5,9,6]} color="#fff4dd" intensity={2.2}/>
    <Materials light={light}><Landscape width={width} light={light} reduced={reduced}/>
      {[0,1,2].map(index=><Sheep key={index} index={index} width={width} light={light}
        reduced={reduced} selected={selected===index} command={commands[index]} onSelect={select}/>)}
    </Materials>
  </>;
}

export default function World({ active, reduced }) {
  const [selected,setSelected]=useState(null);
  const [commands,setCommands]=useState({});
  const opener=useRef(null),menu=useRef(null);
  const light=matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8)<=4;
  function select(index,button){
    opener.current=button;
    setSelected(index);
  }
  function close(){
    setSelected(null);
    opener.current?.focus({preventScroll:true});
  }
  useEffect(()=>{
    if(selected!==null) menu.current?.querySelector('button')?.focus({preventScroll:true});
  },[selected]);
  return <div className="meadow-world" onKeyDown={e=>{if(e.key==='Escape' && selected!==null)close();}}>
    <Canvas orthographic dpr={light?1:[1,1.5]} frameloop={!active?'never':reduced?'demand':'always'}
      gl={{alpha:true,antialias:!light,powerPreference:'low-power'}} onPointerMissed={event=>{if(event.target.tagName === "CANVAS") setSelected(null);}}>
      <Diorama reduced={reduced} light={light} selected={selected} commands={commands} select={select}/>
    </Canvas>
    {selected!==null && <div ref={menu} className="meadow-menu" role="group" aria-label={'Управление овечкой '+(selected+1)}>
      <header><strong>Овечка {selected+1}</strong><button onClick={close} aria-label="Закрыть управление">×</button></header>
      <div>{Object.entries(actions).map(([action,label])=><button key={action} onClick={()=>{
        setCommands(old=>({...old,[selected]:{action}}));close();
      }}>{label}</button>)}</div>
    </div>}
  </div>;
}
