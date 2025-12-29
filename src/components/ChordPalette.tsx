import { useState, useRef } from "react";
import * as Tone from "tone";

// Most common chords in traditional pop/rock music
const COMMON_CHORDS = [
  "G",
  "D",
  "Em",
  "C",
  "Am",
  "E",
  "A",
  "B",
  "Bm",
  "F",
  "F#m",
  "D#m",
];

// Chord definitions: array of MIDI note numbers for each chord
const CHORD_NOTES: Record<string, number[]> = {
  G: [43, 47, 50],      // G3, B3, D4
  D: [50, 54, 57],      // D4, F#4, A4
  Em: [52, 55, 59],     // E4, G4, B4
  C: [60, 64, 67],      // C4, E4, G4
  Am: [57, 60, 64],     // A3, C4, E4
  E: [52, 56, 59],      // E4, G#4, B4
  A: [57, 61, 64],      // A3, C#4, E4
  B: [59, 63, 66],      // B3, D#4, F#4
  Bm: [59, 62, 66],     // B3, D4, F#4
  F: [65, 69, 72],      // F4, A4, C5
  "F#m": [66, 69, 73],  // F#4, A4, C#5
  "D#m": [63, 66, 70],  // D#4, F#4, A#4
};

// Initialize Tone.js synth for chord preview
let pianoSynth: Tone.Synth | null = null;

async function initPianoSynth() {
  if (pianoSynth) return pianoSynth;

  await Tone.start();

  pianoSynth = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: {
      attack: 0.005,
      decay: 0.1,
      sustain: 0.3,
      release: 1,
    },
  }).toDestination();

  return pianoSynth;
}

// Convert MIDI note numbers to note names for Tone.js
function midiToNoteName(midi: number): string {
  const notes = [
    "C",
    "C#",
    "D",
    "D#",
    "E",
    "F",
    "F#",
    "G",
    "G#",
    "A",
    "A#",
    "B",
  ];
  const octave = Math.floor(midi / 12) - 1;
  const note = notes[midi % 12];
  return `${note}${octave}`;
}

async function playChord(chordName: string) {
  const synth = await initPianoSynth();
  if (!synth) return;

  const midiNotes = CHORD_NOTES[chordName];
  if (!midiNotes) return;

  const noteNames = midiNotes.map(midiToNoteName);

  // Play all notes together using now() to trigger them simultaneously
  const now = Tone.now();
  noteNames.forEach((note) => {
    synth.triggerAttackRelease(note, "0.5", now);
  });
}

export function ChordPalette() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [playingChord, setPlayingChord] = useState<string | null>(null);

  const scroll = (direction: "left" | "right") => {
    const container = containerRef.current;
    if (!container) return;

    const scrollAmount = 150;
    const newPosition =
      direction === "left"
        ? Math.max(0, scrollPosition - scrollAmount)
        : scrollPosition + scrollAmount;

    container.scrollTo({
      left: newPosition,
      behavior: "smooth",
    });

    setScrollPosition(newPosition);
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    chord: string
  ) => {
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("chord", chord);
  };

  const handleChordClick = async (chord: string) => {
    setPlayingChord(chord);
    await playChord(chord);
    // Reset after the sound finishes (roughly 1.5 seconds)
    setTimeout(() => setPlayingChord(null), 1500);
  };

  return (
    <div className="chord-palette-wrapper">
      <div className="chord-palette">
        <button
          className="chord-carousel-btn left"
          onClick={() => scroll("left")}
          title="Scroll left"
        >
          ◀
        </button>

        <div className="chord-carousel-container" ref={containerRef}>
          <div className="chord-items">
            {COMMON_CHORDS.map((chord) => (
              <div
                key={chord}
                className={`chord-item ${playingChord === chord ? "playing" : ""}`}
                draggable
                onDragStart={(e) => handleDragStart(e, chord)}
                onClick={() => handleChordClick(chord)}
                title={`Click to preview ${chord} • Drag to tracks`}
              >
                {chord}
              </div>
            ))}
          </div>
        </div>

        <button
          className="chord-carousel-btn right"
          onClick={() => scroll("right")}
          title="Scroll right"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
