// All sound is synthesised with WebAudio oscillators — no audio files, no
// network. A tiny tune plays on the title screen, and each event has its own
// little voice: a gobble, a jump chirp, a pickup pluck, a thud, a knife whizz
// and a fanfare when the turkey escapes.

export function createAudio() {
  let context = null;
  let muted = false;
  let musicTimer = null;

  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(frequency, duration, type, volume, when = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo !== null) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  /** Three quick descending clucks: the turkey announcing itself. */
  function gobble() {
    tone(520, 0.09, 'square', 0.10);
    tone(430, 0.09, 'square', 0.10, 0.10);
    tone(340, 0.16, 'square', 0.12, 0.20);
  }

  function jump() {
    tone(280, 0.16, 'sine', 0.14, 0, 620);
  }

  /** A short airy whoosh as the turkey ducks under a knife or a beam. */
  function slide() {
    tone(900, 0.14, 'sine', 0.06, 0, 300);
  }

  function pickup(kind) {
    if (kind === 'gravy') {
      tone(660, 0.12, 'triangle', 0.14);
      tone(880, 0.18, 'triangle', 0.14, 0.09);
      tone(1320, 0.22, 'triangle', 0.12, 0.18);
    } else if (kind === 'pumpkin') {
      tone(520, 0.10, 'triangle', 0.13);
      tone(780, 0.16, 'triangle', 0.13, 0.08);
    } else {
      tone(740, 0.09, 'triangle', 0.12);
      tone(990, 0.12, 'triangle', 0.11, 0.07);
    }
  }

  function thud() {
    tone(140, 0.22, 'sawtooth', 0.16, 0, 60);
    tone(90, 0.28, 'sine', 0.18, 0, 45);
  }

  function knifeWhizz() {
    tone(1400, 0.18, 'sawtooth', 0.05, 0, 500);
  }

  function caught() {
    tone(392, 0.18, 'square', 0.12);
    tone(311, 0.18, 'square', 0.12, 0.16);
    tone(233, 0.4, 'square', 0.12, 0.32);
  }

  function fanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((note, index) => tone(note, 0.22, 'triangle', 0.14, index * 0.13));
  }

  /** A slow, cheerful loop for the title screen: C – G – Am – F, plucked. */
  function startMusic() {
    if (musicTimer !== null || muted) return;
    const chords = [[523, 659, 784], [392, 494, 587], [440, 523, 659], [349, 440, 523]];
    let beat = 0;
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const chord = chords[Math.floor(beat / 2) % chords.length];
      chord.forEach((note) => tone(note, 0.5, 'triangle', 0.045));
      beat += 1;
    }, 420);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stopMusic();
    return muted;
  }

  return {
    gobble,
    jump,
    slide,
    pickup,
    thud,
    knifeWhizz,
    caught,
    fanfare,
    startMusic,
    stopMusic,
    toggleMute,
    isMuted() {
      return muted;
    },
    /** Warm the audio context up on the first user gesture. */
    unlock() {
      ensure();
    },
  };
}
