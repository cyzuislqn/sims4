import React, { useEffect, useRef } from 'react';
import puppy from './assets/felt-puppy.webp';
import './felt-mascot.css';

export default function FeltMascot({paused=false,jumpRef}) {
  const button = useRef(null);
  const surface = useRef(null);
  const jump = useRef(null);

  useEffect(() => {
    if(paused)return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const element = surface.current;
    const axes = Array.from({ length: 3 }, () => ({ value: 0, speed: 0, target: 0 }));
    let frame = 0;
    let previous = 0;

    function tick(time) {
      const dt = Math.min((time - (previous || time - 16)) / 1000, 0.024);
      previous = time;
      let moving = false;
      for (const axis of axes) {
        axis.speed += ((axis.target - axis.value) * 180 - axis.speed * 19) * dt;
        axis.value += axis.speed * dt;
        if (Math.abs(axis.speed) + Math.abs(axis.target - axis.value) < 0.025) {
          axis.value = axis.target;
          axis.speed = 0;
        } else {
          moving = true;
        }
      }
      const [pitch, yaw, lift] = axes.map(axis => axis.value);
      element.style.transform = `translateY(${lift}px) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!frame) previous = 0;
    }

    function start() {
      if (!frame && !preference.matches) frame = requestAnimationFrame(tick);
    }

    function follow(event) {
      if (event.pointerType !== 'mouse' || preference.matches || document.hidden) return;
      const rect = button.current.getBoundingClientRect();
      const clamp = value => Math.max(-1, Math.min(1, value));
      axes[0].target = -12 * clamp((event.clientY - rect.top - rect.height / 2) / Math.max(140, window.innerHeight * .42));
      axes[1].target = 13 * clamp((event.clientX - rect.left - rect.width / 2) / Math.max(180, window.innerWidth * .42));
      start();
    }

    function center() {
      axes[0].target = axes[1].target = 0;
      start();
    }

    function reset() {
      if (frame) cancelAnimationFrame(frame);
      frame = previous = 0;
      for (const axis of axes) axis.target = axis.value = axis.speed = 0;
      element.style.removeProperty('transform');
    }

    jump.current = () => {
      if (preference.matches) return;
      axes[2].speed = -240;
      start();
    };
    if(jumpRef)jumpRef.current=jump.current;
    window.addEventListener('pointermove', follow, { passive: true });
    document.documentElement.addEventListener('pointerleave', center);
    window.addEventListener('blur', center);
    document.addEventListener('visibilitychange', reset);
    preference.addEventListener('change', reset);

    return () => {
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', center);
      window.removeEventListener('blur', center);
      document.removeEventListener('visibilitychange', reset);
      preference.removeEventListener('change', reset);
      if(jumpRef)jumpRef.current=null;
      jump.current = null;
      reset();
    };
  }, [paused,jumpRef]);

  return <button ref={button} className="felt-mascot" type="button"
    aria-label="Подпрыгнуть с фетровым щенком" onClick={() => jump.current?.()}>
    <span ref={surface} className="felt-mascot-surface">
      <span className="felt-mascot-idle">
        <img src={puppy} alt="" width="1254" height="1254" draggable="false"/>
      </span>
    </span>
  </button>;
}
