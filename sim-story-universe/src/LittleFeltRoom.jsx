import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Tags } from 'lucide-react';
import FeltMascot from './FeltMascot.jsx';
import star from './assets/moment-star.webp';
import camera from './assets/appliques/hobby.webp';
import letter from './assets/appliques/letter.webp';
import butterfly from './assets/meadow/amber.webp';

const assets = import.meta.glob('./assets/room/*.webp', {eager:true, import:'default'});
const art = key => assets['./assets/room/'+key+'.webp'];
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Pendant({shape='heart', weight=1}) {
  const thread = useRef(null);
  useEffect(()=>{
    const node=thread.current;
    let angle=0, speed=0, frame=0, last=0;
    function tick(time){
      const dt=Math.min(.03,(time-last)/1000);
      last=time;
      speed+=(-68*angle/weight-5*speed)*dt;
      angle+=speed*dt;
      node.style.rotate=angle+'deg';
      if(Math.abs(speed)+Math.abs(angle)>.08) frame=requestAnimationFrame(tick);
      else stop();
    }
    function stop(){
      cancelAnimationFrame(frame);
      frame=speed=angle=0;
      node.style.rotate='';
    }
    function impulse(e){
      if(frame||reduced()||node.closest('[data-still=true],.still-felt'))return;
      speed=(e.clientX<node.getBoundingClientRect().left+node.offsetWidth/2?1:-1)*100/weight;
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
    node.addEventListener('pointerenter',impulse);
    return ()=>{stop();node.removeEventListener('pointerenter',impulse)};
  },[weight]);
  return <span aria-hidden="true" ref={thread} className={'felt-thread thread-'+shape} style={{'--period':(3.4*weight)+'s'}}>
    <span><img draggable="false" alt="" src={shape==='heart'?art('heart'):star}/></span>
  </span>;
}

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
export default function LittleFeltRoom({characters,setSection,openCharacter,createCharacter,Button}){
  const scene=useRef(null);
  const puppy=useRef(null);
  const [light,setLight]=useState(true);
  const [labels,setLabels]=useState(()=>matchMedia('(hover:none)').matches||window.innerWidth<750);
  const [paused,setPaused]=useState(()=>{try{return localStorage.getItem('ssu-room-still')==='true'}catch{return false}});
  const [visible,setVisible]=useState(true);
  const portraits=characters.filter(c=>c.portrait_url).sort((a,b)=>Number(!!b.is_favorite)-Number(!!a.is_favorite)).slice(0,7);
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
        {key==='tree'&&portraits.slice(2).map(c=><img key={c.id} alt="" className="tree-portrait" src={c.portrait_url}/>)}
        <span>{label}</span>
      </button>)}
      <div className="room-prints">{portraits.slice(0,2).map(c=><button type="button" key={c.id} aria-label={'Досье · '+c.name} title={c.name} onClick={()=>openCharacter(c)}>
        <img src={c.portrait_url} alt=""/>
      </button>)}</div>
      <button type="button" className="room-lamp" aria-label="Свет в комнате" aria-pressed={light} onClick={()=>setLight(!light)}><img alt="" src={art('lamp')}/></button>
      <div className="room-dog"><img alt="" src={art('bed')}/><FeltMascot paused={still} jumpRef={puppy}/></div>
      <Bone onPlay={()=>puppy.current?.()}/>
    </div>
    <div className="room-controls">
      <button type="button" aria-label="Подписи предметов" aria-pressed={labels} onClick={()=>setLabels(!labels)}><Tags size={16}/><span>Подписи</span></button>
      <button type="button" aria-label={paused?'Включить движение':'Приостановить движение'} title={paused?'Включить движение':'Приостановить движение'} onClick={()=>setPaused(!paused)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
      <Button icon={Plus} onClick={createCharacter}>Создать персонажа</Button>
    </div>
  </section>;
}
