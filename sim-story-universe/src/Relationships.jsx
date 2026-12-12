import React,{useState} from 'react';
import {Garland} from './FeltHangingDecoration.jsx';
import AlbumPhoto from './AlbumPhoto.jsx';

const categories=['Романтика','Семья','Дружба','Конфликты','Бывшие','Тайные','Знакомые','Работа','Другие'];
const types=['жена|муж|партнёр','мама|папа|бабушка|дедушка|тётя|дядя|племянник/племянница|брат/сестра|двоюродный брат/сестра|ребёнок|внук/внучка|родственник','друг|лучшая подруга/лучший друг','враг|соперник','бывший','тайная связь','сосед|знакомый|одноклассник|одногруппник','коллега|учитель|ученик|начальник|подчинённый|наставник'].map(s=>s.split('|'));
const reverse={мама:'ребёнок',папа:'ребёнок',ребёнок:'родитель',бабушка:'внук/внучка',дедушка:'внук/внучка','внук/внучка':'бабушка/дедушка',тётя:'племянник/племянница',дядя:'племянник/племянница','племянник/племянница':'тётя/дядя',жена:'супруг',муж:'супруга',начальник:'подчинённый',подчинённый:'начальник',учитель:'ученик',ученик:'учитель',наставник:'подопечный'};
const ids=r=>[r.from_character,r.to_character];
const find=(people,id)=>people.find(p=>p.id===id);
const category=r=>categories[types.findIndex(list=>list.includes(r.type))]||'Другие';
const book=r=>r.scrapbook||{};
const unique=list=>[...new Set(list.filter(Boolean))];
const split=s=>unique(s.split(',').map(x=>x.trim()));
const traits=split('Близкие,Тёплые,Доверительные,Заботливые,Романтичные,Страстные,Спокойные,Поверхностные,Нейтральные,Напряжённые,Конфликтные,Токсичные,Зависимые,Манипулятивные,Нестабильные,Холодные,Отчуждённые,Противоречивые,Неопределённые');
const dynamics=split('Стабильные,Постепенно сближаются,Активно сближаются,Постепенно отдаляются,Переживают конфликт,Восстанавливают отношения,Находятся в неопределённости,Прекратили общение,Неизвестно');
const meeting={place:'Где познакомились',when:'Дата или игровой период',how:'Обстоятельства',meeting:'История знакомства'};
const notes={together:'Что объединяет',apart:'Что разделяет',conflict:'Причины конфликтов',questions:'Неразрешённые вопросы',now:'Текущее положение',notes:'Дополнительные заметки'};
const perspective={feel:'Что чувствует',see:'Как воспринимает другого',wish:'Чего хочет от связи',hide:'Что скрывает',fear:'Чего опасается',past:'Как относится к совместному прошлому',notes:'Заметки'};
const eventText={period:'Дата или игровой период',age:'Возрастные этапы',summary:'Краткое описание',text:'Полное описание',notes:'Заметки'};
const eventTypes=split('Первое знакомство,Начало общения,Сближение,Начало дружбы,Появление симпатии,Первое свидание,Первый поцелуй,Начало отношений,Совместная поездка,Важный разговор,Ссора,Конфликт,Примирение,Предательство,Помолвка,Свадьба,Расставание,Возобновление общения,Прекращение общения');
const tabs=['Обзор','История отношений','Восприятие друг друга','Совместные моменты','Связанные истории'];

