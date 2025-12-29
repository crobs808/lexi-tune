import * as Tone from 'tone';
import type { Track, Clip } from './types';
import { MIDIEngine } from './midiEngine';

export class AudioEngine {
  private static instance: AudioEngine;
  private synths: Map<string, Tone.PolySynth> = new Map();
  private drumSynths: Map<string, Tone.MembraneSynth> = new Map();
  private metronome: Tone.Synth;
  private midiEngine: MIDIEngine;
  private initialized = false;
  private useMIDI = false;
  private midiChannelMap: Map<string, number> = new Map(); // trackId -> MIDI channel

  private constructor() {
    this.metronome = new Tone.Synth({
      volume: -10,
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 }
    }).toDestination();
    this.midiEngine = MIDIEngine.getInstance();
  }

  static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;
    await Tone.start();
    
    // Try to initialize MIDI.js
    try {
      await this.midiEngine.initialize();
      this.useMIDI = this.midiEngine.isInitialized();
      console.log(`→ Using MIDI.js: ${this.useMIDI}`);
    } catch (error) {
      console.warn('MIDI.js initialization failed, will use Tone.js synths:', error);
      this.useMIDI = false;
    }

    this.initialized = true;
    console.log('AudioEngine initialized');
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getOrCreateSynth(trackId: string): Tone.PolySynth {
    if (!this.synths.has(trackId)) {
      const synth = new Tone.PolySynth(Tone.Synth, {
        volume: -8,
        envelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.5 }
      }).toDestination();
      this.synths.set(trackId, synth);
    }
    return this.synths.get(trackId)!;
  }

  getOrCreateDrumSynth(trackId: string): Tone.MembraneSynth {
    if (!this.drumSynths.has(trackId)) {
      const synth = new Tone.MembraneSynth({ volume: -6 }).toDestination();
      this.drumSynths.set(trackId, synth);
    }
    return this.drumSynths.get(trackId)!;
  }

  private allocateMIDIChannel(): number {
    // Allocate channels 0-8 for instruments, 9 for drums
    let channel = 0;
    for (const c of this.midiChannelMap.values()) {
      if (c >= channel && c < 9) channel = c + 1;
    }
    return Math.min(channel, 8); // Max 9 instrument channels (0-8)
  }

  private getMIDIChannel(trackId: string, isDrumTrack: boolean): number {
    if (!this.midiChannelMap.has(trackId)) {
      const channel = isDrumTrack ? 9 : this.allocateMIDIChannel();
      this.midiChannelMap.set(trackId, channel);
    }
    return this.midiChannelMap.get(trackId)!;
  }

  scheduleNotes(track: Track, clip: Clip, startTime: number, volume: number, muted: boolean): void {
    if (muted || !clip.notes || clip.notes.length === 0) return;

    const bpmValue = Tone.Transport.bpm.value;
    const midiChannel = this.getMIDIChannel(track.id, false);
    
    // Set MIDI program if available
    if (this.useMIDI && track.midiProgram !== undefined) {
      this.midiEngine.setProgram(midiChannel, track.midiProgram);
      this.midiEngine.setChannelVolume(midiChannel, volume);
    }

    const synth = this.getOrCreateSynth(track.id);
    
    clip.notes.forEach((note) => {
      const noteTime = startTime + note.start * (60 / bpmValue);
      const noteDuration = note.duration * (60 / bpmValue);
      const velocity = (note.velocity / 127) * volume;
      
      Tone.Transport.schedule(() => {
        if (this.useMIDI) {
          // Use MIDI.js
          this.midiEngine.noteOn(midiChannel, note.pitch, note.velocity / 127, 0);
          Tone.Transport.schedule(() => {
            this.midiEngine.noteOff(midiChannel, note.pitch, 0);
          }, noteTime + noteDuration);
        } else {
          // Fallback to Tone.js synth
          const freq = Tone.Frequency(note.pitch, 'midi').toFrequency();
          synth.triggerAttackRelease(
            freq,
            noteDuration,
            undefined,
            velocity
          );
        }
      }, noteTime);
    });
  }

  scheduleDrums(track: Track, clip: Clip, startTime: number, volume: number, muted: boolean): void {
    if (muted || !clip.drumHits || clip.drumHits.length === 0) return;

    const bpmValue = Tone.Transport.bpm.value;
    const midiChannel = 9; // Standard MIDI drum channel
    
    // Map drum instruments to MIDI note numbers (GM drum kit)
    const drumNoteMap: Record<string, number> = {
      kick: 36,     // Acoustic Bass Drum
      snare: 38,    // Acoustic Snare
      hihat: 42,    // Closed Hi-Hat
      tom: 45,      // Low Tom
      tom1: 48,     // Hi-Tom
      tom2: 47,     // Mid-Tom
      cymbal: 49,   // Crash Cymbal 1
      ride: 51,     // Ride Cymbal 1
    };

    const drumSynth = this.getOrCreateDrumSynth(track.id);
    
    clip.drumHits.forEach((hit) => {
      const hitTime = startTime + hit.time * (60 / bpmValue);
      const velocity = (hit.velocity / 127) * volume;
      
      Tone.Transport.schedule(() => {
        if (this.useMIDI) {
          // Use MIDI drum channel
          const midiNote = drumNoteMap[hit.instrument] || 36; // Default to kick
          this.midiEngine.noteOn(midiChannel, midiNote, hit.velocity / 127, 0);
          Tone.Transport.schedule(() => {
            this.midiEngine.noteOff(midiChannel, midiNote, 0);
          }, hitTime + 0.1); // 100ms drum hit duration
        } else {
          // Fallback to Tone.js synth
          const freqMap: Record<string, number> = {
            kick: 60,
            snare: 200,
            hihat: 400,
            tom: 150,
          };
          
          const freq = freqMap[hit.instrument] || 200;
          drumSynth.triggerAttackRelease(freq, '16n', undefined, velocity);
        }
      }, hitTime);
    });
  }

  playMetronomeClick(time: number, isDownbeat: boolean): void {
    const freq = isDownbeat ? 1000 : 800;
    this.metronome.triggerAttackRelease(freq, '32n', time);
  }

  cleanup(): void {
    Tone.Transport.cancel();
    this.synths.forEach(synth => synth.dispose());
    this.drumSynths.forEach(synth => synth.dispose());
    this.synths.clear();
    this.drumSynths.clear();
    this.midiChannelMap.clear();
  }
}
