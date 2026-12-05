import React, { useState } from 'react';
import top from './assets/lettering/brand-top.webp';
import bottom from './assets/lettering/brand-bottom.webp';
import stories from './assets/lettering/stories.webp';
import ideas from './assets/lettering/ideas.webp';
import moments from './assets/lettering/moments.webp';
import './textile-heading.css';

// Each cut falls in the space between stitched letters in the original photograph.
const artwork = {
  'sim story universe': { material:'plush', lines:[[top,387,114,[0,160,387]], [bottom,352,114,[0,352]]] },
  'Истории': { material:'felt', lines:[[stories,631,135,[0,108,184,266,355,445,534,631]]] },
  'Идеи': { material:'embroidered', lines:[[ideas,427,126,[0,113,228,327,427]]] },
  'Моменты': { material:'padded', lines:[[moments,698,110,[0,133,222,328,408,497,573,698]]] }
};

export default function TextileHeading({ children, as:Tag='span', material=artwork[children]?.material, size, color='original', animation='spring' }) {
  const design=artwork[children];
  const [failed,setFailed]=useState(false);
  if (!design || design.material!==material || failed) return <Tag>{children}</Tag>;
  function tilt(e) {
    if(animation!=='spring'||e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rect=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--tilt',((e.clientX-rect.left)/rect.width-.5)*3+'deg');
  }
  return <Tag className="textile-heading" data-material={material} data-animation={animation} data-color={color}
    style={{'--word-width':size}} onPointerMove={tilt} onPointerLeave={e=>e.currentTarget.style.removeProperty('--tilt')}>
    <span className="textile-transcript">{children}</span>
    {design.lines.map(([src,w,h,cuts],row)=><span key={src} className="textile-line" aria-hidden="true" style={{aspectRatio:w+'/'+h}}>
      {cuts.slice(1).map((end,i)=>{
        const start=cuts[i], width=end-start;
        return <span key={start} className="textile-letter" style={{width:width/w*100+'%','--delay':(i+row)*24+'ms'}}>
          <img alt="" draggable="false" onError={()=>setFailed(true)} src={src} style={{width:w/width*100+'%',left:-start/width*100+'%'}}/>
        </span>;
      })}
    </span>)}
  </Tag>;
}
