import { useProjectStore } from "../store";
import { useRef } from "react";

interface Instrument {
  name: string;
  icon: string;
  midiProgram: number;
  type: "instrument" | "drums";
}

const INSTRUMENTS: Instrument[] = [
  // Pianos
  { name: "Acoustic Piano", icon: "🎹", midiProgram: 0, type: "instrument" },
  { name: "Electric Piano", icon: "🎹", midiProgram: 4, type: "instrument" },
  { name: "Organ", icon: "🎹", midiProgram: 19, type: "instrument" },

  // Percussion
  { name: "Drums", icon: "🥁", midiProgram: 0, type: "drums" },
  { name: "Marimba", icon: "🎼", midiProgram: 12, type: "instrument" },
  { name: "Vibraphone", icon: "🎼", midiProgram: 11, type: "instrument" },
  { name: "Glockenspiel", icon: "🎼", midiProgram: 9, type: "instrument" },

  // Guitars
  { name: "Acoustic Guitar", icon: "🎸", midiProgram: 24, type: "instrument" },
  { name: "Electric Guitar", icon: "🎸", midiProgram: 25, type: "instrument" },
  { name: "Bass Guitar", icon: "🎸", midiProgram: 32, type: "instrument" },

  // Strings
  { name: "Violin", icon: "🎻", midiProgram: 40, type: "instrument" },
  { name: "Viola", icon: "🎻", midiProgram: 41, type: "instrument" },
  { name: "Cello", icon: "🎻", midiProgram: 42, type: "instrument" },
  { name: "Contrabass", icon: "🎻", midiProgram: 43, type: "instrument" },
  { name: "Strings", icon: "🎻", midiProgram: 48, type: "instrument" },

  // Brass
  { name: "Trumpet", icon: "🎺", midiProgram: 56, type: "instrument" },
  { name: "Trombone", icon: "🎺", midiProgram: 57, type: "instrument" },
  { name: "Tuba", icon: "🎺", midiProgram: 58, type: "instrument" },
  { name: "French Horn", icon: "🎺", midiProgram: 60, type: "instrument" },

  // Reeds
  { name: "Saxophone", icon: "🎷", midiProgram: 64, type: "instrument" },
  { name: "Oboe", icon: "🎷", midiProgram: 68, type: "instrument" },
  { name: "Clarinet", icon: "🎷", midiProgram: 71, type: "instrument" },

  // Pipes
  { name: "Flute", icon: "🪈", midiProgram: 73, type: "instrument" },
  { name: "Recorder", icon: "🪈", midiProgram: 74, type: "instrument" },
  { name: "Pan Flute", icon: "🪈", midiProgram: 75, type: "instrument" },
  { name: "Whistle", icon: "🪈", midiProgram: 78, type: "instrument" },

  // Synth Lead
  { name: "Synth Lead", icon: "🎛️", midiProgram: 80, type: "instrument" },
  { name: "Synth Square", icon: "🎛️", midiProgram: 81, type: "instrument" },
  { name: "Synth Saw", icon: "🎛️", midiProgram: 82, type: "instrument" },

  // Synth Pads
  { name: "Synth Pad", icon: "🎛️", midiProgram: 88, type: "instrument" },
  { name: "Synth Choir", icon: "🎛️", midiProgram: 91, type: "instrument" },

  // Ethnic
  { name: "Sitar", icon: "🎤", midiProgram: 104, type: "instrument" },
  { name: "Kalimba", icon: "🎤", midiProgram: 108, type: "instrument" },

  // Bells
  { name: "Bells", icon: "🔔", midiProgram: 112, type: "instrument" },
];

export function InstrumentPalette() {
  const applyEdit = useProjectStore((state) => state.applyEdit);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleDragStart = (e: React.DragEvent, instrument: Instrument) => {
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("application/json", JSON.stringify(instrument));
  };

  const addTrack = (instrument: Instrument) => {
    const trackId = `track-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const clipId = `clip-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    applyEdit({
      type: "addTrack",
      track: {
        id: trackId,
        name: instrument.name,
        type: instrument.type,
        clips: [
          {
            id: clipId,
            type: instrument.type === "drums" ? "drums" : "notes",
            start: 0,
            duration: 16,
            notes: instrument.type === "drums" ? undefined : [],
            drumHits: instrument.type === "drums" ? [] : undefined,
          },
        ],
        volume: 1,
        muted: false,
        solo: false,
        midiProgram: instrument.midiProgram,
      },
    });
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      const newScrollLeft =
        scrollContainerRef.current.scrollLeft +
        (direction === "left" ? -scrollAmount : scrollAmount);
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="instrument-palette">
      <div className="palette-label">
        Drag instruments to tracks • Drag chords to tracks:
      </div>
      <div className="carousel-container">
        <button
          className="carousel-btn carousel-btn-left"
          onClick={() => scroll("left")}
          title="Scroll left"
        >
          ◀
        </button>
        <div className="palette-instruments" ref={scrollContainerRef}>
          {INSTRUMENTS.map((instrument) => (
            <div
              key={instrument.name}
              className="instrument-item"
              draggable
              onDragStart={(e) => handleDragStart(e, instrument)}
              onClick={() => addTrack(instrument)}
              title={`Drag to add ${instrument.name} or click to add immediately`}
            >
              <div className="instrument-icon">{instrument.icon}</div>
              <div className="instrument-name">{instrument.name}</div>
            </div>
          ))}
        </div>
        <button
          className="carousel-btn carousel-btn-right"
          onClick={() => scroll("right")}
          title="Scroll right"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
