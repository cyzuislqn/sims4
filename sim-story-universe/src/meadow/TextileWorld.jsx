import React, { useEffect, useRef, useState } from 'react';
import hills from '../assets/meadow/hills.webp';
import willow from '../assets/meadow-edge/willow.webp';
import wildflowers from '../assets/meadow-edge/wildflowers.webp';
import './textile.css';

const images = import.meta.glob('../assets/meadow/*.webp', { eager: true, import: 'default' });
const art = name => images[`../assets/meadow/${name}.webp`];
const actions = { idle:'Постоять', walk:'Гулять', graze:'Пастись', jump:'Прыгнуть', sleep:'Спать' };
const paths = [[15,36,77],[48,67,86],[62,74,63]];
const pose = { graze:'graze', sleep:'sleep', jump:'leap' };
const objects = [
  ['cloud','Облако',69,23,11,'sky'], ['blossom','Цветущая вишня',14,54,10,'tree'],
  ['apple','Яблоня',86,48,9,'tree'], ['cottage','Домик',24,52,10,'house'],
  ['berry','Ягодный куст',31,52,4,'plant'], ['pond','Пруд',81,88,16,'water'],
  ['rose','Шиповник',4,92,9,'plant'], ['daisy','Ромашки',88,94,6,'plant'],
  ['grass','Травы',42,99,7,'plant'], ['pebbles','Камушки',66,94,4,'stone'],
  ['amber','Медовая бабочка',39,49,2.7,'fly'], ['pink','Розовая бабочка',83,64,2.3,'fly']
];

function Animal({ index, active, reduced, selected, command, select }) {
  const button = useRef(null);
  const [left,right,baseline] = paths[index];
  const initial = ['idle','graze','idle'][index];
  const model = useRef({ x:(left+right)/2, direction:index===1?-1:1, state:initial, age:0, duration:3+index, turn:0 });
  const [frame,setFrame] = useState(index===2?'lamb':pose[initial] || 'curious');
  const [interested,interest] = useState(false);
  useEffect(()=>{
    if (!command) return;
    Object.assign(model.current,{state:command.action, age:0, duration:command.action==='jump'?.85:5,turn:0});
  },[command]);
  useEffect(()=>{
    const m=model.current, el=button.current;
    let handle, last;
    function draw(now){
      const dt=active && !reduced && last!==undefined?Math.min((now-last)/1000,.08):0;
      last=now;
      if (!selected) m.age+=dt;
      if (m.age>m.duration) {
        const choices=['idle','walk','walk','graze','sleep','jump'];
        m.state=choices[Math.floor(Math.random()*choices.length)];
        m.age=0; m.duration=m.state==='jump'?.85:3+Math.random()*5;
      }
      const moving=m.state==='walk' && !selected && !reduced;
      if (moving) {
        m.x+=dt*2.7*m.direction;
        if(m.x>=right || m.x<=left) {
          m.x=Math.min(right,Math.max(left,m.x)); m.direction*=-1; m.turn=.38;
        }
      }
      m.turn=Math.max(0,m.turn-dt);
      const step=Math.floor(m.age*5)%4;
      const next=m.turn>0?'turn':m.state==='idle' && (interested || selected)?'curious':
        moving?['stand','stride-a','stand','stride-b'][step]:pose[m.state] || (index===2?'lamb':'stand');
      if(el.dataset.frame!==next){el.dataset.frame=next;setFrame(next);}
      el.style.left=m.x+'%';
      const jump=m.state==='jump'&&!reduced?Math.sin(Math.PI*Math.min(1,m.age/.72))*23:0;
      const bounce=moving?Math.abs(Math.sin(m.age*Math.PI*2.5))*2:0;
      el.style.setProperty('--lift',-(jump+bounce)+'px');
      el.style.setProperty('--face',m.direction);
      el.style.setProperty('--squash',m.state==='jump'&&!reduced?1-.075*Math.exp(-((m.age-.74)**2)/.003):1);
      if(active&&!reduced) handle=requestAnimationFrame(draw);
    }
    draw(performance.now());
    return ()=>cancelAnimationFrame(handle);
  },[active,reduced,selected,interested,command,index,left,right]);
  return <button ref={button} className={'textile-lamb sheep-hit lamb-'+index} style={{bottom:(100-baseline)+'%'}}
    aria-label={'Овечка '+(index+1)} aria-expanded={selected}
    onPointerEnter={e=>{if(e.pointerType==='mouse')interest(true);}} onPointerLeave={()=>interest(false)}
    onFocus={()=>interest(true)} onBlur={()=>interest(false)} onClick={e=>select(index,e.currentTarget)}>
    <span><img src={art(frame)} alt="" draggable="false"/></span>
  </button>;
}

