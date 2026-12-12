import React, {useEffect, useRef} from 'react';

const shapes = ['heart','star','bow','cloud','moon','flower','plumbob','blue','violet'];
const sets = {
  'Архив поколений':['plumbob','star'], 'Истории':['moon','cloud'],
  'Моменты':['bow','blue'], 'Отношения':['heart','flower'],
  'Древо семьи':['flower','plumbob'], 'Идеи':['violet','cloud']
};

export function Garland({title}) {
  return <span className="felt-garland" aria-hidden="true">
    {(sets[title] || ['star']).map((shape,i)=>
      <Pendant key={shape} shape={shape} weight={i ? 1.36 : 1}/>)}
  </span>;
}

export default function Pendant({shape='heart',weight=1}) {
  const ref=useRef(null);
  const index=shapes.indexOf(shape);
  useEffect(()=>{
    const node=ref.current;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let angle=0, speed=0, frame=0, last=0, near=false;
    const still=()=>reduce.matches || node.closest('[data-still=true],.still-felt');
    function stop(){
      cancelAnimationFrame(frame);
      frame=speed=angle=0;
      near=false;
      node.style.rotate='';
    }
    function tick(time){
      if(still())return stop();
      const dt=Math.min(.032,(time-last)/1000);
      last=time;
      speed+=(-68*angle/weight-5*speed)*dt;
      angle+=speed*dt;
      node.style.rotate=angle+'deg';
      if(Math.abs(speed)+Math.abs(angle)>.08) frame=requestAnimationFrame(tick);
      else stop();
    }
    function impulse(e){
      if(e.pointerType==='touch'||still())return;
      const rect=node.getBoundingClientRect();
      const dx=e.clientX-rect.left-rect.width/2;
      const distance=Math.hypot(dx,e.clientY-rect.bottom-rect.width*.25);
      if(distance>rect.width+50)near=false;
      if(near||distance>rect.width+25)return;
      near=true;
      speed=(dx<0?-1:1)*105/weight;
      if(!frame){
        last=performance.now();
        frame=requestAnimationFrame(tick);
      }
    }
    const observer=new IntersectionObserver(([entry])=>{
      node.toggleAttribute('data-away',!entry.isIntersecting);
      if(entry.isIntersecting)window.addEventListener('pointermove',impulse,{passive:true});
      else {window.removeEventListener('pointermove',impulse);stop()}
    });
    observer.observe(node);
    return ()=>{observer.disconnect();stop();window.removeEventListener('pointermove',impulse)};
  },[weight]);
  return <span aria-hidden="true" ref={ref} className={'felt-thread thread-'+shape}
    style={{'--period':(3.4*weight)+'s','--tile':(index%3*50)+'% '+(Math.floor(index/3)*50)+'%'}}>
    <span><i/></span>
  </span>;
}