export function relationLabel(r,id){
  return id===(book(r).roleId||r.to_character) && Object.hasOwn(reverse,r.type) ? reverse[r.type] : r.type;
}
function theme(r){
  const b=book(r);
  if(r.status==='Завершена'||r.type==='бывший')return 4;
  if(r.status==='Скрытая'||['Скрытая связь','Тайная связь'].includes(b.visibility)||r.type==='тайная связь')return 5;
  if(r.status==='Сложно'||b.traits?.some(t=>['Конфликтные','Напряжённые','Противоречивые'].includes(t)))return 3;
  return categories.indexOf(category(r));
}
function Patch({tile}){
  return <i aria-hidden="true" className="ra-art" style={{backgroundPosition:(tile%3*50)+'% '+(Math.floor(tile/3)*50)+'%'}}/>;
}
function RelationshipThread({tone}){
  return <span aria-hidden="true" className="ra-thread">
    {tone!==4&&<svg viewBox="0 0 120 52"><path d="M0 16 Q22 48 53 24 C80 -9 83 44 58 31 Q47 26 39 15 Q64 55 120 14"/></svg>}
    {tone<7&&<Patch tile={tone===6?2:tone}/>}
  </span>;
}
function Portrait({p}){
  return <span className="ra-frame">{p?.portrait_url?<img src={p.portrait_url} alt="" loading="lazy"/>:p?.name?.[0]||'—'}</span>;
}
function Pair({r,people,open}){
  return <div className="ra-pair">{ids(r).map((id,i)=>{
    const p=find(people,id);
    const Name=open&&p?'button':'span';
    return <React.Fragment key={i}>{i===1&&<RelationshipThread tone={theme(r)}/>}
      <Name className="ra-name" onClick={open&&p?()=>open(p):undefined}><Portrait p={p}/>{p?.name||'Персонаж удалён'}</Name>
    </React.Fragment>
  })}</div>;
}
function Chips({values=[]}){
  return values?.length?<div className="ra-chips">{values.map(v=><span key={v}>{v}</span>)}</div>:null;
}
function Select({label,options,value='',set,empty='Все'}){
  return <label>{label}<select value={value} onChange={e=>set(e.target.value)}>
    {empty&&<option value="">{empty}</option>}
    {options.map(x=>typeof x==='object'?<option key={x.id} value={x.id}>{x.name||x.title}</option>:<option key={x}>{x}</option>)}
  </select></label>;
}
function Action({active,children,...rest}){
  return <button type="button" className={'btn '+(active?'btn-primary':'btn-soft')} data-plush="soft" {...rest}>{children}</button>;
}
export function RelationshipsPage({relationships:rows,characters:people,onCreate,onOpen,canEdit}){
  const [filters,setFilters]=useState({});
  const [mode,setMode]=useState(false);
  const [sort,setSort]=useState('Недавно обновлённые');
  const f=filters;
  const set=(key,v)=>setFilters(prev=>({...prev,[key]:v,...(key==='first'&&prev.second===v?{second:''}:{})}));
  const options=(key,label,list)=><Select label={label} empty={mode&&key==='first'?'':'Все'} options={list} set={v=>set(key,v)} value={f[key]}/>;
  const name=r=>ids(r).map(id=>find(people,id)?.name).join(' ');
  const hits=rows.filter(r=>{
    const b=book(r);
    return [name(r),r.description,r.type,...r.tags||[]].join(' ').toLowerCase().includes((f.q||'').trim().toLowerCase())
      && [f.first,f.second].every(id=>!id||ids(r).includes(id))
      && (!f.type||f.type===r.type)&&(!f.category||f.category===category(r))
      && (!f.status||r.status===f.status)&&(!f.trait||b.traits?.includes(f.trait))
      && (!f.dynamic||b.dynamic===f.dynamic)&&(!f.tag||r.tags?.includes(f.tag))
      && (!f.gen||ids(r).some(id=>String(find(people,id)?.generation)===f.gen));
  }).sort((a,b)=>sort==='По имени'?name(a).localeCompare(name(b),'ru'):sort==='По типу'?a.type.localeCompare(b.type,'ru'):
    String(sort==='Недавно добавленные'?b.created_at:b.updated_at).localeCompare(String(sort==='Недавно добавленные'?a.created_at:a.updated_at)));
  const person=find(people,f.first);
  return <div className="page-content ra">
    <header className="ra-top"><h1>Отношения <Garland title="Отношения"/></h1>
      {canEdit&&<Action active onClick={onCreate}>＋ Создать связь</Action>}
    </header>
    <div className="ra-bar">
      <Action active={!mode} onClick={()=>{setMode(false);setFilters({})}}>Все связи · {rows.length}</Action>
      <Action active={mode} onClick={()=>{setMode(true);setFilters({first:f.first||people[0]?.id})}}>По персонажам</Action>
      {['Активна','Завершена'].map((v,i)=><Action key={v} active={f.status===v} onClick={()=>set('status',f.status===v?'':v)}>{i?'Завершённые':'Активные'} · {rows.filter(r=>r.status===v).length}</Action>)}
    </div>
    <section className="ra-tools">
      <input type="search" aria-label="Поиск связей" placeholder="Имя, описание или тег…" value={f.q||''} onChange={e=>set('q',e.target.value)}/>
      {options('first','Персонаж',people)}
      {options('category','Категория',categories)}
      <Select label="Сортировка" value={sort} empty="" options={['Недавно обновлённые','Недавно добавленные','По имени','По типу']} set={setSort}/>
      <Action onClick={()=>{setFilters({});setMode(false);setSort('Недавно обновлённые')}}>Сбросить</Action>
      <details><summary>Ещё фильтры · найдено {hits.length}</summary><div className="ra-fields">
        {options('second','Второй персонаж',people.filter(p=>p.id!==f.first))}
        {options('type','Тип',unique(rows.map(r=>r.type)))}
        {options('status','Статус',unique(rows.map(r=>r.status)))}
        {options('trait','Характер',unique(rows.flatMap(r=>book(r).traits||[])))}
        {options('dynamic','Динамика',dynamics)}
        {options('gen','Поколение',unique(people.map(p=>p.generation)).map(String))}
        {options('tag','Тег',unique(rows.flatMap(r=>r.tags||[])))}
      </div></details>
    </section>
    {mode&&person&&<h2 className="ra-owner"><Portrait p={person}/>{person.name}</h2>}
    {!hits.length&&<p>Связей по этому запросу нет.</p>}
    {(mode?categories:['']).map(group=>{
      const list=group?hits.filter(r=>category(r)===group):hits;
      return list.length?<section key={group}>{group&&<h2>{group}</h2>}<div className="ra-grid">
        {list.map(r=><article key={r.id} className="ra-card" data-tone={theme(r)}>
          <div className="ra-label"><strong>{mode&&person?relationLabel(r,person.id):r.type}</strong><small>{r.status}</small></div>
          <Pair r={r} people={people}/><Chips values={book(r).traits?.slice(0,3)}/>
          {r.description&&<p>{r.description.slice(0,200)}</p>}
          <button type="button" aria-label={'Открыть досье · '+name(r)+' · '+r.type} onClick={()=>onOpen(r)}>Открыть досье <span>→</span></button>
        </article>)}
      </div></section>:null
    })}
  </div>;
}

