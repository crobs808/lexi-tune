import { useProjectStore } from '../store';
import { Scheduler } from '../scheduler';
import { createDemoProject } from '../demoProject';

export function TransportBar() {
  const { project, ollamaStatus, togglePlay, updateProject } = useProjectStore();
  const scheduler = Scheduler.getInstance();
  const isPlaying = scheduler.getIsPlaying();

  const handleToggleMetronome = () => {
    useProjectStore.getState().applyEdit({
      type: 'setMetronome',
      enabled: !project.metronomeEnabled,
    });
  };

  const handleLoadDemo = () => {
    const demoProject = createDemoProject();
    updateProject(demoProject);
  };

  return (
    <div className="transport-bar">
      <div className="transport-controls">
        <button 
          className={`transport-btn ${isPlaying ? 'playing' : ''}`}
          onClick={togglePlay}
        >
          {isPlaying ? '⏸ Stop' : '▶ Play'}
        </button>
        <button 
          className={`transport-btn ${project.metronomeEnabled ? 'active' : ''}`}
          onClick={handleToggleMetronome}
        >
          🎵 Metro
        </button>
        {project.tracks.length === 0 && (
          <button 
            className="transport-btn"
            onClick={handleLoadDemo}
            title="Load a demo project to test without Ollama"
          >
            📦 Load Demo
          </button>
        )}
      </div>

      <div className="transport-info">
        <div className="info-item">
          <label>BPM:</label>
          <span className="info-value">{project.bpm}</span>
        </div>
        <div className="info-item">
          <label>Loop:</label>
          <span className="info-value">{project.loopLengthBars} bars</span>
        </div>
        <div className="ollama-indicator">
          <div className={`ollama-dot ${ollamaStatus.connected ? 'connected' : ''}`} />
          <span>
            {ollamaStatus.connected 
              ? `Ollama: ${ollamaStatus.model || 'connected'}` 
              : 'Ollama: disconnected'}
          </span>
        </div>
      </div>
    </div>
  );
}
