export const styles = {paragraph:'Абзац',heading:'Заголовок сцены',dialogue:'Диалог',thought:'Мысль',quote:'Цитата',letter:'Письмо',message:'Сообщение',note:'Авторская заметка',time_transition:'Переход во времени',divider:'Разделитель'};
export const colors = {cream:'Молочный',rose:'Розовый',sage:'Шалфейный',blue:'Голубой',plain:'Минималистичный'};
export const themes = {rose:'Розовый хлопок',sage:'Шалфейный лён',blue:'Голубой дневник',cream:'Кремовая бумага'};
export const storyBlocks = s => s.blocks?.length ? s.blocks : [{type:'paragraph',text:s.content||''}];
const escape = value => String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function safeLink(value){
 try {const url=new URL(value);return ['https:','http:','mailto:'].includes(url.protocol)?url.href:null;}catch{return null;}
}
function inlineHtml(b){
 if (!b.runs?.length || b.runs.map(r=>r.text).join('')!==b.text) return escape(b.text).replaceAll('\n','<br>');
 return b.runs.map(r=>{
   let value=escape(r.text).replaceAll('\n','<br>');
   if(r.bold)value='<b>'+value+'</b>';
   if(r.italic)value='<i>'+value+'</i>';
   if(r.underline)value='<u>'+value+'</u>';
   if(safeLink(r.href))value='<a href="'+escape(safeLink(r.href))+'">'+value+'</a>';
   return value;
 }).join('');
}
export function editorHtml(blocks){
 return blocks.map(b=>{
   if(b.type==='image')return '<figure class="inline-story-image" data-url="'+escape(b.url)+'"><img src="'+escape(b.url)+'" alt="'+escape(b.alt)+'"><figcaption contenteditable="true" data-placeholder="Подпись к фотографии…">'+escape(b.caption)+'</figcaption><button type="button" contenteditable="false" class="inline-image-remove" data-remove-image="true" aria-label="Удалить фото">×</button></figure>';
   if(b.type==='divider')return '<hr data-kind="divider" data-tone="'+escape(b.tone||'rose')+'">';
   const tag=b.type==='heading'?'h3':b.type==='quote'?'blockquote':'p';
   return '<'+tag+' data-kind="'+escape(b.type)+'" data-tone="'+escape(b.tone||'')+'" data-person="'+escape(b.character_id||'')+'">'+(inlineHtml(b)||'<br>')+'</'+tag+'>';
 }).join('')||'<p><br></p>';
}
// Read text and permitted inline marks in DOM order, including photos pasted inside a paragraph.
export function editorBlocks(root){
 const result=[];
 function visitBlock(node){
   if(node.nodeType===1&&node.matches('figure.inline-story-image')){
     const img=node.querySelector('img'),url=node.dataset.url||img?.getAttribute('src');
     if(url)result.push({type:'image',url,alt:img?.alt||'',caption:node.querySelector('figcaption')?.innerText||''});
     return;
   }
   if(node.nodeName==='HR'){result.push({type:'divider',tone:node.dataset.tone||'rose'});return;}
   const el=node.nodeType===1?node:null;
   const type=el?.dataset.kind||({H1:'heading',H2:'heading',H3:'heading',BLOCKQUOTE:'quote'})[node.nodeName]||'paragraph';
   let runs=[];
   function flush(){
     const text=runs.map(r=>r.text).join('');
     if(text&&text!=='\n'){
       const b={type,text};
       if(el?.dataset.tone)b.tone=el.dataset.tone;
       if(el?.dataset.person)b.character_id=el.dataset.person;
       if(runs.some(r=>Object.keys(r).length>1))b.runs=runs;
       result.push(b);
     }
     runs=[];
   }
   function inline(n,marks){
     if(n.nodeType===3){runs.push({text:n.textContent,...marks});return;}
     if(n.nodeType!==1)return;
     if(n!==node&&n.matches('figure,p,div,h1,h2,h3,blockquote,hr')){flush();visitBlock(n);return;}
     if(n.nodeName==='BR'){runs.push({text:'\n',...marks});return;}
     const next={...marks};
     if(n.matches('strong,b'))next.bold=true;
     if(n.matches('em,i'))next.italic=true;
     if(n.matches('u'))next.underline=true;
     if(n.matches('a')&&safeLink(n.href))next.href=safeLink(n.href);
     n.childNodes.forEach(child=>inline(child,next));
   }
   inline(node,{});flush();
 }
 root.childNodes.forEach(visitBlock);
 return result.length?result:[{type:'paragraph',text:''}];
}
