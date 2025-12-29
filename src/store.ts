import { create } from "zustand";
import type { Project, Edit, Message, OllamaStatus } from "./types";
import { Scheduler } from "./scheduler";
import { AudioEngine } from "./audioEngine";

interface ProjectState {
  project: Project;
  messages: Message[];
  ollamaStatus: OllamaStatus;
  playheadBeat: number;
  isPlaying: boolean;
  restartingOllama: boolean;

  // Actions
  applyEdit: (edit: Edit) => void;
  applyEdits: (edits: Edit[], humanNotes: string) => void;
  addMessage: (message: Message) => void;
  setOllamaStatus: (status: OllamaStatus) => void;
  setPlayheadBeat: (beat: number) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setMetronomeEnabled: (enabled: boolean) => void;
  updateProject: (project: Project) => void;
  restartOllamaServer: () => Promise<void>;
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
  isPlaying: false,
  restartingOllama: false,

  applyEdit: (edit: Edit) => {
    const currentProject = get().project;
    let newProject = { ...currentProject };

    switch (edit.type) {
      case "setBPM":
        newProject.bpm = edit.bpm;
        break;
      case "setLoopLength":
        newProject.loopLengthBars = edit.bars;
        break;
      case "addTrack":
        if (edit.track && typeof edit.track === "object") {
          const newTrack = {
            ...edit.track,
            clips: edit.track.clips || [], // Ensure clips array exists
          };

          if (
            edit.index !== undefined &&
            edit.index >= 0 &&
            edit.index <= newProject.tracks.length
          ) {
            const newTracks = [...newProject.tracks];
            newTracks.splice(edit.index, 0, newTrack);
            newProject.tracks = newTracks;
          } else {
            newProject.tracks = [...newProject.tracks, newTrack];
          }
        }
        break;
      case "removeTrack":
        newProject.tracks = newProject.tracks.filter(
          (t) => t.id !== edit.trackId
        );
        break;
      case "addClip":
        newProject.tracks = newProject.tracks.map((t) =>
          t.id === edit.trackId
            ? {
                ...t,
                clips: [...(t.clips || []), edit.clip],
              }
            : t
        );
        break;
      case "removeClip":
        newProject.tracks = newProject.tracks.map((t) =>
          t.id === edit.trackId
            ? {
                ...t,
                clips: (t.clips || []).filter((c) => c.id !== edit.clipId),
              }
            : t
        );
        break;
      case "updateTrack":
        newProject.tracks = newProject.tracks.map((t) =>
          t.id === edit.trackId ? { ...t, ...edit.changes } : t
        );
        // If mute state changed, update audio engine immediately
        if (edit.changes && "muted" in edit.changes) {
          AudioEngine.getInstance().setTrackMuted(
            edit.trackId,
            edit.changes.muted as boolean
          );
        }
        break;
      case "updateClip":
        newProject.tracks = newProject.tracks.map((t) =>
          t.id === edit.trackId
            ? {
                ...t,
                clips: (t.clips || []).map((c) =>
                  c.id === edit.clipId ? { ...c, ...edit.changes } : c
                ),
              }
            : t
        );
        break;
      case "setMetronome":
        newProject.metronomeEnabled = edit.enabled;
        // Update audio engine metronome state
        AudioEngine.getInstance().setMetronomeEnabled(edit.enabled);
        break;
    }

    set({ project: newProject });
    Scheduler.getInstance().updateProject(newProject);
  },

  applyEdits: (edits: Edit[], humanNotes: string) => {
    const scheduler = Scheduler.getInstance();

    // Queue the edits to be applied at the next bar boundary
    scheduler.applyEditsAtNextBar(() => {
      edits.forEach((edit) => get().applyEdit(edit));

      // Add assistant message with human notes
      get().addMessage({
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: humanNotes,
        timestamp: Date.now(),
        humanNotes,
      });
    });
  },

  addMessage: (message: Message) => {
    set((state) => ({ messages: [...state.messages, message] }));
  },

  setOllamaStatus: (status: OllamaStatus) => {
    set({ ollamaStatus: status });
  },

  setPlayheadBeat: (beat: number) => {
    set({ playheadBeat: beat });
  },

  setIsPlaying: (playing: boolean) => {
    set({ isPlaying: playing });
  },

  setMetronomeEnabled: (enabled: boolean) => {
    const currentProject = get().project;
    const newProject = { ...currentProject, metronomeEnabled: enabled };
    set({ project: newProject });
    AudioEngine.getInstance().setMetronomeEnabled(enabled);
  },

  togglePlay: () => {
    set((state) => {
      const newIsPlaying = !state.isPlaying;
      const scheduler = Scheduler.getInstance();
      if (newIsPlaying) {
        scheduler.start();
      } else {
        scheduler.stop();
      }
      return { isPlaying: newIsPlaying };
    });
  },

  updateProject: (project: Project) => {
    set({ project });
    Scheduler.getInstance().updateProject(project);
  },

  restartOllamaServer: async () => {
    set({ restartingOllama: true });
    try {
      const { restartOllama } = await import("./ollama");
      const status = await restartOllama();
      set({
        ollamaStatus: status as OllamaStatus,
        restartingOllama: false,
      });
    } catch (error) {
      console.error("Error restarting Ollama:", error);
      set({ restartingOllama: false });
    }
  },
}));

// Initialize scheduler callback
const scheduler = Scheduler.getInstance();
scheduler.onPlayheadUpdate((beat) => {
  useProjectStore.getState().setPlayheadBeat(beat);
});
