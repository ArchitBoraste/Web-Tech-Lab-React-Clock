import { useCallback, useEffect, useRef } from "react";

/* Alarms make noise through the Web Audio API rather than an audio file:
   nothing to ship, nothing to 404, and the tone can be synthesised per
   alarm. Browsers refuse to start audio without a user gesture, so the
   context is unlocked on the first click or key press. */

const VOICES = {
  chime: { type: "sine", gain: 0.16, notes: [[880, 0, 0.3], [1174.7, 0.22, 0.3], [1568, 0.44, 0.5]] },
  pulse: { type: "square", gain: 0.09, notes: [[1046.5, 0, 0.1], [1046.5, 0.18, 0.1], [1046.5, 0.36, 0.1]] },
  bell: { type: "triangle", gain: 0.18, notes: [[659.3, 0, 1.1], [987.8, 0.06, 1.1]] },
};

const REPEAT_MS = 2400;

export function useAlarmSound(muted) {
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const mutedRef = useRef(muted);

  // read by the scheduler, which outlives the render that changed it
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const context = useCallback(() => {
    if (typeof window === "undefined") return null;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!ctxRef.current) ctxRef.current = new Ctor();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  // first gesture anywhere in the page buys us the right to play later
  useEffect(() => {
    const unlock = () => context();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [context]);

  const burst = useCallback(
    (soundId) => {
      if (mutedRef.current) return;
      const ctx = context();
      if (!ctx) return;

      const voice = VOICES[soundId] || VOICES.chime;
      const start = ctx.currentTime + 0.02;

      for (const [freq, offset, length] of voice.notes) {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.type = voice.type;
        osc.frequency.value = freq;

        const at = start + offset;
        amp.gain.setValueAtTime(0.0001, at);
        amp.gain.exponentialRampToValueAtTime(voice.gain, at + 0.02);
        amp.gain.exponentialRampToValueAtTime(0.0001, at + length);

        osc.connect(amp).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + length + 0.05);
      }
    },
    [context]
  );

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(
    (soundId) => {
      stop();
      burst(soundId);
      timerRef.current = setInterval(() => burst(soundId), REPEAT_MS);
    },
    [burst, stop]
  );

  const preview = useCallback((soundId) => burst(soundId), [burst]);

  useEffect(() => stop, [stop]);

  return { start, stop, preview };
}
