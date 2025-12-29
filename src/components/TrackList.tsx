import { useProjectStore } from "../store";
import type { Track, Clip } from "../types";
import { useState } from "react";

export function TrackList() {
  const { project, playheadBeat } = useProjectStore();
  const applyEdit = useProjectStore((state) => state.applyEdit);
  const loopLengthBeats = project.loopLengthBars * 4;
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";

    // Calculate which track position the user is hovering over
    const container = e.currentTarget as HTMLElement;

    // Find the track index based on vertical position
    const trackRows = container.querySelectorAll(".track-row");
    let insertIndex = 0;

    for (let i = 0; i < trackRows.length; i++) {
      const trackRect = (trackRows[i] as HTMLElement).getBoundingClientRect();
      const trackCenterY = trackRect.top + trackRect.height / 2;

      if (e.clientY < trackCenterY) {
        insertIndex = i;
        break;
      }
      insertIndex = i + 1;
    }

    setDragOverIndex(insertIndex);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if we're leaving the container entirely
    const container = e.currentTarget;
    if (
      e.relatedTarget === null ||
      !container.contains(e.relatedTarget as Node)
    ) {
      setDragOverIndex(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverIndex(null);

    try {
      const data = e.dataTransfer.getData("application/json");
      const instrument = JSON.parse(data);

      // Calculate insertion index based on drop position
      const container = e.currentTarget as HTMLElement;

      const trackRows = container.querySelectorAll(".track-row");
      let insertIndex = 0;

      for (let i = 0; i < trackRows.length; i++) {
        const trackRect = (trackRows[i] as HTMLElement).getBoundingClientRect();
        const trackCenterY = trackRect.top + trackRect.height / 2;

        if (e.clientY < trackCenterY) {
          insertIndex = i;
          break;
        }
        insertIndex = i + 1;
      }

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
        index: insertIndex,
      });
    } catch (error) {
      console.warn("Failed to process dropped instrument:", error);
    }
  };

  if (project.tracks.length === 0) {
    return (
      <div
        className="empty-state"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        No tracks yet. Drag instruments here or send a prompt to create music!
      </div>
    );
  }

  return (
    <div
      className="tracks-container"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {dragOverIndex !== null && dragOverIndex === 0 && (
        <div className="drop-indicator drop-indicator-top" />
      )}
      {project.tracks.map((track, index) => (
        <div key={track.id}>
          <TrackRow
            track={track}
            loopLengthBeats={loopLengthBeats}
            playheadBeat={playheadBeat}
          />
          {dragOverIndex !== null && dragOverIndex === index + 1 && (
            <div className="drop-indicator" />
          )}
        </div>
      ))}
    </div>
  );
}

interface TrackRowProps {
  track: Track;
  loopLengthBeats: number;
  playheadBeat: number;
}

function TrackRow({ track, loopLengthBeats, playheadBeat }: TrackRowProps) {
  const { applyEdit } = useProjectStore();
  const [isEditingVolume, setIsEditingVolume] = useState(false);
  const [volumeInput, setVolumeInput] = useState(
    Math.round(track.volume * 100).toString()
  );

  const handleChordDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const chordName = e.dataTransfer.getData("chord");

    if (!chordName) return;

    // Calculate which beat the chord was dropped on
    const timeline = e.currentTarget;
    const timelineRect = timeline.getBoundingClientRect();
    const dropX = e.clientX - timelineRect.left;
    const dropPercent = (dropX / timelineRect.width) * 100;
    const beatPosition = (dropPercent / 100) * loopLengthBeats;

    // Snap to nearest 0.5 beat (half-beat resolution)
    const snappedBeat = Math.round(beatPosition * 2) / 2;

    // Find the first clip (for now, add chord to the first clip)
    // In the future, could add to all clips or allow per-clip chord changes
    const firstClip = track.clips[0];
    if (!firstClip) return;

    const chordId = `chord-${Date.now()}`;

    // Update the clip with the new chord
    applyEdit({
      type: "updateClip",
      trackId: track.id,
      clipId: firstClip.id,
      changes: {
        chords: [
          ...(firstClip.chords || []),
          {
            id: chordId,
            name: chordName,
            beat: snappedBeat,
          },
        ],
      },
    });
  };

  const handleMute = () => {
    applyEdit({
      type: "updateTrack",
      trackId: track.id,
      changes: { muted: !track.muted },
    });
  };

  const handleSolo = () => {
    applyEdit({
      type: "updateTrack",
      trackId: track.id,
      changes: { solo: !track.solo },
    });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    applyEdit({
      type: "updateTrack",
      trackId: track.id,
      changes: { volume: newVolume },
    });
  };

  const handleVolumeTextClick = () => {
    setVolumeInput(Math.round(track.volume * 100).toString());
    setIsEditingVolume(true);
  };

  const handleVolumeTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolumeInput(e.target.value);
  };

  const handleVolumeTextBlur = () => {
    const percent = parseInt(volumeInput) || 0;
    const clampedPercent = Math.max(0, Math.min(100, percent));
    const newVolume = clampedPercent / 100;
    applyEdit({
      type: "updateTrack",
      trackId: track.id,
      changes: { volume: newVolume },
    });
    setIsEditingVolume(false);
  };

  const handleVolumeTextKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter") {
      handleVolumeTextBlur();
    } else if (e.key === "Escape") {
      setIsEditingVolume(false);
    }
  };

  // Calculate playhead position as percentage
  const playheadPercent =
    ((playheadBeat % loopLengthBeats) / loopLengthBeats) * 100;

  return (
    <div className="track-row">
      <div className="track-volume-slider">
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={track.volume}
          onChange={handleVolumeChange}
          className="volume-input"
          title={`Volume: ${Math.round(track.volume * 100)}%`}
        />
        {isEditingVolume ? (
          <input
            type="number"
            min="0"
            max="100"
            value={volumeInput}
            onChange={handleVolumeTextChange}
            onBlur={handleVolumeTextBlur}
            onKeyDown={handleVolumeTextKeyDown}
            className="volume-text-input"
            autoFocus
          />
        ) : (
          <div
            className="volume-label"
            onClick={handleVolumeTextClick}
            title="Click to edit"
          >
            {Math.round(track.volume * 100)}%
          </div>
        )}
      </div>
      <div className="track-controls">
        <div className="track-name">{track.name}</div>
        <div className="track-buttons">
          <button
            className={`track-btn ${track.muted ? "active" : ""}`}
            onClick={handleMute}
          >
            M
          </button>
          <button
            className={`track-btn ${track.solo ? "active" : ""}`}
            onClick={handleSolo}
          >
            S
          </button>
        </div>
      </div>
      <div
        className="track-timeline"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleChordDrop}
      >
        <TimelineGrid loopLengthBeats={loopLengthBeats} />
        {track.clips.map((clip) => (
          <ClipView
            key={clip.id}
            clip={clip}
            loopLengthBeats={loopLengthBeats}
          />
        ))}
        {track.clips.map((clip) => (
          <NoteDisplay
            key={`notes-${clip.id}`}
            clip={clip}
            loopLengthBeats={loopLengthBeats}
          />
        ))}
        {track.clips.map((clip) => (
          <ChordDisplay
            key={`chords-${clip.id}`}
            clip={clip}
            loopLengthBeats={loopLengthBeats}
          />
        ))}
        <div className="playhead" style={{ left: `${playheadPercent}%` }} />
      </div>
    </div>
  );
}

