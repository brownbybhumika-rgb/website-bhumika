// Ambient Luxury Lounge Sound Generator using Web Audio API
class SalonAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.gainNode = null;
    this.oscillators = [];
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
  }

  start() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isPlaying) return;

    // Master volume gain
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 2); // Soft gentle lounge volume
    this.gainNode.connect(this.ctx.destination);

    // Warm ambient chords: D minor 9th (D3, F3, A3, C4, E4)
    const freqs = [146.83, 174.61, 220.00, 261.63, 329.63];

    this.oscillators = freqs.map((freq, i) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();

      // Warm sine / triangle wave for soothing luxury salon atmosphere
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      // Low-pass filter to make it sound soft, warm, velvety
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450 + (i * 80), this.ctx.currentTime);

      // Subtly detune for rich spatial warmth
      osc.detune.setValueAtTime((i - 2) * 4, this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(this.gainNode);
      osc.start();

      return osc;
    });

    this.isPlaying = true;
  }

  stop() {
    if (!this.isPlaying || !this.gainNode) return;
    this.gainNode.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);
    setTimeout(() => {
      this.oscillators.forEach(osc => {
        try {
          osc.stop();
          osc.disconnect();
        } catch (e) {
          // Ignore if already disconnected
        }
      });
      this.oscillators = [];
      this.isPlaying = false;
    }, 1250);
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }
}

export const salonAudio = new SalonAudioEngine();
