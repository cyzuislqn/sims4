import React, { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, Heart, Camera, Flower2 } from 'lucide-react';
import AlbumPhoto from './AlbumPhoto.jsx';
import { LIFE_FIRSTS, readLifeFirst, hasLifeFirst } from './characterMilestones.js';
import './dossier.css';

const stages = [['newborn','Новорождённый','Инфант'],['infant','Младенец'],['toddler','Малыш'],['child','Ребёнок'],['teen','Подросток'],['young','Молодой взрослый','Молодой'],['adult','Взрослый'],['elder','Пожилой']];
const art=import.meta.glob('./assets/stages/*.webp',{eager:true,import:'default'});
const stageId=value=>stages.find(([,label,alias])=>value && (value===label || value===alias))?.[0];
const themes={romantic:'Розовый шёлк',nature:'Гербарий',dreamy:'Лунное небо',classic:'Льняной переплёт',creative:'Мастерская',cozy:'Тёплый дом'};
const facts={birth:'Дата рождения',gender:'Пол',family:'Семья',marital:'Семейное положение',orientation:'Ориентация',zodiac:'Знак зодиака',home:'Место проживания',education:'Образование'};
const looks={height:'Рост',build:'Телосложение',hair:'Волосы',eyes:'Цвет глаз',skin:'Цвет кожи',marks:'Особые приметы',style:'Стиль одежды'};
const periodFields={title:'Название периода',summary:'Краткое описание',bio:'Биография',start:'Начало периода',end:'Окончание периода',events:'Важные события',notes:'Заметки'};
const tabs=[['Профиль',Flower2],['История жизни',BookOpen],['Отношения',Heart],['Галерея',Camera]];
const categories=['Семья','Романтические отношения','Друзья','Знакомые','Бывшие партнёры','Конфликты','Другие'];
function category(type=''){
 const patterns=[/мама|папа|ребёнок|родствен|брат|сестр|бабуш|дедуш|тётя|дядя|племян|кузен|жена|муж/,/партнёр|тайная связь|любов/,/друг|подруга/,/знаком/,/бывш/,/враг|соперник|конфликт/];
 if(/бывш/.test(type))return categories[4];
 return categories[patterns.findIndex(p=>p.test(type))] || 'Другие';
}
function Excerpt({text,label='Читать подробнее'}){
 const ref=useRef(null),[open,setOpen]=useState(false),[long,setLong]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;const measure=()=>setLong(el.scrollHeight>parseFloat(getComputedStyle(el).lineHeight)*3+2);
 const observer=new ResizeObserver(measure);observer.observe(el);measure();return ()=>observer.disconnect();},[text]);
 if(!text)return null;
 return <div><p ref={ref} className={'ds-prose '+(open?'':'ds-clamp')}>{text}</p>{long&&<button className="ds-link" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Свернуть':label}<span aria-hidden="true" className="ds-chevron">⌄</span></button>}</div>;
}
const fabrics = {
 'О персонаже':'daisy', 'Черты характера':'hearts', 'Внешность':'sage', 'Увлечения':'hobby',
 'Мечты':'moon', 'Страхи':'rain', 'Секреты':'letter','Общая биография':'locket',
 'Любит':'hearts','Не любит':'rain'
};
function Heading({title,kind=fabrics[title]||'locket'}) {
 return <h3 className="ds-heading"><i aria-hidden="true" className={'ds-applique ds-art-'+kind}/>{title}</h3>;
}
function Note({title,text}){
 if(!text)return null;
 const kind=fabrics[title]||'locket';
 if(title==='Секреты')return <details className="ds-note ds-letter" data-fabric={kind}>
   <summary><Heading title={title}/><span className="ds-seal">Открыть секрет</span></summary>
   <Excerpt text={text}/>
 </details>;
 return <section className="ds-note" data-fabric={kind}><Heading title={title} kind={kind==='hobby'&&!/фото|снимк|камер/i.test(text)?'daisy':kind}/><Excerpt text={text} label={title==='Общая биография'?'Открыть биографию':'Читать подробнее'}/></section>;
}
function PersonPatch({person,onSelect,caption='Связанный персонаж'}){
 return <button type="button" className="ds-person-patch" onClick={()=>onSelect(person)}>
 {person.portrait_url?<img src={person.portrait_url} alt=""/>:<span aria-hidden="true">{person.name?.slice(0,1)}</span>}
 <span><small>{caption}</small><strong>{person.name}</strong></span><b aria-hidden="true">→</b></button>;
}
function Memory({title,when,text,kind='locket',children}){
 return <article className="ds-keepsake" data-fabric={kind}><Heading title={title} kind={kind}/>
 {when&&<small>{when}</small>}<Excerpt text={text} label="Раскрыть воспоминание"/>{children}</article>;
}
function Facts({entries}){
 const filled=entries.filter(([,v])=>v);
 return filled.length?<dl className="ds-facts">{filled.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>:null;
}
function Photos({photos,onStory,stories}){
 return <div className="ds-photos">{photos.map((p,i)=><figure key={p.id||i}><AlbumPhoto photos={photos} index={i} alt={p.caption||p.age_stage||'Фотография персонажа'}/><figcaption>{[p.age_stage,p.caption].filter(Boolean).join(' · ')}</figcaption>{stories.some(s=>s.id===p.story_id)&&<button className="ds-link" onClick={()=>onStory(stories.find(s=>s.id===p.story_id))}>Читать главу</button>}</figure>)}</div>;
}

export function DossierFields({form,set,stories}){
 const d=form.dossier||{},[stage,setStage]=useState(stageId(form.age)||'newborn');
 const write=(k,v)=>set('dossier',{...d,[k]:v});
 const period=d.periods?.[stage]||{};
 const setPeriod=(k,v)=>write('periods',{...d.periods,[stage]:{...period,[k]:v}});
 const fields=(labels,values,change)=>Object.entries(labels).map(([k,label])=><label className="form-field" key={k}><span>{label}</span><input value={values[k]||''} onChange={e=>change(k,e.target.value)}/></label>);
 return <div className="ds-editor">
 <details open><summary>Оформление и сведения</summary><div className="form-grid-two">
 <label className="form-field">Тема<select value={d.theme||''} onChange={e=>write('theme',e.target.value)}><option value="">По умолчанию</option>{Object.entries(themes).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label className="form-field">Возраст<input list="ds-ages" value={form.age||''} onChange={e=>set('age',e.target.value)}/><datalist id="ds-ages">{stages.map(([id,label])=><option key={id}>{label}</option>)}</datalist></label>
 {fields(facts,d,write)}{fields(looks,d,write)}{fields({likes:'Любит',dislikes:'Не любит'},d,write)}
 <label className="form-field">Черты характера (по одной на строку)<textarea value={(form.traits||[]).join('\n')} onChange={e=>set('traits',e.target.value.split('\n'))}/></label></div></details>
 <details><summary>Биографии по возрастам</summary><label className="form-field">Возрастной этап<select value={stage} onChange={e=>setStage(e.target.value)}>{stages.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
 {Object.entries(periodFields).map(([k,label])=><label className="form-field" key={k}>{label}<textarea rows={k==='bio'?6:2} value={period[k]||''} onChange={e=>setPeriod(k,e.target.value)}/></label>)}
 <label className="form-field">Статус записи<select value={period.status||''} onChange={e=>setPeriod('status',e.target.value)}><option value="">Не указан</option><option>Воспоминание</option><option>Планы</option></select></label><label className="form-field">Связанные истории<select multiple value={period.storyIds||[]} onChange={e=>setPeriod('storyIds',Array.from(e.target.selectedOptions,o=>o.value))}>{stories.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label></details>
 <details><summary>Памятные события</summary>
 {(d.memories||[]).map((event,index)=>{
   const update=(key,value)=>write('memories',d.memories.map((item,i)=>i===index?{...item,[key]:value}:item));
   return <fieldset key={event.id} className="ds-memory"><legend>{event.title||'Новое событие'}</legend>
     {fields({title:'Название события',when:'Когда это было'},event,update)}
     <label className="form-field">Возраст<select value={event.stage||''} onChange={e=>update('stage',e.target.value)}><option value="">Без привязки</option>{stages.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
     <label className="form-field">Описание<textarea value={event.text||''} onChange={e=>update('text',e.target.value)}/></label>
     <button type="button" onClick={()=>{if(window.confirm('Удалить это событие из досье?'))write('memories',d.memories.filter((_,i)=>i!==index));}}>Убрать событие</button>
   </fieldset>;
 })}
 <button type="button" onClick={()=>write('memories',[...(d.memories||[]),{id:crypto.randomUUID(),title:'',text:''}])}>Добавить событие</button>
 </details>
</div>;
}

export default function Dossier({c,characters,relationships,stories,moments,canEdit,onSelect,onEdit,onOpenStory,onOpenMoment,onRelationship,relationLabel,scales}){
 const [tab,setTab]=useState(0),[filter,setFilter]=useState('Все'),[photoFilter,setPhotoFilter]=useState('Все'),[allTraits,setAllTraits]=useState(false);
 const d=c.dossier||{},photos=(c.age_photos||[]).filter(p=>p?.url);
 const gallery=c.portrait_url&&!photos.some(p=>p.url===c.portrait_url)?[{url:c.portrait_url,caption:'Портрет'},...photos]:photos;
 const linked=moments.filter(m=>m.character_ids?.includes(c.id));
 const memories=(d.memories||[]).filter(e=>e.title||e.text||e.when);
 const memoryCard=e=><Memory key={e.id} title={e.title||'Событие'} when={e.when} text={e.text}/>;
 const storyIds=new Set([...photos.map(p=>p.story_id),...linked.map(m=>m.linked_story_id),...Object.values(d.periods||{}).flatMap(p=>p.storyIds||[])]);
 const relatedStories=stories.filter(s=>s.published && storyIds.has(s.id));
 const links=relationships.filter(r=>r.from_character===c.id||r.to_character===c.id);
 const tabId=useId();
 const current=stages.findIndex(([id])=>id===stageId(c.age));
 const style=d.theme||Object.keys(themes)[Array.from(String(c.id)).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%6];
 const chips=(values)=><div className="ds-chips">{values.filter(Boolean).map((v,i)=><span key={i}>{v}</span>)}</div>;
 return <div className="ds-book" data-theme={style}>
 <aside><figure className="ds-portrait">{c.portrait_url?<AlbumPhoto photos={[{url:c.portrait_url,caption:c.name}]} index={0} alt={c.name}/>:<div className="ds-initial">{c.name?.slice(0,1)||'✿'}</div>}<span aria-hidden="true" className="ds-corner-sprig"/><figcaption>{c.name}</figcaption></figure>
 <Facts entries={[[ 'Возраст',c.age],['Занятие',c.career],...Object.entries(facts).map(([k,label])=>[label,d[k]])]}/>
 <Note title="Увлечения" text={c.hobbies}/>{canEdit&&<button className="btn-soft" onClick={()=>onEdit(c)}>Редактировать досье</button>}</aside>
 <div className="ds-page"><header><small>ПЕРСОНАЖ</small><h2>{c.name}</h2>{chips([c.generation&&('Поколение '+c.generation),c.character_type,c.is_favorite&&'♥ Избранное',c.is_alive===false&&'В памяти семьи'])}</header>
 <nav aria-label="Разделы досье" role="tablist">{tabs.map(([label,Icon],i)=>
   <button key={label} role="tab" id={tabId+i} aria-controls={tabId+'-panel'} aria-selected={i===tab}
     tabIndex={i===tab?0:-1} onClick={()=>setTab(i)} onKeyDown={event=>{
       const target={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
       if(target===undefined)return;
       event.preventDefault();setTab(target);document.getElementById(tabId+target)?.focus();
     }}><Icon size={16}/>{label}</button>)}</nav>
 <div className="ds-content" key={tab} role="tabpanel" tabIndex={0} id={tabId+'-panel'} aria-labelledby={tabId+tab}>
 {tab===0&&<><div className="ds-pair"><Note title="О персонаже" text={c.personality}/>{c.traits?.length>0&&<section className="ds-note" data-fabric="hearts"><Heading title="Черты характера"/>{chips(allTraits?c.traits:c.traits.slice(0,6))}{c.traits.length>6&&<button className="ds-link" onClick={()=>setAllTraits(!allTraits)}>{allTraits?'Свернуть':'Все черты'}</button>}</section>}</div>
 {(c.appearance||Object.keys(looks).some(k=>d[k]))&&<section className="ds-note" data-fabric="sage"><Heading title="Внешность"/><Facts entries={Object.entries(looks).map(([k,l])=>[l,d[k]])}/><Excerpt text={c.appearance} label="Подробнее о внешности"/></section>}
 <div className="ds-pair">{[['Любит',d.likes],['Не любит',d.dislikes],['Мечты',c.dreams],['Страхи',c.fears],['Секреты',c.secrets],['Причина смерти',c.is_alive===false&&c.cause_of_death]].map(([title,text])=><Note key={title} title={title} text={text}/>)}</div>{chips(c.tags||[])}
 <button className="ds-link" onClick={()=>setTab(1)}>Открыть историю жизни →</button></>}
 {tab===1&&<><Note title="Общая биография" text={c.biography}/><div className="ds-timeline">{stages.map(([id,label],i)=>{
 const period=d.periods?.[id]||{}, pictures=photos.filter(p=>stageId(p.age_stage)===id),events=linked.filter(m=>stageId(m.age_stage)===id);
 const ids=new Set([...(period.storyIds||[]),...pictures.map(p=>p.story_id),...events.map(m=>m.linked_story_id)]);
 return <details key={id} data-stage={id} data-future={current>=0&&i>current} data-current={i===current}><summary><img src={art['./assets/stages/'+id+'.webp']} alt=""/><span><b>{label}</b>{i===current&&<em className="ds-now">Сейчас</em>}<small>{[current<0?'':i===current?'Текущий этап':i<current?'Пройденный этап':'Будущий этап',period.summary||(!period.bio?'Без биографии':'')].filter(Boolean).join(' · ')}</small>{period.bio&&!period.summary&&<span className="ds-stage-preview">{period.bio}</span>}</span></summary>
 <div className="ds-inner">{period.status&&chips([period.status])}{period.title&&<h4>{period.title}</h4>}<p>{[period.start,period.end].filter(Boolean).join(' — ')}</p><Excerpt text={period.bio}/><Note title="Важные события" text={period.events}/><Note title="Заметки" text={period.notes}/>
 {memories.filter(e=>e.stage===id).map(memoryCard)}{pictures.length>0&&<Photos photos={pictures} stories={stories} onStory={onOpenStory}/>}
 {events.map(m=><button className="ds-link" key={m.id} onClick={()=>onOpenMoment(m)}>{m.title}</button>)}
 {stories.filter(s=>ids.has(s.id)).map(s=><button className="ds-story" key={s.id} onClick={()=>onOpenStory(s)}>{s.cover_url&&<img src={s.cover_url} alt=""/>}<span>{s.title}<small>{s.subtitle}</small></span> →</button>)}
 {!Object.values(period).some(Boolean)&&!pictures.length&&!events.length&&!memories.some(e=>e.stage===id)&&<p>Записей пока нет.</p>}</div></details>})}</div>

 {relatedStories.length>0&&<section className="ds-note"><h3>Истории с участием персонажа</h3>{relatedStories.map(s=><button className="ds-story" key={s.id} onClick={()=>onOpenStory(s)}>{s.cover_url&&<img src={s.cover_url} alt=""/>}<span>{s.title}<small>{s.subtitle}</small></span> →</button>)}</section>}
 {(LIFE_FIRSTS.some(({key})=>hasLifeFirst(readLifeFirst(c,key)))||linked.length>0||memories.some(e=>!e.stage))&&
 <section className="ds-keepsakes"><h3>Ключевые события</h3>
 {LIFE_FIRSTS.map(({key,label})=>{
   const f=readLifeFirst(c,key);
   if(!hasLifeFirst(f))return null;
   const person=characters.find(v=>v.id===f.character_id);
   return <Memory key={key} title={label} when={f.when} text={f.description} kind={({first_love:'daisy',first_kiss:'hearts',first_intimacy:'moon'})[key]}>
     {person&&<PersonPatch person={person} onSelect={onSelect}/>}
   </Memory>;
 })}
 {memories.filter(e=>!e.stage).map(memoryCard)}
 {linked.map(m=><Memory key={m.id} title={m.title} when={[m.event_date,m.age_stage].filter(Boolean).join(' · ')} text={m.description} kind="locket">
   {m.cover_url&&<img className="ds-memory-photo" src={m.cover_url} alt="" loading="lazy"/>}
   {characters.filter(person=>person.id!==c.id&&m.character_ids.includes(person.id)).map(person=><PersonPatch key={person.id} person={person} onSelect={onSelect}/>)}
   <button className="ds-link" onClick={()=>onOpenMoment(m)}>Открыть момент →</button>
   {relatedStories.filter(story=>story.id===m.linked_story_id).map(story=><button key={story.id} className="ds-link" onClick={()=>onOpenStory(story)}>{story.title} →</button>)}
 </Memory>)}</section>}</>}
 {tab===2&&<><label className="ds-filter">Связи <select value={filter} onChange={e=>setFilter(e.target.value)}>{['Все',...new Set(links.map(r=>category(r.type)))].map(v=><option key={v}>{v}</option>)}</select></label>
 {links.filter(r=>filter==='Все'||category(r.type)===filter).map(r=>{const other=characters.find(v=>v.id===(r.from_character===c.id?r.to_character:r.from_character));return <section className="ds-note ds-relationship" key={r.id}>{other?<PersonPatch person={other} onSelect={onSelect} caption={[relationLabel(r,c.id,characters),r.status].filter(Boolean).join(' · ')}/>:<h3>Персонаж удалён</h3>}<Excerpt text={r.description} label="Подробнее об отношениях"/><details className="ds-rel-details"><summary>Подробнее о связи</summary><Facts entries={scales.map(scale=>[scale.label,r[scale.key]!=null?String(r[scale.key])+' / 100':null])}/>{chips(r.tags||[])}{other&&linked.filter(m=>m.character_ids.includes(other.id)).map(m=><button key={m.id} className="ds-link" onClick={()=>onOpenMoment(m)}>{m.title}</button>)}</details>{canEdit&&<button className="ds-link" onClick={()=>onRelationship(r)}>Изменить связь</button>}</section>})}
 {!links.length&&<p>Связей пока нет.</p>}{canEdit&&<button className="ds-link" onClick={()=>onRelationship({from_character:c.id})}>Добавить связь</button>}</>}
 {tab===3&&<>{gallery.length?<><label className="ds-filter">Фотографии <select value={photoFilter} onChange={e=>setPhotoFilter(e.target.value)}>{['Все',...new Set(gallery.flatMap(p=>[p.age_stage,p.category]).filter(Boolean))].map(x=><option key={x}>{x}</option>)}</select></label><Photos photos={gallery.filter(p=>photoFilter==='Все'||[p.age_stage,p.category].includes(photoFilter))} stories={stories} onStory={onOpenStory}/></>:<p>Фотографий в альбоме пока нет.</p>}</>}
 </div></div></div>;
}
