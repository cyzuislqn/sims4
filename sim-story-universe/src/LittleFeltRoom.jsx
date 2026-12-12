import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Tags } from 'lucide-react';
import FeltMascot from './FeltMascot.jsx';
import Pendant from './FeltHangingDecoration.jsx';
import camera from './assets/appliques/hobby.webp';
import letter from './assets/appliques/letter.webp';
import butterfly from './assets/meadow/amber.webp';

const assets = import.meta.glob('./assets/room/*.webp', {eager:true, import:'default'});
const art = key => assets['./assets/room/'+key+'.webp'];
function Bone({onPlay}) {
  const start=useRef(null);
  function release(e){
    start.current=null;
    e.currentTarget.style.translate='';
  }
  return <button type="button" className="room-bone" aria-label="Поиграть с щенком" onClick={onPlay}
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current={x:e.clientX,y:e.clientY,limit:e.currentTarget.clientWidth*.68};
    }}
    onPointerMove={e=>{
      if(!start.current||!e.isPrimary)return;
      const {x,y,limit}=start.current;
      const dx=Math.max(-limit,Math.min(limit,e.clientX-x));
      const dy=Math.max(-limit,Math.min(0,e.clientY-y));
      e.currentTarget.style.translate=dx+'px '+dy+'px';
    }} onLostPointerCapture={release} onPointerCancel={release}>
    <img alt="" draggable="false" src={art('bone')}/>
  </button>;
}

const destinations=[
  ['books','Истории','stories'],['tree','Древо семьи','tree'],['album','Персонажи','characters'],
  ['letter','Отношения','relationships',letter],['camera','Моменты','moments',camera],['notes','Идеи','ideas']
];
export default function LittleFeltRoom({setSection,createCharacter,Button}){
  const scene=useRef(null);
  const puppy=useRef(null);
  const [light,setLight]=useState(true);
  const [labels,setLabels]=useState(()=>matchMedia('(hover:none)').matches||window.innerWidth<750);
  const [paused,setPaused]=useState(()=>{try{return localStorage.getItem('ssu-room-still')==='true'}catch{return false}});
  const [visible,setVisible]=useState(true);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    observer.observe(scene.current);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    document.documentElement.classList.toggle('still-felt',paused);
    try{localStorage.setItem('ssu-room-still',String(paused))}catch{}
  },[paused]);
  const still=paused||!visible;
  return <section className="felt-room" aria-label="Комната династии" ref={scene} data-still={still} data-light={light} data-labels={labels}>
    <div className="room-stage">
      <div className="room-window" aria-hidden="true"><img src={art('window')} alt=""/><img src={butterfly} alt=""/></div>
      <Pendant/><Pendant shape="star" weight={1.35}/>
      {destinations.map(([key,label,id,src])=><button type="button" key={key} className={'room-link room-'+key} aria-label={label} onClick={()=>setSection(id)}>
        <img draggable="false" alt="" src={src||art(key)}/>
        {key==='letter'&&<i className="felt-slip" aria-hidden="true"/>}
        {key==='books'&&<i className="felt-bookmark" aria-hidden="true"/>}
        <span><img src={art('label-'+key)} alt="" draggable="false"/></span>
      </button>)}
      <button type="button" className="room-lamp" aria-label="Свет в комнате" aria-pressed={light} onClick={()=>setLight(!light)}><img alt="" src={art('lamp')}/></button>
      <div className="room-dog"><img alt="" src={art('bed')}/><FeltMascot paused={still} jumpRef={puppy}/></div>
      <Bone onPlay={()=>puppy.current?.()}/>
    </div>
    <div className="room-controls">
      <button type="button" aria-label="Подписи предметов" aria-pressed={labels} onClick={()=>setLabels(!labels)}><Tags size={16}/><span>Подписи</span></button>
      <button type="button" aria-label={paused?'Включить движение':'Приостановить движение'} title={paused?'Включить движение':'Приостановить движение'} onClick={()=>setPaused(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
      {createCharacter && <Button icon={Plus} onClick={createCharacter}>Создать персонажа</Button>}
    </div>
  </section>;
}
