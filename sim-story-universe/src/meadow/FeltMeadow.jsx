import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import './meadow.css';

const World = lazy(() => import('./TextileWorld.jsx'));

class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <button className="meadow-retry" onClick={() => this.setState({ failed: false })}>Открыть поляну ещё раз</button>
      : this.props.children;
  }
}

export default function FeltMeadow() {
  const section = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [foreground, setForeground] = useState(!document.hidden);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setLoaded(true);
    });
    observer.observe(section.current);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    const visibility = () => setForeground(!document.hidden);
    update();
    media.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  return <section ref={section} className="felt-meadow" aria-label="Фетровая поляна с овечками">
    {loaded && <SceneBoundary><Suspense fallback={null}><World active={visible && foreground} reduced={reduced}/></Suspense></SceneBoundary>}
  </section>;
}
