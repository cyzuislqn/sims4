// Sim Story Universe · лёгкие «живые» эффекты поверх интерфейса.
// Ничего не меняет в данных и в React-коде: только добавляет классы и декор.

const REVEAL_SELECTOR = [
  '.character-card', '.story-card', '.moment-card', '.stat-card', '.relationship-card',
  '.idea-card', '.favorite-card', '.recent-story', '.search-result-card',
  '.blur-fade', '.dynasty-chapter', '.detail-section', '.backup-option', '.result-group', '.tag-cloud-section',
].join(',');

const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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


export function initEnhancements() {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = 'album';
  setupProgress();
  setupReveal();

}
