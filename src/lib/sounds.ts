"use client";

type SoundListener = () => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  public isEnabled = false;
  private listeners = new Set<SoundListener>();

  subscribe(listener: SoundListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  } 

  constructor() {
    // Attempt to hydrate from localStorage if available
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("sounds-enabled");
        if (stored !== null) {
          this.isEnabled = stored === "true";
        }
      } catch {
        // Storage can be blocked (private mode, site data disabled); keep the default.
      }
    }
  }

  toggle() {
    this.isEnabled = !this.isEnabled;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("sounds-enabled", String(this.isEnabled));
      } catch {
        // Ignore: the preference just will not persist.
      }
    }
    if (this.isEnabled) {
      this.init();
      this.playBoot(); // Play a nice sound to confirm it's on
    }
    this.emit();
    return this.isEnabled;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) {
        console.warn("Web Audio API not supported");
        return;
      }
      this.ctx = new AudioContextCtor();
    } catch (error) {
      console.warn("Web Audio API not supported", error);
    }
  }

  playKeytick() {
    if (!this.isEnabled || !this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "square";
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.02, this.ctx.currentTime + 0.001);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.005);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.01);
  }

  playBoot() {
    if (!this.isEnabled || !this.ctx) return;
    
    const playNote = (freq: number, delay: number) => {
      if(!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
      
      gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + 0.5);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + 0.5);
    };

    playNote(440, 0);     // A4
    playNote(659.25, 0.1); // E5
  }
}

export const sounds = typeof window !== "undefined" ? new SoundEngine() : null;
