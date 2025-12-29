import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { initializeOllama } from './ollama';
import { Scheduler } from './scheduler';
import { useProjectStore } from './store';
import './App.css';

// Initialize Ollama connection monitoring
initializeOllama();

// Initialize scheduler with default project
const scheduler = Scheduler.getInstance();
scheduler.updateProject(useProjectStore.getState().project);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
