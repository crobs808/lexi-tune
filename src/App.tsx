import './App.css';
import { DawView } from './components/DawView';
import { PromptPanel } from './components/PromptPanel';

export function App() {
  return (
    <div className="app-shell">
      <div className="daw-section">
        <DawView />
      </div>
      <div className="prompt-section">
        <PromptPanel />
      </div>
    </div>
  );
}
