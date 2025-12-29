import { useProjectStore } from "../store";
import { AudioEngine } from "../audioEngine";
import { createDemoProject } from "../demoProject";
import { useState } from "react";

export function TransportBar() {
  const project = useProjectStore((state) => state.project);
  const ollamaStatus = useProjectStore((state) => state.ollamaStatus);
  const restartingOllama = useProjectStore((state) => state.restartingOllama);
  const isPlaying = useProjectStore((state) => state.isPlaying);
  const togglePlay = useProjectStore((state) => state.togglePlay);
  const setMetronomeEnabled = useProjectStore(
    (state) => state.setMetronomeEnabled
  );
  const updateProject = useProjectStore((state) => state.updateProject);
  const restartOllamaServer = useProjectStore(
    (state) => state.restartOllamaServer
  );
  const applyEdit = useProjectStore((state) => state.applyEdit);
  const [metronomeEnabled, setLocalMetronome] = useState(() =>
    AudioEngine.getInstance().getMetronomeEnabled()
  );
  const [isEditingBpm, setIsEditingBpm] = useState(false);
  const [bpmInput, setBpmInput] = useState(project.bpm.toString());
  const [isEditingLoop, setIsEditingLoop] = useState(false);
  const [loopInput, setLoopInput] = useState(project.loopLengthBars.toString());

  const handleToggleMetronome = () => {
    const audioEngine = AudioEngine.getInstance();
    const newState = !audioEngine.getMetronomeEnabled();
    setLocalMetronome(newState);
    setMetronomeEnabled(newState);
  };

  const handleLoadDemo = () => {
    const demoProject = createDemoProject();
    updateProject(demoProject);
  };

  const handleRestartOllama = async () => {
    if (!restartingOllama) {
      await restartOllamaServer();
    }
  };

  const handleBpmClick = () => {
    setBpmInput(project.bpm.toString());
    setIsEditingBpm(true);
  };

  const handleBpmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBpmInput(e.target.value);
  };

  const handleBpmBlur = () => {
    const bpm = parseInt(bpmInput) || project.bpm;
    const clampedBpm = Math.max(1, Math.min(300, bpm));
    applyEdit({ type: "setBPM", bpm: clampedBpm });
    setIsEditingBpm(false);
  };

  const handleBpmKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleBpmBlur();
    } else if (e.key === "Escape") {
      setIsEditingBpm(false);
    }
  };

  const handleBpmIncrement = (delta: number) => {
    const newBpm = Math.max(1, Math.min(300, project.bpm + delta));
    applyEdit({ type: "setBPM", bpm: newBpm });
  };

  const handleLoopClick = () => {
    setLoopInput(project.loopLengthBars.toString());
    setIsEditingLoop(true);
  };

  const handleLoopChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoopInput(e.target.value);
  };

  const handleLoopBlur = () => {
    const bars = parseInt(loopInput) || project.loopLengthBars;
    const clampedBars = Math.max(1, Math.min(64, bars));
    applyEdit({ type: "setLoopLength", bars: clampedBars });
    setIsEditingLoop(false);
  };

  const handleLoopKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleLoopBlur();
    } else if (e.key === "Escape") {
      setIsEditingLoop(false);
    }
  };

  const handleLoopIncrement = (delta: number) => {
    const newBars = Math.max(1, Math.min(64, project.loopLengthBars + delta));
    applyEdit({ type: "setLoopLength", bars: newBars });
  };

  return (
    <div className="transport-bar">
      <div className="transport-controls">
        <button
          className={`transport-btn ${isPlaying ? "playing" : ""}`}
          onClick={togglePlay}
        >
          {isPlaying ? "⏸ Stop" : "▶ Play"}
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
        <div className="toggle-switch" onClick={handleToggleMetronome}>
          <div className={`toggle-track ${metronomeEnabled ? "enabled" : ""}`}>
            <div className="toggle-thumb" />
          </div>
          <span className="toggle-label">⏱️</span>
        </div>

        <div className="editable-info-item">
          <label>BPM:</label>
          {isEditingBpm ? (
            <div className="editable-input-group">
              <input
                type="number"
                min="1"
                max="300"
                value={bpmInput}
                onChange={handleBpmChange}
                onBlur={handleBpmBlur}
                onKeyDown={handleBpmKeyDown}
                className="editable-input"
                autoFocus
              />
            </div>
          ) : (
            <div className="editable-value-group">
              <span
                className="info-value editable"
                onClick={handleBpmClick}
                title="Click to edit"
              >
                {project.bpm}
              </span>
              <div className="spinner-buttons">
                <button
                  className="spinner-btn up"
                  onClick={() => handleBpmIncrement(1)}
                  title="Increase BPM"
                >
                  ▲
                </button>
                <button
                  className="spinner-btn down"
                  onClick={() => handleBpmIncrement(-1)}
                  title="Decrease BPM"
                >
                  ▼
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="editable-info-item">
          <label>Loop:</label>
          {isEditingLoop ? (
            <div className="editable-input-group">
              <input
                type="number"
                min="1"
                max="64"
                value={loopInput}
                onChange={handleLoopChange}
                onBlur={handleLoopBlur}
                onKeyDown={handleLoopKeyDown}
                className="editable-input"
                autoFocus
              />
              <span className="unit">bars</span>
            </div>
          ) : (
            <div className="editable-value-group">
              <span
                className="info-value editable"
                onClick={handleLoopClick}
                title="Click to edit"
              >
                {project.loopLengthBars}
              </span>
              <span className="unit">bars</span>
              <div className="spinner-buttons">
                <button
                  className="spinner-btn up"
                  onClick={() => handleLoopIncrement(1)}
                  title="Increase bars"
                >
                  ▲
                </button>
                <button
                  className="spinner-btn down"
                  onClick={() => handleLoopIncrement(-1)}
                  title="Decrease bars"
                >
                  ▼
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          className={`ollama-indicator ${
            restartingOllama ? "restarting" : ""
          } ${ollamaStatus.connected ? "connected" : ""}`}
          onClick={handleRestartOllama}
          title={
            restartingOllama
              ? "Restarting Ollama..."
              : "Click to restart Ollama"
          }
        >
          <div
            className={`ollama-dot ${
              ollamaStatus.connected ? "connected" : ""
            } ${restartingOllama ? "loading" : ""}`}
          />
          <span>
            {restartingOllama
              ? "Ollama: restarting..."
              : ollamaStatus.connected
              ? `Ollama: ${ollamaStatus.model || "connected"}`
              : "Ollama: disconnected"}
          </span>
        </div>
      </div>
    </div>
  );
}
