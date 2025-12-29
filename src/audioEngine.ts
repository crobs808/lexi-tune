import * as Tone from 'tone';
import type { Track, Clip, DrumHit, Note } from './types';

export class AudioEngine {
  private static instance: AudioEngine;
  private synths: Map<string, Tone.PolySynth> = new Map();
  private drumSamplers: Map<string, Tone.Sampler> = new Map();
  private metronome: Tone.Synth;
  private initialized = false;

  private constructor() {
    this.metronome = new Tone.Synth({
      volume: -10,
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 }
    }).toDestination();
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

  getOrCreateDrumSampler(trackId: string): Tone.Sampler {
    if (!this.drumSamplers.has(trackId)) {
      // For MVP, use synths as drum sounds (no samples)
      const sampler = new Tone.Sampler({
        urls: {},
        volume: -6,
      }).toDestination();
      this.drumSamplers.set(trackId, sampler);
    }
    return this.drumSamplers.get(trackId)!;
  }

  scheduleNotes(track: Track, clip: Clip, startTime: number, volume: number, muted: boolean): void {
    if (muted || !clip.notes || clip.notes.length === 0) return;

    const synth = this.getOrCreateSynth(track.id);
    
    clip.notes.forEach((note) => {
      const noteTime = startTime + note.start * (60 / Tone.Transport.bpm.value);
      const noteDuration = note.duration * (60 / Tone.Transport.bpm.value);
      const velocity = (note.velocity / 127) * volume;
      
      Tone.Transport.schedule(() => {
        synth.triggerAttackRelease(
          Tone.Frequency(note.pitch, 'midi'),
          noteDuration,
          undefined,
          velocity
        );
      }, noteTime);
    });
  }

  scheduleDrums(track: Track, clip: Clip, startTime: number, volume: number, muted: boolean): void {
    if (muted || !clip.drumHits || clip.drumHits.length === 0) return;

    // For MVP, use simple synth tones for drum sounds
    const drumSynth = new Tone.MembraneSynth({ volume: -6 }).toDestination();
    
    clip.drumHits.forEach((hit) => {
      const hitTime = startTime + hit.time * (60 / Tone.Transport.bpm.value);
      const velocity = (hit.velocity / 127) * volume;
      
      // Map drum instruments to frequencies
      const freqMap: Record<string, number> = {
        kick: 60,
        snare: 200,
        hihat: 400,
        tom: 150,
      };
      
      const freq = freqMap[hit.instrument] || 200;
      
      Tone.Transport.schedule(() => {
        drumSynth.triggerAttackRelease(freq, '16n', undefined, velocity);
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
    this.drumSamplers.forEach(sampler => sampler.dispose());
    this.synths.clear();
    this.drumSamplers.clear();
  }
}
