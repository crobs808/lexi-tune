# LexiTune Development Guide

## Architecture Overview

### Data Flow

```
┌──────────────┐
│ User Prompt  │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ ollama.ts            │
│ - generateEditPlan() │
│ - JSON validation    │
│ - Auto repair        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ store.ts             │
│ - applyEdits()       │
│ - State update       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ scheduler.ts         │
│ - Quantize to bar    │
│ - Schedule audio     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ audioEngine.ts       │
│ - Tone.js synths     │
│ - Audio playback     │
└──────────────────────┘
       │
       ▼
    Audio Out 🔊
```

### Component Hierarchy

```
App
├── DawView
│   ├── TransportBar
│   │   ├── Play/Stop Button
│   │   ├── Metronome Toggle
│   │   ├── Load Demo
│   │   └── Ollama Status
│   └── TrackList
│       └── TrackRow (for each track)
│           ├── Track Controls (M/S/Vol)
│           └── Timeline
│               ├── TimelineGrid
│               ├── ClipView (for each clip)
│               └── Playhead
└── PromptPanel
    ├── Messages Container
    │   └── Message (for each message)
    └── Input Area
        ├── Textarea
        └── Send Button
```

## Key Files Explained

### Core Engine

#### `audioEngine.ts`
- **Purpose**: Wraps Tone.js for audio synthesis
- **Key Methods**:
  - `initialize()`: Start Tone.js transport
  - `getOrCreateSynth(trackId)`: Get/create polyphonic synth
  - `scheduleNotes()`: Schedule MIDI notes
  - `scheduleDrums()`: Schedule drum hits
  - `playMetronomeClick()`: Metronome sound
  - `cleanup()`: Dispose audio resources

#### `scheduler.ts`
- **Purpose**: Transport control and timing
- **Key Methods**:
  - `start()`: Start playback
  - `stop()`: Stop playback
  - `updateProject()`: Sync BPM and loop length
  - `getCurrentBeat()`: Get current position
  - `applyEditsAtNextBar()`: Quantize edits
  - `onPlayheadUpdate()`: Callback for UI updates

#### `store.ts`
- **Purpose**: Zustand state management
- **State**:
  - `project`: Current project (BPM, tracks, etc.)
  - `messages`: Chat history
  - `ollamaStatus`: LLM connection state
  - `playheadBeat`: Current playback position
- **Actions**:
  - `applyEdit()`: Apply single edit
  - `applyEdits()`: Apply multiple edits (quantized)
  - `addMessage()`: Add chat message
  - `togglePlay()`: Play/stop transport

#### `ollama.ts`
- **Purpose**: LLM integration
- **Key Functions**:
  - `checkOllamaHealth()`: Test connection
  - `generateEditPlan()`: Send prompt to LLM
  - `repairJSON()`: Fix malformed JSON
  - `validateEditPlan()`: Schema validation
  - `processPrompt()`: Full prompt pipeline
  - `initializeOllama()`: Start polling

### UI Components

#### `App.tsx`
- Root component
- Sets up 66/34 split layout
- CSS Grid for fixed heights

#### `DawView.tsx`
- Top 66% container
- Houses TransportBar and TrackList

#### `TransportBar.tsx`
- Play/Stop button (toggles scheduler)
- Metronome toggle
- Load Demo button
- BPM/Loop display
- Ollama status indicator

#### `TrackList.tsx`
- Maps over `project.tracks`
- Renders `TrackRow` for each
- Shows empty state when no tracks

#### `PromptPanel.tsx`
- Bottom 34% container
- Scrollable message history
- Input textarea with Send button
- Calls `processPrompt()` on submit

### Type Definitions

#### `types.ts`
Core types:
- `Note`: MIDI note with pitch, velocity, start, duration
- `DrumHit`: Drum hit with instrument, velocity, time
- `Clip`: Container for notes or drums
- `Track`: Audio track with clips and settings
- `Project`: Full project state
- `Edit`: Union type for all edit operations
- `EditPlan`: LLM output format
- `Message`: Chat message
- `OllamaStatus`: Connection state

## Adding New Features

### Adding a New Edit Type

1. **Add to `types.ts`**:
```typescript
export type Edit =
  | { type: 'myNewEdit'; data: string }
  | ... // existing types
```

2. **Handle in `store.ts`**:
```typescript
switch (edit.type) {
  case 'myNewEdit':
    // Apply the edit
    break;
  // ... existing cases
}
```

3. **Update Ollama prompt** in `ollama.ts`:
```typescript
const systemPrompt = `
Available edit types:
...
9. myNewEdit: { "type": "myNewEdit", "data": string }
`;
```

### Adding a New Instrument

1. **Update `audioEngine.ts`**:
```typescript
getOrCreateCustomSynth(trackId: string): Tone.Synth {
  // Create specialized synth
  const synth = new Tone.MonoSynth({
    // Custom settings
  }).toDestination();
  return synth;
}
```

