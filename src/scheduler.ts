import * as Tone from 'tone';
import { AudioEngine } from './audioEngine';
import type { Project } from './types';

export class Scheduler {
  private static instance: Scheduler;
  private audioEngine: AudioEngine;
  private currentProject: Project | null = null;
  private isPlaying = false;
  private scheduledEventId: number | null = null;
  private playheadCallback: ((beat: number) => void) | null = null;

  private constructor() {
    this.audioEngine = AudioEngine.getInstance();
    this.setupTransportLoop();
  }

  static getInstance(): Scheduler {
    if (!Scheduler.instance) {
      Scheduler.instance = new Scheduler();
    }
    return Scheduler.instance;
  }

  private setupTransportLoop(): void {
    // Schedule events for each loop iteration
    Tone.Transport.scheduleRepeat((time) => {
      if (!this.currentProject) return;
      this.scheduleLoop(time);
    }, `${this.getLoopDuration()}m`);
  }

  private getLoopDuration(): number {
    return this.currentProject?.loopLengthBars || 4;
  }

  private scheduleLoop(startTime: number): void {
    if (!this.currentProject) return;

    const { tracks, metronomeEnabled } = this.currentProject;
    const loopDuration = this.getLoopDuration();

    // Schedule metronome
    if (metronomeEnabled) {
      for (let beat = 0; beat < loopDuration * 4; beat++) {
        const beatTime = startTime + beat * (60 / Tone.Transport.bpm.value);
        const isDownbeat = beat % 4 === 0;
        Tone.Transport.schedule(() => {
          this.audioEngine.playMetronomeClick(Tone.now(), isDownbeat);
        }, beatTime);
      }
    }

    // Check for solo tracks
    const hasSolo = tracks.some(t => t.solo);

    // Schedule all tracks
    tracks.forEach((track) => {
      const shouldPlay = hasSolo ? track.solo : !track.muted;
      
      track.clips.forEach((clip) => {
        // Only schedule clips that fall within the loop
        if (clip.start < loopDuration * 4) {
          if (clip.type === 'notes') {
            this.audioEngine.scheduleNotes(track, clip, startTime, track.volume, !shouldPlay);
          } else if (clip.type === 'drums') {
            this.audioEngine.scheduleDrums(track, clip, startTime, track.volume, !shouldPlay);
          }
        }
      });
    });
  }

  updateProject(project: Project): void {
    this.currentProject = project;
    Tone.Transport.bpm.value = project.bpm;
    Tone.Transport.loop = true;
    Tone.Transport.loopEnd = `${project.loopLengthBars}m`;
  }

  async start(): Promise<void> {
    if (this.isPlaying) return;
    
    await this.audioEngine.initialize();
    Tone.Transport.start();
    this.isPlaying = true;
    this.startPlayheadUpdates();
  }

  stop(): void {
    if (!this.isPlaying) return;
    
    Tone.Transport.stop();
    Tone.Transport.position = 0;
    this.isPlaying = false;
    this.stopPlayheadUpdates();
    this.audioEngine.cleanup();
  }

  toggle(): void {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getCurrentBeat(): number {
    const position = Tone.Transport.position as string;
    const [bars, beats, sixteenths] = position.split(':').map(Number);
    return bars * 4 + beats + sixteenths / 4;
  }

  onPlayheadUpdate(callback: (beat: number) => void): void {
    this.playheadCallback = callback;
  }

  private startPlayheadUpdates(): void {
    const update = () => {
      if (this.isPlaying && this.playheadCallback) {
        this.playheadCallback(this.getCurrentBeat());
      }
      this.scheduledEventId = requestAnimationFrame(update);
    };
    this.scheduledEventId = requestAnimationFrame(update);
  }

  private stopPlayheadUpdates(): void {
    if (this.scheduledEventId !== null) {
      cancelAnimationFrame(this.scheduledEventId);
      this.scheduledEventId = null;
    }
  }

  // Apply edits quantized to bar boundary
  applyEditsAtNextBar(applyFunction: () => void): void {
    const currentBeat = this.getCurrentBeat();
    const beatsPerBar = 4;
    const currentBar = Math.floor(currentBeat / beatsPerBar);
    const nextBarBeat = (currentBar + 1) * beatsPerBar;
    const delay = (nextBarBeat - currentBeat) * (60 / Tone.Transport.bpm.value);

    setTimeout(() => {
      applyFunction();
    }, delay * 1000);
  }
}
