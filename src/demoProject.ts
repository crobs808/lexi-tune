import type { Project, Track, Clip } from './types';

/**
 * Demo project loader for testing without Ollama
 * Creates a simple 4-bar loop with drums and bass
 */
export function createDemoProject(): Project {
  const drumTrack: Track = {
    id: 'track-drums-1',
    name: 'Drums',
    type: 'drums',
    clips: [
      {
        id: 'clip-drums-1',
        type: 'drums',
        start: 0,
        duration: 16, // 4 bars
        drumHits: [
          // Kick on 1 and 3
          { instrument: 'kick', velocity: 100, time: 0 },
          { instrument: 'kick', velocity: 100, time: 2 },
          { instrument: 'kick', velocity: 100, time: 4 },
          { instrument: 'kick', velocity: 100, time: 6 },
          { instrument: 'kick', velocity: 100, time: 8 },
          { instrument: 'kick', velocity: 100, time: 10 },
          { instrument: 'kick', velocity: 100, time: 12 },
          { instrument: 'kick', velocity: 100, time: 14 },
          // Snare on 2 and 4
          { instrument: 'snare', velocity: 90, time: 1 },
          { instrument: 'snare', velocity: 90, time: 3 },
          { instrument: 'snare', velocity: 90, time: 5 },
          { instrument: 'snare', velocity: 90, time: 7 },
          { instrument: 'snare', velocity: 90, time: 9 },
          { instrument: 'snare', velocity: 90, time: 11 },
          { instrument: 'snare', velocity: 90, time: 13 },
          { instrument: 'snare', velocity: 90, time: 15 },
          // Hi-hats on every 8th note
          { instrument: 'hihat', velocity: 60, time: 0 },
          { instrument: 'hihat', velocity: 60, time: 0.5 },
          { instrument: 'hihat', velocity: 60, time: 1 },
          { instrument: 'hihat', velocity: 60, time: 1.5 },
          { instrument: 'hihat', velocity: 60, time: 2 },
          { instrument: 'hihat', velocity: 60, time: 2.5 },
          { instrument: 'hihat', velocity: 60, time: 3 },
          { instrument: 'hihat', velocity: 60, time: 3.5 },
          { instrument: 'hihat', velocity: 60, time: 4 },
          { instrument: 'hihat', velocity: 60, time: 4.5 },
          { instrument: 'hihat', velocity: 60, time: 5 },
          { instrument: 'hihat', velocity: 60, time: 5.5 },
          { instrument: 'hihat', velocity: 60, time: 6 },
          { instrument: 'hihat', velocity: 60, time: 6.5 },
          { instrument: 'hihat', velocity: 60, time: 7 },
          { instrument: 'hihat', velocity: 60, time: 7.5 },
          { instrument: 'hihat', velocity: 60, time: 8 },
          { instrument: 'hihat', velocity: 60, time: 8.5 },
          { instrument: 'hihat', velocity: 60, time: 9 },
          { instrument: 'hihat', velocity: 60, time: 9.5 },
          { instrument: 'hihat', velocity: 60, time: 10 },
          { instrument: 'hihat', velocity: 60, time: 10.5 },
          { instrument: 'hihat', velocity: 60, time: 11 },
          { instrument: 'hihat', velocity: 60, time: 11.5 },
          { instrument: 'hihat', velocity: 60, time: 12 },
          { instrument: 'hihat', velocity: 60, time: 12.5 },
          { instrument: 'hihat', velocity: 60, time: 13 },
          { instrument: 'hihat', velocity: 60, time: 13.5 },
          { instrument: 'hihat', velocity: 60, time: 14 },
          { instrument: 'hihat', velocity: 60, time: 14.5 },
          { instrument: 'hihat', velocity: 60, time: 15 },
          { instrument: 'hihat', velocity: 60, time: 15.5 },
        ],
      },
    ],
    muted: false,
    solo: false,
    volume: 0.8,
  };

  const bassTrack: Track = {
    id: 'track-bass-1',
    name: 'Bass',
    type: 'instrument',
    instrument: 'bass',
    clips: [
      {
        id: 'clip-bass-1',
        type: 'notes',
        start: 0,
        duration: 16,
        notes: [
          // Simple C-E-G-C progression
          { pitch: 36, velocity: 80, start: 0, duration: 3.5 }, // C2
          { pitch: 40, velocity: 80, start: 4, duration: 3.5 }, // E2
          { pitch: 43, velocity: 80, start: 8, duration: 3.5 }, // G2
          { pitch: 36, velocity: 80, start: 12, duration: 3.5 }, // C2
        ],
      },
    ],
    muted: false,
    solo: false,
    volume: 0.7,
  };

  return {
    bpm: 120,
    loopLengthBars: 4,
    tracks: [drumTrack, bassTrack],
    metronomeEnabled: true,
  };
}

/**
 * Load demo project into the store
 */
export function loadDemoProject(): void {
  // This function can be called from the browser console to load a demo:
  // import { loadDemoProject } from './demoProject'
  // loadDemoProject()
  console.log('Demo project would be loaded here');
}
