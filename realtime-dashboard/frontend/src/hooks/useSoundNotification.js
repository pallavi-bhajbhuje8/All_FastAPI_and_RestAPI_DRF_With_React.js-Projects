import { useCallback, useRef } from 'react';

export function useSoundNotification() {
  const ctx = useRef(null);

  const getCtx = () => {
    if (!ctx.current) {
      ctx.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return ctx.current;
  };

  const playChime = useCallback((type = 'info') => {
    try {
      const ac = getCtx();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.connect(gain);
      gain.connect(ac.destination);

      const freqs = {
        info:    [523, 659],
        success: [523, 659, 784],
        warning: [440, 370],
        error:   [330, 277],
        chat:    [659, 784],
        price:   [784, 880, 988],
      };

      const notes = freqs[type] || freqs.info;
      const now = ac.currentTime;
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.type = 'sine';

      notes.forEach((freq, i) => {
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
      });

      osc.start(now);
      osc.stop(now + 0.8);
    } catch {}
  }, []);

  return { playChime };
}