// Public-domain melodies played with the Web Audio API (no audio files needed).
const F = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };

export const SONGS = {
  birthday: { label: 'Happy Birthday', bpm: 110, notes: [['G4',.75],['G4',.25],['A4',1],['G4',1],['C5',1],['B4',2],
    ['G4',.75],['G4',.25],['A4',1],['G4',1],['D5',1],['C5',2],['G4',.75],['G4',.25],['G5',1],['E5',1],['C5',1],['B4',1],['A4',2],
    ['F5',.75],['F5',.25],['E5',1],['C5',1],['D5',1],['C5',3]] },
  twinkle: { label: 'Twinkle Twinkle Little Star', bpm: 120, notes: [['C4',1],['C4',1],['G4',1],['G4',1],['A4',1],['A4',1],['G4',2],
    ['F4',1],['F4',1],['E4',1],['E4',1],['D4',1],['D4',1],['C4',2],['G4',1],['G4',1],['F4',1],['F4',1],['E4',1],['E4',1],['D4',2],
    ['G4',1],['G4',1],['F4',1],['F4',1],['E4',1],['E4',1],['D4',2]] },
  ode: { label: 'Ode to Joy', bpm: 120, notes: [['E4',1],['E4',1],['F4',1],['G4',1],['G4',1],['F4',1],['E4',1],['D4',1],
    ['C4',1],['C4',1],['D4',1],['E4',1],['E4',1.5],['D4',.5],['D4',2],['E4',1],['E4',1],['F4',1],['G4',1],['G4',1],['F4',1],['E4',1],['D4',1],
    ['C4',1],['C4',1],['D4',1],['E4',1],['D4',1.5],['C4',.5],['C4',2]] },
  jingle: { label: 'Jingle Bells', bpm: 140, notes: [['E4',1],['E4',1],['E4',2],['E4',1],['E4',1],['E4',2],['E4',1],['G4',1],['C4',1.5],['D4',.5],['E4',4],
    ['F4',1],['F4',1],['F4',1.5],['F4',.5],['F4',1],['E4',1],['E4',1],['E4',1],['E4',1],['D4',1],['D4',1],['E4',1],['D4',2],['G4',2]] },
  none: { label: 'No music' },
  custom: { label: 'My own song (MP3 link)' },
};

let ctx, master, timer, audio;

export function playSong(key, url) {
  stopSong();
  if (!key || key === 'none') return;
  if (key === 'custom') {
    if (!url) return;
    audio = new Audio(url);
    audio.loop = true;
    audio.play().catch(() => {});
    return;
  }
  const song = SONGS[key];
  if (!song?.notes) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  const out = (master = ctx.createGain());
  out.connect(ctx.destination);
  const beat = 60 / song.bpm;
  const loop = () => {
    if (master !== out) return;
    let t = ctx.currentTime + 0.05;
    for (const [n, d] of song.notes) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = F[n];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + d * beat * 0.95);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + d * beat);
      t += d * beat;
    }
    timer = setTimeout(loop, (t - ctx.currentTime + 1) * 1000);
  };
  loop();
}

export function stopSong() {
  clearTimeout(timer);
  if (master) { master.disconnect(); master = null; }
  if (audio) { audio.pause(); audio = null; }
}
