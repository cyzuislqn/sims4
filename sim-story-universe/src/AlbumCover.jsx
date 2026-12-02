import React from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import './album-cover.css';

function followPointer(event) {
  if (event.pointerType !== 'mouse') return;
  const frame = event.currentTarget;
  const rect = frame.getBoundingClientRect();
  frame.style.setProperty('--gaze', ((event.clientX - rect.left) / rect.width * 4 - 2) + 'px');
  frame.style.setProperty('--tilt', ((event.clientX - rect.left) / rect.width * 14 - 7) + 'deg');
  frame.style.setProperty('--lift', ((event.clientY - rect.top) / rect.height * -8 + 4) + 'deg');
}

export default function AlbumCover({ characters, generation, latest, openStory, openCharacter, setSection }) {
  const subjects = [/^Кира(?: |$)/i, /^Лил/i].map(pattern =>
    characters.find(c => pattern.test(c.name + ' ') && c.portrait_url)
  ).filter(Boolean);
  for (const c of characters) {
    if (subjects.length === 2) break;
    if (c.portrait_url && !subjects.includes(c)) subjects.push(c);
  }

  return <section className="album-cover">
    <div className="album-copy">
      <span className="album-generation">Поколение {String(generation || 1).padStart(2, '0')}</span>
      <h1>Каждая жизнь —<br/><em>целая вселенная.</em></h1>
      <button className="album-read" onClick={() => latest ? openStory(latest) : setSection('stories')}>
        <BookOpen size={17}/> {latest ? 'Читать последнюю главу' : 'Все истории'}
      </button>
    </div>
    <div className="album-portraits">
      {subjects.map(c => <button key={c.id} className="album-photo" onPointerMove={followPointer}
        onPointerLeave={e => { e.currentTarget.style.removeProperty('--tilt'); e.currentTarget.style.removeProperty('--lift'); e.currentTarget.style.removeProperty('--gaze'); }}
        onClick={() => openCharacter(c)} aria-label={'Открыть досье: ' + c.name}>
        {/^Кира(?: |$)/i.test(c.name) && <i className="kira-charm" aria-hidden="true"><i/><i/></i>}
        <img src={c.portrait_url} alt=""/><span>{c.name}<ArrowUpRight size={14}/></span>
      </button>)}
    </div>
  </section>;
}
