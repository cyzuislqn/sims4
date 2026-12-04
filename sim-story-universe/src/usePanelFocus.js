import { useEffect, useRef } from 'react';

// Limit keyboard navigation to the frontmost open panel.
export function usePanelFocus(open, close) {
  const panel = useRef(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open || !panel.current) return;
    const element = panel.current;
    const previous = document.activeElement;
    const visibleControls = () => [...element.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')]
      .filter(control => control.getClientRects().length);
    (visibleControls()[0] || element).focus({ preventScroll: true });
    function handleKey(event) {
      if (!element.contains(document.activeElement) || document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current?.();
      } else if (event.key === 'Tab') {
        const controls = visibleControls();
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    element.addEventListener('keydown', handleKey);
    return () => {
      element.removeEventListener('keydown', handleKey);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  return panel;
}
