// Detects a blow into the microphone: loud, low-frequency noise held for a few frames.
export const BLOW_THRESHOLD = 120; // lower = more sensitive (0–255)

export async function listenForBlow(onBlow, onLevel) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const analyser = ac.createAnalyser();
  analyser.fftSize = 1024;
  ac.createMediaStreamSource(stream).connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  let frames = 0, last = 0, raf;

  const tick = () => {
    analyser.getByteFrequencyData(data);
    let low = 0;
    for (let i = 1; i < 24; i++) low += data[i]; // roughly 40 Hz – 1 kHz
    low /= 23;
    onLevel?.(Math.min(1, low / 200));
    if (low > BLOW_THRESHOLD) {
      frames++;
      if (frames > 4 && performance.now() - last > 300) { last = performance.now(); onBlow(); }
    } else frames = Math.max(0, frames - 1);
    raf = requestAnimationFrame(tick);
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    stream.getTracks().forEach((t) => t.stop());
    ac.close();
  };
}