interface TimelineGridProps {
  loopLengthBeats: number;
}

function TimelineGrid({ loopLengthBeats }: TimelineGridProps) {
  const beats = Array.from({ length: loopLengthBeats }, (_, i) => i);

  return (
    <div className="timeline-grid">
      {beats.map((beat) => (
        <div
          key={beat}
          className={`beat-line ${beat % 4 === 0 ? "bar" : ""}`}
        />
      ))}
    </div>
  );
}

interface ClipViewProps {
  clip: Clip;
  loopLengthBeats: number;
}

function ClipView({ clip, loopLengthBeats }: ClipViewProps) {
  const startPercent = (clip.start / loopLengthBeats) * 100;
  const widthPercent = (clip.duration / loopLengthBeats) * 100;

  return (
    <div
      className={`clip ${clip.type}`}
      style={{
        left: `${startPercent}%`,
        width: `${widthPercent}%`,
      }}
    >
      {clip.type === "drums" ? "🥁 Drums" : "🎹 Notes"}
    </div>
  );
}

interface NoteDisplayProps {
  clip: Clip;
  loopLengthBeats: number;
}

function NoteDisplay({ clip, loopLengthBeats }: NoteDisplayProps) {
  if (clip.type === "drums" || !clip.notes || clip.notes.length === 0) {
    return null;
  }

  // Convert MIDI note numbers to note names
  const midiToNoteName = (midi: number): string => {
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
  };

  // Get unique notes (remove duplicates and sort)
  const uniqueNotes = Array.from(new Set(clip.notes.map((n) => n.pitch)))
    .sort((a, b) => b - a) // Sort descending for visual preference (highest to lowest)
    .slice(0, 3) // Show max 3 notes
    .map(midiToNoteName);

  // If no unique notes, don't render
  if (uniqueNotes.length === 0) {
    return null;
  }

  const startPercent = (clip.start / loopLengthBeats) * 100;
  const widthPercent = (clip.duration / loopLengthBeats) * 100;

  return (
    <div
      className="note-display"
      style={{
        left: `${startPercent}%`,
        width: `${widthPercent}%`,
      }}
      title={`Notes: ${uniqueNotes.join(", ")}`}
    >
      {uniqueNotes.join(" ")}
    </div>
  );
}
interface ChordDisplayProps {
  clip: Clip;
  loopLengthBeats: number;
}

function ChordDisplay({ clip, loopLengthBeats }: ChordDisplayProps) {
  if (!clip.chords || clip.chords.length === 0) {
    return null;
  }

  return (
    <>
      {clip.chords.map((chord) => {
        const chordBeatPosition = clip.start + chord.beat;
        const chordPercent = (chordBeatPosition / loopLengthBeats) * 100;

        return (
          <div
            key={chord.id}
            className="chord-marker"
            style={{
              left: `${chordPercent}%`,
            }}
            title={`Chord: ${chord.name} at beat ${chord.beat}`}
          >
            {chord.name}
          </div>
        );
      })}
    </>
  );
}
