import { create } from 'zustand';
import type { Project, Track, Edit, Message, OllamaStatus } from './types';
import { Scheduler } from './scheduler';

interface ProjectState {
  project: Project;
  messages: Message[];
  ollamaStatus: OllamaStatus;
  playheadBeat: number;
  
  // Actions
  applyEdit: (edit: Edit) => void;
  applyEdits: (edits: Edit[], humanNotes: string) => void;
  addMessage: (message: Message) => void;
  setOllamaStatus: (status: OllamaStatus) => void;
  setPlayheadBeat: (beat: number) => void;
  togglePlay: () => void;
  updateProject: (project: Project) => void;
}

const defaultProject: Project = {
  bpm: 120,
  loopLengthBars: 4,
  tracks: [],
  metronomeEnabled: true,
};

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: defaultProject,
  messages: [],
  ollamaStatus: { connected: false },
  playheadBeat: 0,

  applyEdit: (edit: Edit) => {
    const currentProject = get().project;
    let newProject = { ...currentProject };

    switch (edit.type) {
      case 'setBPM':
        newProject.bpm = edit.bpm;
        break;
      case 'setLoopLength':
        newProject.loopLengthBars = edit.bars;
        break;
      case 'addTrack':
        newProject.tracks = [...newProject.tracks, edit.track];
        break;
      case 'removeTrack':
        newProject.tracks = newProject.tracks.filter(t => t.id !== edit.trackId);
        break;
      case 'addClip':
        newProject.tracks = newProject.tracks.map(t =>
          t.id === edit.trackId
            ? { ...t, clips: [...t.clips, edit.clip] }
            : t
        );
        break;
      case 'removeClip':
        newProject.tracks = newProject.tracks.map(t =>
          t.id === edit.trackId
            ? { ...t, clips: t.clips.filter(c => c.id !== edit.clipId) }
            : t
        );
        break;
      case 'updateTrack':
        newProject.tracks = newProject.tracks.map(t =>
          t.id === edit.trackId
            ? { ...t, ...edit.changes }
            : t
        );
        break;
      case 'setMetronome':
        newProject.metronomeEnabled = edit.enabled;
        break;
    }

    set({ project: newProject });
    Scheduler.getInstance().updateProject(newProject);
  },

  applyEdits: (edits: Edit[], humanNotes: string) => {
    const scheduler = Scheduler.getInstance();
    
    // Queue the edits to be applied at the next bar boundary
    scheduler.applyEditsAtNextBar(() => {
      edits.forEach(edit => get().applyEdit(edit));
      
      // Add assistant message with human notes
      get().addMessage({
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: humanNotes,
        timestamp: Date.now(),
        humanNotes,
      });
    });
  },

  addMessage: (message: Message) => {
    set(state => ({ messages: [...state.messages, message] }));
  },

  setOllamaStatus: (status: OllamaStatus) => {
    set({ ollamaStatus: status });
  },

  setPlayheadBeat: (beat: number) => {
    set({ playheadBeat: beat });
  },

  togglePlay: () => {
    Scheduler.getInstance().toggle();
  },

  updateProject: (project: Project) => {
    set({ project });
    Scheduler.getInstance().updateProject(project);
  },
}));

// Initialize scheduler callback
const scheduler = Scheduler.getInstance();
scheduler.onPlayheadUpdate((beat) => {
  useProjectStore.getState().setPlayheadBeat(beat);
});