function Texts({fields,data}){
  return Object.entries(fields).map(([k,label])=>{
    const text=data?.[k];
    if(!text)return null;
    return text.length>240?<details key={k}><summary>{label} · читать полностью</summary><p>{text}</p></details>:
      <section key={k}><h4>{label}</h4><p>{text}</p></section>;
  });
}
function Album({photos=[],events,links}){
  if(!photos.length)return null;
  return <div className="ra-photos">{photos.map((p,i)=><figure key={p.id}>
    <AlbumPhoto photos={photos} index={i} alt={p.caption||'Совместный снимок'}/>
    <figcaption>{[p.caption,p.period,find(events,p.eventId)?.title,p.notes].filter(Boolean).join(' · ')}</figcaption>
    {p.storyId&&links([p.storyId])}
  </figure>)}</div>;
}
function eventTile(type=''){
  const tile=[/симпат|поцелуй/i,/сближен/i,/знаком|друж/i,/ссор|конфликт|предат/i,/расстав|прекращ/i,/разговор/i,/свидан/i,/свадь|помолв/i].findIndex(re=>re.test(type));
  return tile<0?8:tile;
}
export function RelationshipBook({r,people,stories,chapters,cover,onPerson,onStory,onEdit,onDelete,canEdit}){
  const [tab,setTab]=useState(0);
  const b=book(r), events=b.events||[], photos=b.photos||[];
  const pair=ids(r).map(id=>find(people,id));
  const links=list=>stories.filter(s=>list?.includes(s.id)).map(s=>{
    const chapter=find(chapters,s.chapter_id);
    const siblings=stories.filter(x=>x.chapter_id===s.chapter_id).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    return <button className="ra-story" key={s.id} onClick={()=>onStory(s)}>
      {cover(s)&&<img loading="lazy" src={cover(s)} alt=""/>}
      <span>{chapter&&<small>{chapter.title} · Глава {siblings.indexOf(s)+1}</small>}<b>{s.title}</b>
      <span>{(s.subtitle||s.content||s.blocks?.find(x=>x.text)?.text||'').slice(0,125)}</span>Читать →</span>
    </button>
  });
  const related=links(unique([...(b.stories||[]),...events.flatMap(e=>e.stories||[]),...photos.map(p=>p.storyId)]));
  const role=Object.hasOwn(reverse,r.type)&&find(people,b.roleId);
  return <div className="ra ra-book" data-tone={theme(r)}>
    <div className="ra-cover"><Pair r={r} people={people} open={onPerson}/>
      <div><h2>{r.type}</h2><Chips values={[r.status,...b.traits||[]].filter(Boolean)}/>
      {role&&<p>{role.name} — {r.type}</p>}
      {canEdit&&<div className="ra-bar"><Action onClick={()=>onEdit(r)}>Изменить связь</Action><button className="ra-danger" onClick={()=>onDelete(r)}>Удалить связь</button></div>}</div>
    </div>
    <nav className="ra-bar">{tabs.map((t,i)=><Action key={t} active={i===tab} aria-pressed={i===tab} onClick={()=>setTab(i)}>{t}</Action>)}</nav>
    <div className="ra-sheet" key={tab}>
      {tab===0&&<><Texts data={{...b,description:r.description,mutual:find(people,b.mutual)?'Симпатия со стороны '+find(people,b.mutual).name:b.mutual}} fields={{description:'Описание связи',dynamic:'Динамика',mutual:'Взаимность',visibility:'Кто знает о связи',...meeting,...notes}}/><Chips values={r.tags}/></>}
      {tab===1&&<>{!events.length&&<p>Событий пока нет.</p>}
        <div className="ra-time">{events.map(e=><details key={e.id}>
          <summary><Patch tile={eventTile(e.type)}/>{e.title}<small>{[e.type,e.period,e.status].filter(Boolean).join(' · ')}</small></summary>
          <Texts fields={eventText} data={{...e,period:''}}/>
          <Album photos={photos.filter(p=>p.eventId===e.id)} events={events} links={links}/>{links(e.stories)}
        </details>)}</div>
        {canEdit&&<Action onClick={()=>onEdit(r,'events')}>Добавить или изменить событие</Action>}</>}
      {tab===2&&<><h3>Как они воспринимают друг друга</h3><div className="ra-views">{pair.map((p,i)=>p&&<React.Fragment key={p.id}>
        {i===1&&<RelationshipThread tone={theme(r)}/>}
        <article><Portrait p={p}/><h3>{p.name} → {pair[1-i]?.name}</h3>
        <Texts fields={perspective} data={b.views?.[p.id]}/>
        {!Object.values(b.views?.[p.id]||{}).some(Boolean)&&<small>Пока нет записей</small>}</article>
      </React.Fragment>)}</div></>}
      {tab===3&&<>{!photos.length&&<p>Совместных снимков пока нет.</p>}<Album photos={photos} events={events} links={links}/></>}
      {tab===4&&(related.length?related:<p>Истории пока не прикреплены.</p>)}
    </div>
  </div>;
}

