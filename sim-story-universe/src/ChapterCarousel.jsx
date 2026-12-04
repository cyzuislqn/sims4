import React, { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ChapterCarousel({ chapters, onOpen, chapterTarget }) {
  const track = useRef(null);
  const trackId = useId();
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = track.current;
    const update = () => {
      const start = element.scrollLeft <= 1;
      const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, [chapters.length]);

  function scroll(direction) {
    const element = track.current;
    const card = element.firstElementChild;
    const gap = parseFloat(getComputedStyle(element).columnGap);
    element.scrollBy({ left: direction * (card.offsetWidth + gap) });
  }

  return <section className="chapter-carousel" aria-label="Главы династии">
    <div className="chapter-carousel-heading">
      <h2 className="blur-fade">Главы династии</h2>
      <div className="chapter-carousel-controls">
        <button type="button" aria-label="Предыдущая глава" aria-controls={trackId}
          disabled={edges.start} onClick={() => scroll(-1)}><ChevronLeft size={20}/></button>
        <button type="button" aria-label="Следующая глава" aria-controls={trackId}
          disabled={edges.end} onClick={() => scroll(1)}><ChevronRight size={20}/></button>
      </div>
    </div>
    <ul className="chapter-carousel-track" id={trackId} ref={track}>
      {chapters.map(({ chapter, cover }) => <li key={chapter.id}>
        <button className="chapter-carousel-card" type="button"
          aria-controls={chapterTarget(chapter)} onClick={() => onOpen(chapter)}>
          {cover ? <img src={cover} alt="" loading="lazy" decoding="async"/> : <BookOpen className="chapter-carousel-placeholder" aria-hidden="true" size={40}/>}
          <span className="chapter-carousel-caption">
            <small>Поколение {chapter.generation || 1}{chapter.is_current ? ' · Текущая глава' : ''}</small>
            <strong>{chapter.title}</strong>
          </span>
        </button>
      </li>)}
    </ul>
  </section>;
}
