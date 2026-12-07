// All sound is synthesised with WebAudio — plucked notes, chimes and a warm pad — so the game
// ships no audio files and makes no network request. Sound starts only after the player's
// first gesture (browsers require that) and the M key mutes it.

/** Build the sound board. Every effect is safe to call before any gesture: it just stays silent. */
export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (context !== null) return true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.22;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  /** Resume the context from inside a user gesture, so later notes are allowed to sound. */
  function unlock() {
    if (!ensure()) return;
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function tone(frequency, start, duration, type, volume, slideTo) {
    if (!ensure() || muted || context.state !== 'running') return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime + start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, context.currentTime + start + duration);
    gain.gain.setValueAtTime(0, context.currentTime + start);
    gain.gain.linearRampToValueAtTime(volume, context.currentTime + start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + start + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(context.currentTime + start);
    oscillator.stop(context.currentTime + start + duration + 0.05);
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** A soft click for any hotspot. */
    click() {
      tone(660, 0, 0.07, 'triangle', 0.35);
    },
    /** Two-note chime when an object joins the inventory. */
    pickup() {
      tone(523.25, 0, 0.22, 'sine', 0.5);
      tone(783.99, 0.09, 0.3, 'sine', 0.45);
    },
    /** Grandma Lin's voice: a low wooden blip per dialogue line. */
    talk() {
      tone(196, 0, 0.12, 'triangle', 0.4);
      tone(246.94, 0.08, 0.14, 'triangle', 0.35);
    },
    /** The cat's purr: a low note sliding down. */
    purr() {
      tone(110, 0, 0.5, 'sine', 0.4, 82);
    },
    /** The lantern waking: a rising arpeggio over a warm pad. */
    lanternLight() {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        tone(frequency, index * 0.14, 0.5, 'sine', 0.5);
      });
      tone(261.63, 0, 1.8, 'sine', 0.22);
      tone(329.63, 0.1, 1.8, 'sine', 0.18);
    },
    /** The festival fanfare when the night is saved. */
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((frequency, index) => {
        tone(frequency, index * 0.11, 0.4, 'triangle', 0.45);
      });
    },
  };
}