function Ornament({ item, index, reduced }) {
  const [name,label,x,y,size,kind]=item;
  const image=useRef(null);
  const animate=()=>{
    if(reduced)return;
    image.current.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());
    image.current.animate([{transform:'rotate(0)'},{transform:'translateY(-5px) rotate(-5deg)'},{transform:'rotate(3deg)'},{transform:'rotate(0)'}],{duration:680,easing:'ease-in-out'});
  };
  return <button type="button" className={'felt-object '+kind} aria-label={label} onClick={animate}
    style={{left:x+'%',bottom:(100-y)+'%','--size':size+'%','--delay':(-index*1.73)+'s',zIndex:kind==='fly'?4:y>90?3:1}}>
    <span><img ref={image} alt="" draggable="false" src={art(name)}/></span>
  </button>;
}

export default function TextileWorld({active,reduced}){
  const [selected,setSelected]=useState(null), [commands,setCommands]=useState({});
  const opener=useRef(null),menu=useRef(null),stage=useRef(null);
  function close(){setSelected(null);opener.current?.focus({preventScroll:true});}
  useEffect(()=>{if(selected!==null)menu.current?.querySelector('button')?.focus({preventScroll:true});},[selected]);
  useEffect(()=>{
    const canvas=stage.current;
    if (!active || reduced) return;
    let pending=0;
    function update(){
      pending=0;
      const rect=canvas.getBoundingClientRect();
      const depth=(window.innerHeight-rect.top)/rect.height;
      const range=(start,end)=>Math.max(0,Math.min(1,(depth-start)/(end-start)));
      canvas.style.setProperty('--willow-open',range(0,.54));
      canvas.style.setProperty('--flowers-open',range(.14,.78));
      canvas.style.setProperty('--hills-open',range(.18,.93));
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(update);}
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    return ()=>{
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
    };
  },[active,reduced]);
  function parallax(e){
    if(reduced || !active || e.pointerType!=='mouse')return;
    const rect=stage.current.getBoundingClientRect();
    stage.current.style.setProperty('--pan',((e.clientX-rect.left)/rect.width-.5)*8+'px');
  }
  return <div ref={stage} className="textile-world" data-paused={!active||reduced} onPointerMove={parallax}
    onPointerLeave={()=>stage.current.style.setProperty('--pan','0px')} onKeyDown={e=>{if(e.key==='Escape'&&selected!==null)close();}}>
    <img className="textile-hills" src={hills} alt="" onClick={()=>setSelected(null)}/>
    <div className="meadow-embroidery" aria-hidden="true">
      <span className="willow-stem"><img alt="" src={willow}/></span>
      <span className="flower-stem"><img alt="" src={wildflowers}/></span>
    </div>
    {objects.map((item,index)=><Ornament key={item[0]} item={item} index={index} reduced={reduced}/>)}
    {paths.map((_,index)=><Animal key={index} index={index} active={active} reduced={reduced} selected={selected===index} command={commands[index]}
      select={(i,el)=>{opener.current=el;setSelected(i);}}/>)}
    {selected!==null && <div ref={menu} className="meadow-menu" role="group" aria-label={'Управление овечкой '+(selected+1)}>
      <header><strong>Овечка {selected+1}</strong><button aria-label="Закрыть управление" onClick={close}>×</button></header>
      <div>{Object.entries(actions).map(([action,label])=><button key={action} onClick={()=>{
        setCommands(old=>({...old,[selected]:{action}}));close();
      }}>{label}</button>)}</div>
    </div>}
  </div>;
}