function Picker({label,value,exclude,people,set,locked}){
  const [q,query]=useState('');
  const p=find(people,value);
  return <div>{label}
    <details key={value}><summary>{p?.name||'Выбрать персонажа'} {p?.generation&&' · '+p.generation+' поколение'}</summary>
    {p&&<div className="ra-owner"><Portrait p={p}/>{p.name}</div>}{locked?<p>Участники закреплены за историей этой связи.</p>:<>
      <input placeholder="Поиск по имени" value={q} onChange={e=>query(e.target.value)}/>
      {people.filter(x=>x.id!==exclude&&x.name.toLowerCase().includes(q.toLowerCase())).map(x=>
        <button type="button" className="ra-choice" key={x.id} onClick={()=>{set(x.id);query('')}}><Portrait p={x}/>{x.name} {x.generation&&' · '+x.generation+' поколение'}</button>)}
    </>}
    </details>
  </div>;
}
function Fields({fields,data,set}){
  return Object.entries(fields).map(([key,title])=><label key={key}>{title}
    <textarea rows={2} value={data?.[key]||''} onChange={e=>set(key,e.target.value)}/>
  </label>);
}
function StoryPicker({stories,value=[],set}){
  return <details><summary>Связанные истории · {value.length}</summary>
    {stories.map(s=><label className="ra-check" key={s.id}><input type="checkbox" checked={value.includes(s.id)} onChange={e=>set(e.target.checked?[...value,s.id]:value.filter(id=>id!==s.id))}/>{s.title}</label>)}
  </details>;
}
export function RelationshipEditor({record,people,stories,rows,types:existing,colors,dashes,onSave,upload,initial,cloud}){
  const [r,update]=useState(()=>({from_character:'',to_character:'',type:'друг',status:'Активна',description:'',...record}));
  const [b,write]=useState(()=>book(r));
  const [tags,setTags]=useState((r.tags||[]).join(', '));
  const [custom,setCustom]=useState((b.traits||[]).filter(t=>!traits.includes(t)).join(', '));
  const [remember,setRemember]=useState(false);
  const changed=r.id&&(record.type!==r.type||record.status!==r.status);
  const transition=changed?[record.type+' · '+record.status,r.type+' · '+r.status].join(' → '):'';
  const [newEvent,setNewEvent]=useState(null);
  const [error,warn]=useState('');
  const [busy,working]=useState(false);
  const set=(k,v)=>update(prev=>({...prev,[k]:v}));
  const put=(k,v)=>write(prev=>({...prev,[k]:v}));
  const events=b.events||[], photos=b.photos||[];
  const pair=ids(r).map(id=>find(people,id));
  const ready=pair.every(Boolean)&&pair[0].id!==pair[1].id;
  const change=(key,item,k,v)=>put(key,b[key].map(x=>x.id===item.id?{...x,[k]:v}:x));
  const move=(i,d)=>{const copy=events.slice();copy.splice(i+d,0,...copy.splice(i,1));put('events',copy)};
  const missing=cloud&&rows.length>0&&!rows.some(row=>Object.hasOwn(row,'scrapbook'));
  async function submit(e){
    e.preventDefault();
    if(!ready||busy)return;
    warn('');
    const type=r.type.trim();
    if(!missing&&Object.hasOwn(reverse,type)&&!b.roleId&&(!r.id||type!==record.type))return warn('Уточни, кому принадлежит выбранная роль.');
    if(!type||events.some(x=>!x.title?.trim()))return warn('Укажи тип связи и название каждого события.');
    if((!r.id||type!==record.type||ids(r).some(id=>!ids(record).includes(id)))&&rows.some(x=>x.id!==r.id&&x.type===type&&ids(x).every(id=>ids(r).includes(id))))return warn('Эта связь уже есть. Открой её для редактирования.');
    working(true);
    try{
      const payload={from_character:r.from_character,to_character:r.to_character,type,status:r.status,description:r.description,tags:split(tags)};
      if(r.id)Object.assign(payload,{id:r.id,created_at:r.created_at});
      if(!missing)payload.scrapbook={...b,roleId:Object.hasOwn(reverse,type)?b.roleId:null,events:changed&&remember?[...events,{id:crypto.randomUUID(),title:transition,type:'Изменение связи'}]:events,traits:unique([...(b.traits||[]).filter(t=>traits.includes(t)),...split(custom)])};
      await onSave(payload);
    }catch(err){warn(err.message?.includes('scrapbook')?'Для сохранения новых полей нужно обновить базу. Данные остались в форме.':err.message)}finally{working(false)}
  }
  async function addPhoto(file,eventId=''){
    if(!file)return;
    working(true);warn('');
    try{
      const url=await upload(file,'relationships');
      write(prev=>({...prev,photos:[...(prev.photos||[]),{id:crypto.randomUUID(),url,eventId}]}));
    }catch(err){warn(err.message)}finally{working(false)}
  }
  const input=(label,val,fn,list)=><label>{label}<input list={list} value={val||''} onChange={e=>fn(e.target.value)}/></label>;
  const choose=(label,key,options)=><Select label={label} options={options} empty="Не указано" value={b[key]} set={v=>put(key,v)}/>;
  return <form className="ra ra-edit" onSubmit={submit} data-tone={theme({...r,scrapbook:b})}>
    <fieldset disabled={busy}>
      <div className="ra-fields">{['from_character','to_character'].map((key,i)=>
        <Picker key={key} locked={ready&&!!(events.length||photos.length||b.views||b.mutual||b.stories?.length)} label={i?'Второй персонаж':'Первый персонаж'} people={people} value={r[key]} exclude={ids(r)[1-i]} set={id=>{set(key,id);put('roleId','')}}/>)}</div>
      {ready&&<Pair r={{...r,scrapbook:b}} people={people}/>}
      <div className="ra-fields">
        {input('Тип связи',r.type,v=>{set('type',v);put('roleId','')},'ra-types')}
        <datalist id="ra-types">{unique([...existing,...rows.map(x=>x.type)]).map(t=><option key={t}>{t}</option>)}</datalist>
        <Select label="Статус" empty="" options={unique(['Активна','Завершена','Сложно','Скрытая','На паузе','Неизвестно',r.status])} value={r.status} set={v=>set('status',v)}/>
      </div>
      {ready&&Object.hasOwn(reverse,r.type)&&!missing&&choose('Кто из них — '+r.type+'?', 'roleId',pair)}
      <small><i style={{display:'inline-block',width:60,borderTop:'3px '+(dashes[r.type]?'dashed':'solid')+' '+(colors[r.type]||'#d19bae')}}/> Линия на древе</small>
      <Fields fields={{description:'Описание связи'}} data={r} set={set}/>
      {input('Теги через запятую',tags,setTags)}
      {missing&&<p role="status">База ещё не обновлена. Пока можно сохранить только основные сведения.</p>}
      <fieldset disabled={missing}>
      {changed&&<label className="ra-check"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Добавить в хронологию · {transition}</label>}
      <details><summary>Характер и динамика</summary>
        <div className="ra-bar">{traits.map(t=><Action key={t} aria-pressed={!!b.traits?.includes(t)} active={b.traits?.includes(t)} onClick={()=>put('traits',b.traits?.includes(t)?b.traits.filter(x=>x!==t):[...b.traits||[],t])}>{t}</Action>)}</div>
        {input('Другие характеристики через запятую',custom,setCustom)}
        {choose('Динамика','dynamic',dynamics)}
        {choose('Взаимность','mutual',['Взаимная связь',...pair.filter(Boolean).map(p=>({id:p.id,name:'Односторонняя симпатия · '+p.name})),'Неопределённая взаимность','Не применимо'])}
        {choose('Кто знает о связи в мире персонажей','visibility',['Открытая связь','Известна близкому окружению','Скрытая связь','Тайная связь','Неизвестно'])}
        <small>Записи видны посетителям сайта независимо от этого выбора.</small>
      </details>
      <details><summary>История знакомства</summary><Fields fields={meeting} data={b} set={put}/></details>
      {ready&&pair.map((p,i)=><details key={p.id}><summary>{p.name} → {pair[1-i].name}</summary>
        <Fields fields={perspective} data={b.views?.[p.id]} set={(k,v)=>put('views',{...b.views,[p.id]:{...b.views?.[p.id],[k]:v}})}/>
      </details>)}
      <details open={initial==='events'}><summary>История развития · {events.length}</summary>
        <datalist id="ra-events">{eventTypes.map(t=><option key={t}>{t}</option>)}</datalist>
        {events.map((item,i)=>{
          const patch=(k,v)=>change('events',item,k,v);
          return <details key={item.id} open={newEvent===item.id}><summary>{i+1}. {item.title||'Новое событие'}</summary>
          {input('Название события',item.title,v=>patch('title',v))}
          {input('Тип события',item.type,v=>patch('type',v),'ra-events')}
          <Select label="Статус события" value={item.status} options={['Произошло','Запланировано']} empty="Не указано" set={v=>patch('status',v)}/>
          <Fields fields={eventText} data={item} set={patch}/>
          <StoryPicker stories={stories} value={item.stories} set={v=>patch('stories',v)}/>
          <label>Фото события · {photos.filter(p=>p.eventId===item.id).length}<input type="file" accept="image/*" onChange={e=>{addPhoto(e.target.files[0],item.id);e.target.value=''}}/></label>
          <div className="ra-bar"><Action disabled={!i} onClick={()=>move(i,-1)}>↑ Раньше</Action><Action disabled={i===events.length-1} onClick={()=>move(i,1)}>↓ Позже</Action>
          <button type="button" className="ra-danger" onClick={()=>{if(confirm('Убрать событие? Фотографии останутся в альбоме.')){
            put('photos',photos.map(p=>p.eventId===item.id?{...p,eventId:''}:p));put('events',events.filter(x=>x.id!==item.id))
          }}}>Удалить событие</button></div></details>
        })}
        <Action onClick={()=>{const id=crypto.randomUUID();put('events',[...events,{id}]);setNewEvent(id)}}>＋ Добавить событие</Action>
      </details>
      <details><summary>Совместные фотографии · {photos.length}</summary>
        <label>Добавить снимок<input type="file" accept="image/*" onChange={e=>{addPhoto(e.target.files[0]);e.target.value=''}}/></label>
        {photos.map(p=>{
          const patch=(k,v)=>change('photos',p,k,v);
          return <section key={p.id}><img width="120" src={p.url} alt="Снимок альбома"/>
            <Fields data={p} fields={{caption:'Подпись',period:'Дата или период',notes:'Заметка'}} set={patch}/>
            <Select label="Событие" empty="Без события" value={p.eventId} set={v=>patch('eventId',v)} options={events}/>
            <Select label="История" empty="Без истории" value={p.storyId} set={v=>patch('storyId',v)} options={stories}/>
            <Action onClick={()=>put('photos',photos.filter(x=>x.id!==p.id))}>Убрать из альбома</Action></section>
        })}
      </details>
      <StoryPicker stories={stories} value={b.stories} set={v=>put('stories',v)}/>
      <details><summary>Дополнительные заметки</summary><Fields fields={notes} data={b} set={put}/></details>
      </fieldset>
    </fieldset>
    {error&&<p role="alert">{error}</p>}
    <button className="btn btn-primary" data-plush="sage" type="submit" disabled={!ready||busy}>{busy?'Сохраняю…':'Сохранить связь'}</button>
  </form>;
}
