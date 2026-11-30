let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof AudioContext === 'undefined' && !('webkitAudioContext' in window)) return null;
  if (!ctx) {
    try {
      ctx = new ((window as any).AudioContext ?? (window as any).webkitAudioContext)();
    } catch { return null; }
  }
  if (ctx?.state === 'suspended') ctx.resume();
  return ctx;
}

/** Synthesised book-thud: low-frequency impact + short noise burst. */
export function playThud(): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;

  // Low thump oscillator
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.45, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  gain.connect(c.destination);

  const osc = c.createOscillator();
  osc.frequency.setValueAtTime(90, t);
  osc.frequency.exponentialRampToValueAtTime(28, t + 0.10);
  osc.connect(gain);
  osc.start(t); osc.stop(t + 0.22);

  // Impact noise burst
  const nLen = Math.ceil(c.sampleRate * 0.08);
  const buf = c.createBuffer(1, nLen, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < nLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (nLen * 0.25));
  const nGain = c.createGain();
  nGain.gain.setValueAtTime(0.22, t);
  nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  nGain.connect(c.destination);
  const nSrc = c.createBufferSource();
  nSrc.buffer = buf;
  nSrc.connect(nGain);
  nSrc.start(t); nSrc.stop(t + 0.08);
}
