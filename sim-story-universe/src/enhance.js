// Sim Story Universe · лёгкие «живые» эффекты поверх интерфейса.
// Ничего не меняет в данных и в React-коде: только добавляет классы и декор.

const REVEAL_SELECTOR = [
  '.character-card', '.story-card', '.moment-card', '.stat-card', '.relationship-card',
  '.idea-card', '.favorite-card', '.recent-story', '.search-result-card',
  '.blur-fade', '.dynasty-chapter', '.detail-section', '.backup-option', '.result-group', '.tag-cloud-section',
].join(',');

const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia?.('(pointer: fine)').matches;

// ---------- Появление карточек при прокрутке ----------
function setupReveal() {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('rv-in');
      io.unobserve(entry.target);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

  const seen = new WeakSet();
  const scan = (root = document) => {
    const found = root.querySelectorAll ? root.querySelectorAll(REVEAL_SELECTOR) : [];
    let batch = 0;
    found.forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.classList.add('rv');
      el.style.setProperty('--rv-delay', `${Math.min(batch, 8) * 70}ms`);
      batch += 1;
      io.observe(el);
    });
  };

  scan();
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  }).observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
}

// ---------- Полоска прогресса прокрутки ----------
function setupProgress() {
  const bar = document.createElement('div');
  bar.className = 'ssu-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// ---------- Звёздный след за курсором (только мышь) ----------
function setupSparkles() {
  if (reduceMotion || !finePointer) return;
  const glyphs = ['❄', '✦', '✧', '❅', '·'];
  const colors = ['#c66b94', '#e1a7c4', '#ba9bc9', '#e9bbd1', '#c99b62'];
  let last = 0;
  let alive = 0;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const t = performance.now();
    if (t - last < 55 || alive > 22) return;
    last = t;
    const el = document.createElement('span');
    el.className = 'ssu-spark';
    el.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY}px`;
    el.style.color = colors[(Math.random() * colors.length) | 0];
    el.style.fontSize = `${9 + Math.random() * 9}px`;
    el.style.setProperty('--dx', `${(Math.random() - 0.5) * 46}px`);
    el.style.setProperty('--dy', `${14 + Math.random() * 30}px`);
    el.style.setProperty('--rot', `${(Math.random() - 0.5) * 120}deg`);
    document.body.appendChild(el);
    alive += 1;
    setTimeout(() => { el.remove(); alive -= 1; }, 1000);
  }, { passive: true });
}

// ---------- Ночная тема ----------
function setupTheme() {
  // The fixed winter palette stays pink even when the device uses dark mode.
  // No saved preference is changed; the normal theme toggle can return after the season.
  document.documentElement.setAttribute('data-theme', 'holiday');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', '#fff1f8');
}

export function initEnhancements() {
  if (typeof document === 'undefined') return;
  setupTheme();
  setupProgress();
  setupSparkles();
  setupReveal();
  setupHeroParticles();
}

 // Lightweight canvas particles, scoped to the home hero.
function setupHeroParticles() {
  const root = document.getElementById('root');
  if (!root || !window.matchMedia) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hero = null, canvas = null, frame = 0, resize = null, stop = null;
  function detach() {
    cancelAnimationFrame(frame);
    resize?.disconnect();
    stop?.();
    canvas?.remove();
    hero = canvas = resize = stop = null;
    frame = 0;
  }
  function sync() {
    const next = root.querySelector('.home-page .hero-card');
    if (motion.matches || !next) { if (hero) detach(); return; }
    if (next === hero) return;
    detach();
    hero = next;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {position:'absolute', inset:'0', width:'100%', height:'100%', pointerEvents:'none', zIndex:'5', borderRadius:'inherit'});
    if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
    hero.prepend(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) { detach(); return; }
    let w=0,h=0, dots=[], last=0, visible=true;
    const pointer={x:-1000,y:-1000};
    const move=e=>{const b=hero.getBoundingClientRect();pointer.x=e.clientX-b.left;pointer.y=e.clientY-b.top;};
    const leave=()=>{pointer.x=pointer.y=-1000;};
    function size() {
      w=hero.clientWidth; h=hero.clientHeight;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      dots=Array.from({length:Math.min(100,Math.max(35,Math.round(w*h/4500)))},()=>({x:Math.random()*w,y:Math.random()*h,r:1.2+Math.random()*2.2,v:5+Math.random()*9,a:0.48+Math.random()*0.35,phase:Math.random()*Math.PI*2}));
    }
    function draw(t) {
      frame=0;
      if (!visible || document.hidden) return;
      const dt=last?Math.min((t-last)/1000,0.05):0;last=t;
      ctx.clearRect(0,0,w,h);
      for(const p of dots){
        p.y-=p.v*dt;p.x+=Math.sin(t/1800+p.phase)*4*dt;
        if(p.y< -4){p.y=h+4;p.x=Math.random()*w;}
        const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
        if(d>0&&d<70){p.x+=dx/d*(70-d)*dt*0.4;p.y+=dy/d*(70-d)*dt*0.4;}
        if(p.x< -4)p.x=w+4;if(p.x>w+4)p.x=-4;
        ctx.globalAlpha=p.a*(0.8+0.2*Math.sin(t/1200+p.phase));
        ctx.fillStyle=p.r>2.6?'#ffffff':'#b65383';
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
      }
      frame=requestAnimationFrame(draw);
    }
    function resume(){if(!frame&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(draw);}}
    const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resume();else{cancelAnimationFrame(frame);frame=0;}});
    io.observe(hero);
    resize=new ResizeObserver(size);resize.observe(hero);size();
    hero.addEventListener('pointermove',move,{passive:true});hero.addEventListener('pointerleave',leave);
    document.addEventListener('visibilitychange',resume);
    const target=hero;
    stop=()=>{io.disconnect();target.removeEventListener('pointermove',move);target.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',resume);};
    resume();
  }
  new MutationObserver(sync).observe(root,{childList:true,subtree:true});
  motion.addEventListener('change',sync);
  sync();
}
