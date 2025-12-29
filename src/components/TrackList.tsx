import { useProjectStore } from '../store';
import type { Track, Clip } from '../types';

export function TrackList() {
  const { project, playheadBeat } = useProjectStore();
  const loopLengthBeats = project.loopLengthBars * 4;

  if (project.tracks.length === 0) {
    return (
      <div className="empty-state">
        No tracks yet. Send a prompt to create music!
      </div>
    );
  }

  return (
    <div className="tracks-container">
      {project.tracks.map(track => (
        <TrackRow 
          key={track.id} 
          track={track} 
          loopLengthBeats={loopLengthBeats}
          playheadBeat={playheadBeat}
        />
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

  const handleMute = () => {
    applyEdit({
      type: 'updateTrack',
      trackId: track.id,
      changes: { muted: !track.muted },
    });
  };

  const handleSolo = () => {
    applyEdit({
      type: 'updateTrack',
      trackId: track.id,
      changes: { solo: !track.solo },
    });
  };

  // Calculate playhead position as percentage
  const playheadPercent = (playheadBeat % loopLengthBeats) / loopLengthBeats * 100;

  return (
    <div className="track-row">
      <div className="track-controls">
        <div className="track-name">{track.name}</div>
        <div className="track-buttons">
          <button 
            className={`track-btn ${track.muted ? 'active' : ''}`}
            onClick={handleMute}
          >
            M
          </button>
          <button 
            className={`track-btn ${track.solo ? 'active' : ''}`}
            onClick={handleSolo}
          >
            S
          </button>
        </div>
        <div style={{ marginTop: '8px', fontSize: '11px', color: '#888' }}>
          Vol: {Math.round(track.volume * 100)}%
        </div>
      </div>
      <div className="track-timeline">
        <TimelineGrid loopLengthBeats={loopLengthBeats} />
        {track.clips.map(clip => (
          <ClipView 
            key={clip.id} 
            clip={clip} 
            loopLengthBeats={loopLengthBeats}
          />
        ))}
        <div 
          className="playhead" 
          style={{ left: `${playheadPercent}%` }}
        />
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
      {beats.map(beat => (
        <div 
          key={beat} 
          className={`beat-line ${beat % 4 === 0 ? 'bar' : ''}`}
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
      {clip.type === 'drums' ? '🥁 Drums' : '🎹 Notes'}
    </div>
  );
}
