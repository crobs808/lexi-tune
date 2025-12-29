/**
 * MIDI.js Integration for FluidR3_GM soundfont
 * Provides access to GM (General MIDI) instruments
 */

// Type definitions for MIDI.js (loaded from CDN)
declare global {
  interface Window {
    MIDI?: {
      isLoaded: () => boolean;
      programChange: (channel: number, program: number, delay: number) => void;
      noteOn: (channel: number, note: number, velocity: number, delay: number) => void;
      noteOff: (channel: number, note: number, delay: number) => void;
      setVolume: (channel: number, volume: number) => void;
    };
  }
}

export interface MIDIInstrument {
  name: string;
  program: number; // 0-127
}

// GM Instrument Map (common ones for MVP)
export const GM_INSTRUMENTS: Record<string, MIDIInstrument> = {
  piano: { name: 'Acoustic Grand Piano', program: 0 },
  electricPiano: { name: 'Electric Grand Piano', program: 2 },
  harpsichord: { name: 'Harpsichord', program: 6 },
  vibraphone: { name: 'Vibraphone', program: 11 },
  marimba: { name: 'Marimba', program: 12 },
  
  guitar: { name: 'Acoustic Guitar (nylon)', program: 24 },
  electricGuitar: { name: 'Electric Guitar (clean)', program: 27 },
  bass: { name: 'Acoustic Bass', program: 32 },
  electricBass: { name: 'Electric Bass (finger)', program: 33 },
  
  violin: { name: 'Violin', program: 40 },
  cello: { name: 'Cello', program: 42 },
  contrabass: { name: 'Contrabass', program: 43 },
  
  trumpet: { name: 'Trumpet', program: 56 },
  frenchHorn: { name: 'French Horn', program: 60 },
  trombone: { name: 'Trombone', program: 57 },
  
  soprano: { name: 'Choir Aahs', program: 52 },
  choir: { name: 'Choir Aahs', program: 52 },
  
  flute: { name: 'Flute', program: 73 },
  saxophone: { name: 'Soprano Saxophone', program: 64 },
  
  squareLead: { name: 'Square Lead', program: 80 },
  sawtooth: { name: 'Sawtooth Wave', program: 81 },
  synth: { name: 'Synth Lead (square)', program: 80 },
  
  kick: { name: 'Acoustic Bass Drum', program: 0 }, // Drums on channel 10
  snare: { name: 'Acoustic Snare', program: 0 },
  hihat: { name: 'Closed Hi-Hat', program: 0 },
};

export class MIDIEngine {
  private static instance: MIDIEngine;
  private initialized = false;
  private currentPrograms: Map<number, number> = new Map(); // channel -> program

  private constructor() {}

  static getInstance(): MIDIEngine {
    if (!MIDIEngine.instance) {
      MIDIEngine.instance = new MIDIEngine();
    }
    return MIDIEngine.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    // Check if MIDI.js is already loaded
    if (!window.MIDI) {
      console.warn('MIDI.js not loaded. Loading from CDN...');
      await this.loadMIDIJS();
    }

    if (window.MIDI?.isLoaded?.()) {
      this.initialized = true;
      console.log('✓ MIDI.js initialized');
    } else {
      console.warn('⚠ MIDI.js failed to initialize');
    }
  }

  private async loadMIDIJS(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      // Load MIDI.js from CDN
      const script1 = document.createElement('script');
      script1.src = 'https://cdn.jsdelivr.net/npm/midi.js@2.0.27/build/midi.js';
      script1.onload = () => {
        // Load soundfont
        const script2 = document.createElement('script');
        script2.src = 'https://cdn.jsdelivr.net/npm/midi.js@2.0.27/build/midi/synth-piano.js';
        script2.onload = () => resolve();
        script2.onerror = () => reject(new Error('Failed to load MIDI soundfont'));
        document.head.appendChild(script2);
      };
      script1.onerror = () => reject(new Error('Failed to load MIDI.js'));
      document.head.appendChild(script1);
    });
  }

  isInitialized(): boolean {
    return this.initialized && window.MIDI?.isLoaded?.() === true;
  }

  /**
   * Set the MIDI program (instrument) for a channel
   */
  setProgram(channel: number, program: number): void {
    if (!this.isInitialized()) {
      console.warn('MIDI.js not initialized, cannot set program');
      return;
    }

    // Clamp to valid range
    const validProgram = Math.max(0, Math.min(127, program));

    // Drum channel is always 9 (10 in MIDI 1-indexed)
    const midiChannel = channel === 9 ? 9 : Math.min(15, channel);

    window.MIDI?.programChange(midiChannel, validProgram, 0);
    this.currentPrograms.set(midiChannel, validProgram);
    console.log(`→ MIDI channel ${midiChannel} set to program ${validProgram}`);
  }

  /**
   * Play a note
   */
  noteOn(channel: number, note: number, velocity: number, delay: number = 0): void {
    if (!this.isInitialized()) {
      console.warn('MIDI.js not initialized, cannot play note');
      return;
    }

    const midiChannel = channel === 9 ? 9 : Math.min(15, channel);
    const midiVelocity = Math.max(0, Math.min(127, Math.round(velocity * 127)));
    const midiNote = Math.max(0, Math.min(127, Math.round(note)));

    window.MIDI?.noteOn(midiChannel, midiNote, midiVelocity, delay);
  }

  /**
   * Stop a note
   */
  noteOff(channel: number, note: number, delay: number = 0): void {
    if (!this.isInitialized()) {
      console.warn('MIDI.js not initialized, cannot stop note');
      return;
    }

    const midiChannel = channel === 9 ? 9 : Math.min(15, channel);
    const midiNote = Math.max(0, Math.min(127, Math.round(note)));

    window.MIDI?.noteOff(midiChannel, midiNote, delay);
  }

  /**
   * Set volume for a MIDI channel
   */
  setChannelVolume(channel: number, volume: number): void {
    if (!this.isInitialized()) {
      console.warn('MIDI.js not initialized, cannot set volume');
      return;
    }

    const midiChannel = channel === 9 ? 9 : Math.min(15, channel);
    const midiVolume = Math.max(0, Math.min(127, Math.round(volume * 127)));

    window.MIDI?.setVolume(midiChannel, midiVolume);
  }

  /**
   * Get a MIDI program number from instrument name
   */
  getProgramForInstrument(instrumentName: string): number {
    const instrument = GM_INSTRUMENTS[instrumentName];
    return instrument?.program ?? 0; // Default to piano
  }

  /**
   * Get instrument name from MIDI program
   */
  getInstrumentName(program: number): string {
    const clampedProgram = Math.max(0, Math.min(127, program));
    for (const [name, inst] of Object.entries(GM_INSTRUMENTS)) {
      if (inst.program === clampedProgram) {
        return name;
      }
    }
    return `program_${clampedProgram}`;
  }

  /**
   * Get all available instruments
   */
  getAllInstruments(): Record<string, MIDIInstrument> {
    return GM_INSTRUMENTS;
  }
}

export default MIDIEngine;
