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
    midiChannel: 9, // Standard MIDI drum channel
    clips: [
      {
        id: 'clip-drums-1',
        type: 'drums',
        start: 0,
        duration: 16, // 4 bars
        drumHits: [
          // Kick on every beat
          { instrument: 'kick', velocity: 100, time: 0 },
          { instrument: 'kick', velocity: 100, time: 2 },
          { instrument: 'kick', velocity: 100, time: 4 },
          { instrument: 'kick', velocity: 100, time: 6 },
          { instrument: 'kick', velocity: 100, time: 8 },
          { instrument: 'kick', velocity: 100, time: 10 },
          { instrument: 'kick', velocity: 100, time: 12 },
          { instrument: 'kick', velocity: 100, time: 14 },
          // Snare on beats 2 and 4
          { instrument: 'snare', velocity: 90, time: 2 },
          { instrument: 'snare', velocity: 90, time: 6 },
          { instrument: 'snare', velocity: 90, time: 10 },
          { instrument: 'snare', velocity: 90, time: 14 },
          // Hi-hats on every quarter note
          { instrument: 'hihat', velocity: 70, time: 0 },
          { instrument: 'hihat', velocity: 70, time: 1 },
          { instrument: 'hihat', velocity: 70, time: 2 },
          { instrument: 'hihat', velocity: 70, time: 3 },
          { instrument: 'hihat', velocity: 70, time: 4 },
          { instrument: 'hihat', velocity: 70, time: 5 },
          { instrument: 'hihat', velocity: 70, time: 6 },
          { instrument: 'hihat', velocity: 70, time: 7 },
          { instrument: 'hihat', velocity: 70, time: 8 },
          { instrument: 'hihat', velocity: 70, time: 9 },
          { instrument: 'hihat', velocity: 70, time: 10 },
          { instrument: 'hihat', velocity: 70, time: 11 },
          { instrument: 'hihat', velocity: 70, time: 12 },
          { instrument: 'hihat', velocity: 70, time: 13 },
          { instrument: 'hihat', velocity: 70, time: 14 },
          { instrument: 'hihat', velocity: 70, time: 15 },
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
    instrument: 'electricBass',
    midiProgram: 33, // Electric Bass (finger)
    clips: [
      {
        id: 'clip-bass-1',
        type: 'notes',
        start: 0,
        duration: 16,
        notes: [
          // C-E-G-C progression (Major chord arpeggio)
          { pitch: 36, velocity: 80, start: 0, duration: 3.5 }, // C2
          { pitch: 40, velocity: 80, start: 4, duration: 3.5 }, // E2
          { pitch: 43, velocity: 80, start: 8, duration: 3.5 }, // G2
          { pitch: 48, velocity: 80, start: 12, duration: 3.5 }, // C3
        ],
      },
    ],
    muted: false,
    solo: false,
    volume: 0.7,
  };

  const pianoTrack: Track = {
    id: 'track-piano-1',
    name: 'Piano',
    type: 'instrument',
    instrument: 'piano',
    midiProgram: 0, // Acoustic Grand Piano
    clips: [
      {
        id: 'clip-piano-1',
        type: 'notes',
        start: 0,
        duration: 16,
        notes: [
          // C Major chord
          { pitch: 60, velocity: 70, start: 0, duration: 4 }, // C4
          { pitch: 64, velocity: 70, start: 0, duration: 4 }, // E4
          { pitch: 67, velocity: 70, start: 0, duration: 4 }, // G4
          // E Minor chord
          { pitch: 64, velocity: 70, start: 4, duration: 4 }, // E4
          { pitch: 67, velocity: 70, start: 4, duration: 4 }, // G4
          { pitch: 71, velocity: 70, start: 4, duration: 4 }, // B4
          // G Major chord
          { pitch: 67, velocity: 70, start: 8, duration: 4 }, // G4
          { pitch: 71, velocity: 70, start: 8, duration: 4 }, // B4
          { pitch: 74, velocity: 70, start: 8, duration: 4 }, // D5
          // A Minor chord
          { pitch: 69, velocity: 70, start: 12, duration: 4 }, // A4
          { pitch: 72, velocity: 70, start: 12, duration: 4 }, // C5
          { pitch: 76, velocity: 70, start: 12, duration: 4 }, // E5
        ],
      },
    ],
    muted: false,
    solo: false,
    volume: 0.6,
  };

  return {
    bpm: 120,
    loopLengthBars: 4,
    tracks: [drumTrack, bassTrack, pianoTrack],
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
