import { useProjectStore } from '../store';
import { Scheduler } from '../scheduler';
import { TransportBar } from './TransportBar';
import { TrackList } from './TrackList';

export function DawView() {
  return (
    <div className="daw-view">
      <TransportBar />
      <div className="timeline-area">
        <TrackList />
      </div>
    </div>
  );
}
