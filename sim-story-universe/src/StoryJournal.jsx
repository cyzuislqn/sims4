import React,{useEffect,useRef,useState} from 'react';
import AlbumPhoto from './AlbumPhoto.jsx';
import {storyBlocks,styles,safeLink} from './journalFormat.js';
import './journal.css';

function marked(run,i){
 let t=run.text;
 if(run.bold)t=<strong>{t}</strong>;
 if(run.italic)t=<em>{t}</em>;
 if(run.underline)t=<u>{t}</u>;
 if(safeLink(run.href))t=<a href={safeLink(run.href)}>{t}</a>;
 return <React.Fragment key={i}>{t}</React.Fragment>;
}
function Passage({block:b,people,openPerson,recognize}){
 const content=b.runs?.length&&b.runs.map(r=>r.text).join('')===b.text?b.runs.map(marked):b.text;
 if(b.type==='divider')return <hr className="sj-thread" data-tone={b.tone}/>;
 if(b.type==='heading')return <h3 className="sj-scene">{content}</h3>;
 if(b.type==='paragraph'||!styles[b.type]){
   if(typeof content!=='string'||!recognize)return <p>{content}</p>;
   return content.split(/\r?\n/).map((line,i)=>line.trim()?<p key={i} className={/^\s*[—–]\s*\S/.test(line)?'sj-speech':undefined}>{line}</p>:null);
 }
 const person=people.find(p=>p.id===b.character_id);
 return <aside className={'sj-insert sj-'+b.type} data-tone={b.tone}><small>{styles[b.type]}</small>
 {person&&(openPerson?<button type="button" onClick={()=>openPerson(person)}>{person.name}</button>:<b>{person.name}</b>)}<p>{content}</p></aside>;
}
function readValue(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function remember(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
export default function StoryJournal({story,stories=[],chapters=[],characters=[],moments=[],onStory,onPerson,onEdit,onBack,preview=false}){
 const blocks=storyBlocks(story),settings=blocks[0]?.journal||{};
 const chapter=chapters.find(c=>c.id===story.chapter_id);
 const siblings=stories.filter(s=>s.chapter_id===story.chapter_id).sort((a,b)=>new Date(a.created_at||0)-new Date(b.created_at||0));
 const index=siblings.findIndex(s=>s.id===story.id);
 const photos=blocks.filter(b=>b.type==='image'&&b.url);
 const cover=story.cover_url||photos[0]?.url;
 const people=characters.filter(c=>settings.people?.includes(c.id)||blocks.some(b=>b.character_id===c.id)||
   moments.some(m=>m.linked_story_id===story.id&&m.character_ids?.includes(c.id))||
   c.age_photos?.some(p=>p.story_id===story.id)||Object.values(c.dossier?.periods||{}).some(p=>p.storyIds?.includes(story.id)));
 const groups=[];
 for(const [i,b] of blocks.entries()){
   if(b.type==='image'&&b.url){
     const last=groups.at(-1);
     if(last?.photos&&settings.photoLayout!=='single'&&last.photos.length<3)last.photos.push(b);
     else groups.push({i,photos:[b]});
   }else groups.push({i,b});
 }
 const scenes=groups.filter(g=>g.b?.type==='heading');
 const body=useRef(null),progress=useRef(null),kitten=useRef(null);
 const positionKey='ssu-reading-'+story.id;
 const [saved]=useState(()=>preview?0:readValue(positionKey,0));
 const [prefs,setPrefs]=useState(()=>readValue('ssu-reading-settings',{}));
 function change(k,v){const p={...prefs,[k]:v};setPrefs(p);remember('ssu-reading-settings',p);}
 useEffect(()=>{
   const root=body.current.closest('.modal-body');if(!root)return;
   root.scrollTop=0;
   const update=()=>{
     const start=body.current.getBoundingClientRect().top-root.getBoundingClientRect().top+root.scrollTop;
     const percent=Math.max(0,Math.min(100,100*(root.scrollTop-start)/Math.max(1,body.current.offsetHeight-root.clientHeight)));
     progress.current.value=percent;
     if(!preview&&story.id&&root.scrollTop>0)remember(positionKey,root.scrollTop);
   };
   const observer=new ResizeObserver(update);observer.observe(body.current);
   const visible=new IntersectionObserver(([e])=>{kitten.current?.classList.toggle('sj-awake',e.isIntersecting);},{root});
   if(kitten.current)visible.observe(kitten.current);
   root.addEventListener('scroll',update,{passive:true});
   return ()=>{root.removeEventListener('scroll',update);observer.disconnect();visible.disconnect();};
 },[story.id,preview,positionKey]);
 const goto=i=>body.current.querySelector('[data-scene="'+i+'"]')?.scrollIntoView({block:'start'});
 return <article className="sj" data-theme={settings.theme||'rose'} data-quiet={!!prefs.quiet} style={{'--sj-size':(prefs.size||18)+'px','--sj-width':(prefs.width||72)+'ch'}}>
 <progress ref={progress} className="sj-progress" max="100" defaultValue="0" aria-label="Прогресс чтения"/>
 <div className="sj-tools"><nav aria-label="Путь к главе">{onBack&&<button type="button" onClick={onBack}>← Истории</button>}{chapter&&<span> / {chapter.title}</span>}</nav>
 <details><summary>Настройки чтения</summary><div><label>Размер текста <select value={prefs.size||18} onChange={e=>change('size',+e.target.value)}>{[16,18,20,22].map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Ширина строки <select value={prefs.width||72} onChange={e=>change('width',+e.target.value)}>{[60,72,80].map(n=><option key={n}>{n}</option>)}</select></label>
 <label><input type="checkbox" checked={!!prefs.quiet} onChange={e=>change('quiet',e.target.checked)}/> Минимум декора</label></div></details></div>
 <header key={story.id} className="sj-cover">
 {cover&&<div className="sj-print"><AlbumPhoto photos={[{url:cover,caption:story.title}]} index={0} alt={story.title||'Обложка главы'}/></div>}
 <div className="sj-title">{(chapter||index>=0)&&<small>{[chapter?.title,index>=0&&('Глава '+(index+1))].filter(Boolean).join(' · ')}</small>}
 <h1>{story.title}</h1>{story.subtitle&&<p>{story.subtitle}</p>}
 <div className="sj-labels">{[story.mood,...(story.tags||[])].filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}</div></div>
 <div ref={kitten} className="sj-kitten" aria-hidden="true"/></header>
 {saved>100&&<button type="button" className="sj-resume" onClick={()=>body.current.closest('.modal-body').scrollTo({top:saved})}>Продолжить чтение</button>}
 {scenes.length>0&&<details className="sj-index"><summary>Сцены главы · {scenes.length}</summary>{scenes.map(g=><button type="button" key={g.i} onClick={()=>goto(g.i)}>{g.b.text}</button>)}</details>}
 <div className="sj-body" ref={body}>
 {story.quote&&<blockquote className="sj-epigraph">{story.quote}</blockquote>}
 {groups.map(({i,b,photos:group})=>group?<div className="sj-gallery" key={i} data-count={group.length}>{group.map((p,j)=><figure className="sj-print" key={j}><AlbumPhoto photos={photos} index={photos.indexOf(p)} alt={p.alt||p.caption||'Фотография главы'}/>{p.caption&&<figcaption>{p.caption}</figcaption>}</figure>)}</div>:<div key={i} data-scene={b.type==='heading'?i:undefined}><Passage block={b} people={people} openPerson={onPerson} recognize={settings.recognize!==false}/></div>)}
 </div>
 <footer className="sj-end">
 {people.length>0&&<section><h3>Персонажи этой истории</h3><div className="sj-cast">{people.map(c=><button type="button" key={c.id} disabled={!onPerson} onClick={()=>onPerson?.(c)}>{c.portrait_url&&<img src={c.portrait_url} loading="lazy" alt=""/>}{c.name}</button>)}</div></section>}
 {index>=0&&<nav aria-label="Главы">{siblings[index-1]&&<button type="button" onClick={()=>onStory(siblings[index-1])}><small>← Предыдущая глава</small>{siblings[index-1].title}</button>}<span>{index+1} / {siblings.length}</span>{siblings[index+1]&&<button type="button" onClick={()=>onStory(siblings[index+1])}><small>Следующая глава →</small>{siblings[index+1].title}</button>}</nav>}
 {onEdit&&<button type="button" onClick={()=>onEdit(story)}>Редактировать главу</button>}</footer></article>;
}
