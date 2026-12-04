const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

const SOUND_KEY = 'ap.sound';
const INTERACTIVE = 'a[href], button';

const soundToggle = document.getElementById('sound-toggle');
const AudioContextClass = window.AudioContext || window.webkitAudioContext;

let soundEnabled = (() => {
  try {
    const stored = localStorage.getItem(SOUND_KEY);
    return stored === null ? true : stored === '1';
  } catch {
    return true;
  }
})();

let audioContext = null;
let audioUnlocked = false;

function ensureContext() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  if (!AudioContextClass) return null;
  try {
    audioContext = new AudioContextClass();
  } catch {
    return null;
  }
  return audioContext;
}

function blip(frequency, duration, delay = 0) {
  if (!soundEnabled || !audioUnlocked || reducedMotion.matches) return;
  const context = ensureContext();
  if (!context) return;

  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.03, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
}

if (soundToggle) {
  const renderToggle = () => {
    soundToggle.textContent = soundEnabled ? 'AUDIO: ON' : 'AUDIO: OFF';
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  };

  renderToggle();

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0');
    } catch {
      /* preference not persisted */
    }
    renderToggle();
    if (soundEnabled) {
      audioUnlocked = true;
      blip(330, 0.08);
    }
  });
}

document.addEventListener('pointerdown', unlockAudio, { once: true, capture: true, passive: true });
document.addEventListener('keydown', unlockAudio, { once: true, capture: true });

document.addEventListener('pointerover', (event) => {
  const target = event.target.closest(INTERACTIVE);
  if (!target || !audioUnlocked) return;
  if (event.relatedTarget && target.contains(event.relatedTarget)) return;
  blip(660, 0.04);
});

document.addEventListener('click', (event) => {
  const target = event.target.closest(INTERACTIVE);
  if (!target || target === soundToggle) return;
  unlockAudio();
  blip(660, 0.05);
  blip(990, 0.09, 0.05);
});