2. **Update `Track` type** in `types.ts`:
```typescript
export interface Track {
  instrument?: 'synth' | 'bass' | 'lead' | 'myNewInstrument';
  // ...
}
```

### Adding UI Controls

Example: Volume slider

1. **Add to `TrackList.tsx`**:
```typescript
const handleVolumeChange = (value: number) => {
  applyEdit({
    type: 'updateTrack',
    trackId: track.id,
    changes: { volume: value / 100 },
  });
};

return (
  <input
    type="range"
    min="0"
    max="100"
    value={track.volume * 100}
    onChange={(e) => handleVolumeChange(Number(e.target.value))}
  />
);
```

2. **Style in `App.css`**:
```css
input[type="range"] {
  /* Custom slider styles */
}
```

## Testing

### Manual Testing Checklist

- [ ] Play/Stop button works
- [ ] Metronome toggle works
- [ ] Load Demo creates tracks
- [ ] Playhead animates smoothly
- [ ] Mute/Solo buttons work
- [ ] Ollama connects (green dot)
- [ ] Prompts create tracks
- [ ] Edits apply at bar boundaries
- [ ] Message history displays correctly
- [ ] humanNotes appear in green
- [ ] Clips render correctly (drums orange, notes blue)
- [ ] Volume affects audio

### Testing Without Ollama

Use the demo project:
```typescript
import { createDemoProject } from './demoProject';
const demo = createDemoProject();
useProjectStore.getState().updateProject(demo);
```

### Browser Console Testing

```javascript
// Get current project
useProjectStore.getState().project

// Apply edit manually
useProjectStore.getState().applyEdit({
  type: 'setBPM',
  bpm: 140
})

// Check Ollama status
useProjectStore.getState().ollamaStatus
```

## Performance Optimization

### Current Optimizations
- Zustand: Efficient state updates (no unnecessary re-renders)
- RequestAnimationFrame: Smooth playhead animation
- CSS animations: GPU-accelerated
- Tone.js scheduling: Events scheduled ahead of time

### Potential Optimizations
- React.memo for heavy components
- Virtual scrolling for many tracks
- Web Workers for JSON processing
- Audio buffer caching

## Common Issues

### Issue: Playhead stutters
**Cause**: Too many re-renders
**Fix**: Use React.memo on TrackRow

### Issue: Audio glitches on edit
**Cause**: Edit not quantized
**Fix**: Always use `applyEditsAtNextBar()`

### Issue: Ollama times out
**Cause**: Model too slow or prompt too complex
**Fix**: 
- Use smaller model (mistral vs llama2)
- Simplify system prompt
- Add timeout handling

### Issue: Memory leak
**Cause**: Audio resources not cleaned up
**Fix**: Call `audioEngine.cleanup()` on unmount

## Code Style

### TypeScript
- Always use explicit types (no `any`)
- Prefer interfaces for objects
- Use union types for variants
- Export types from `types.ts`

### React
- Functional components only
- Hooks for state management
- Props destructuring
- PascalCase for components

### CSS
- BEM-like naming (e.g., `track-controls`)
- No inline styles (except dynamic values)
- Use CSS variables for colors
- Mobile-first approach (future)

## Debugging

### Audio Issues
1. Open browser console
2. Check for Tone.js errors
3. Verify `audioEngine.isInitialized()`
4. Check `Tone.Transport.state`

### State Issues
1. Install Redux DevTools
2. Zustand middleware: `devtools()`
3. Log state changes in actions

### Ollama Issues
1. Test health endpoint: `http://localhost:11434/api/tags`
2. Check Ollama logs
3. Verify model is loaded
4. Test with curl:
```bash
curl http://localhost:11434/api/generate -d '{
  "model": "llama2",
  "prompt": "Test"
}'
```

## Next Steps

### Immediate Improvements
1. Add undo/redo system
2. Implement clip editing (drag/resize)
3. Add more instruments (piano, guitar, etc.)
4. MIDI note editor (piano roll)
5. Audio effects (reverb, delay, EQ)

### Advanced Features
1. Audio sample upload
2. VST plugin support
3. MIDI export
4. WAV export
5. Collaborative editing (WebRTC)
6. Cloud sync (optional)

## Contributing

When adding features:
1. Update types in `types.ts`
2. Update system prompt in `ollama.ts`
3. Add edit handler in `store.ts`
4. Update UI components as needed
5. Test manually
6. Update documentation

## Resources

- [Tone.js Docs](https://tonejs.github.io/)
- [Zustand Docs](https://docs.pmnd.rs/zustand/)
- [Ollama API Docs](https://github.com/ollama/ollama/blob/main/docs/api.md)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

## License

MIT - See LICENSE file
