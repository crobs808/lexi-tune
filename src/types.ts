// Core types for LexiTune

export interface Note {
  pitch: number; // MIDI note number (0-127)
  velocity: number; // 0-127
  start: number; // In beats
  duration: number; // In beats
}

export interface DrumHit {
  instrument: string; // 'kick' | 'snare' | 'hihat' | 'tom' | etc.
  velocity: number; // 0-127
  time: number; // In beats
}

export interface Chord {
  id: string;
  name: string; // 'C', 'Dm', 'Em', 'F', 'G', 'Am', etc.
  beat: number; // Position in beats (can be fractional for half-beats)
}

export interface Clip {
  id: string;
  type: "notes" | "drums";
  start: number; // In beats
  duration: number; // In beats
  notes?: Note[];
  drumHits?: DrumHit[];
  chords?: Chord[];
}

export interface Track {
  id: string;
  name: string;
  type: "instrument" | "drums";
  clips: Clip[];
  muted: boolean;
  solo: boolean;
  volume: number; // 0-1
  instrument?: string; // 'synth' | 'bass' | 'lead' | etc.
  midiProgram?: number; // 0-127, GM instrument number (0=Piano, 25=Guitar, etc.)
  midiChannel?: number; // 0-15, MIDI channel for this track
}

export interface Project {
  bpm: number;
  loopLengthBars: number;
  tracks: Track[];
  metronomeEnabled: boolean;
}

export interface EditPlan {
  humanNotes: string; // Brief summary for user
  edits: Edit[];
}

export type Edit =
  | { type: "setBPM"; bpm: number }
  | { type: "setLoopLength"; bars: number }
  | { type: "addTrack"; track: Track; index?: number }
  | { type: "removeTrack"; trackId: string }
  | { type: "addClip"; trackId: string; clip: Clip }
  | { type: "removeClip"; trackId: string; clipId: string }
  | { type: "updateTrack"; trackId: string; changes: Partial<Track> }
  | {
      type: "updateClip";
      trackId: string;
      clipId: string;
      changes: Partial<Clip>;
    }
  | { type: "setMetronome"; enabled: boolean };

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  humanNotes?: string; // For assistant messages
}

export interface OllamaStatus {
  connected: boolean;
  model?: string;
  error?: string;
}
