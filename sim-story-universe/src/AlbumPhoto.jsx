import React, { useEffect, useRef, useState } from 'react';

export default function AlbumPhoto({ photos, index, alt }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    if (selected !== null && !dialog.current.open) dialog.current.showModal();
  }, [selected]);
  const touchStart = useRef(null);
  const photo = photos[index];
  const current = photos[selected];
  const move = direction => setSelected(value => (value + direction + photos.length) % photos.length);
  return <>
    <button className="album-photo-open" type="button" onClick={() => setSelected(index)} aria-label={'Увеличить фото · ' + alt}>
      <img src={photo.url} alt={alt} loading="lazy" decoding="async"/>
    </button>
    {current && <dialog ref={dialog} className="album-viewer" aria-label="Просмотр фотографий"
      onClose={() => setSelected(null)} onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}>
      <div className="album-viewer-tools"><span aria-live="polite">{selected + 1} / {photos.length}</span>
        <button onClick={() => dialog.current.close()} autoFocus>Закрыть</button></div>
      <img onTouchStart={event=>{
        touchStart.current=event.touches.length===1 ? [event.touches[0].clientX,event.touches[0].clientY] : null;
      }} onTouchCancel={()=>{touchStart.current=null;}} onTouchEnd={event=>{
        const start=touchStart.current;
        touchStart.current=null;
        if(!start || event.touches.length || photos.length<2)return;
        const touch=event.changedTouches[0],dx=touch.clientX-start[0],dy=touch.clientY-start[1];
        if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);
      }} src={current.url} alt={current.caption || current.age_stage || 'Фотография из архива'}/>
      <div className="album-viewer-tools">{photos.length > 1 && <button aria-label="Предыдущая фотография" onClick={() => move(-1)}>←</button>}
        <p>{current.caption || current.age_stage}</p>{photos.length > 1 && <button aria-label="Следующая фотография" onClick={() => move(1)}>→</button>}</div>
    </dialog>}
  </>;
}
