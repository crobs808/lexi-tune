import { TransportBar } from "./TransportBar";
import { InstrumentPalette } from "./InstrumentPalette";
import { ChordPalette } from "./ChordPalette";
import { TrackList } from "./TrackList";

export function DawView() {
  return (
    <div className="daw-view">
      <TransportBar />
      <InstrumentPalette />
      <ChordPalette />
      <div className="timeline-area">
        <TrackList />
      </div>
    </div>
  );
}
