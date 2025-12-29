# LexiTune 🎵

LexiTune is a local/offline text-to-music web application where language becomes sound through LLM-driven generation. Create music by describing what you want in natural language, powered by Ollama running locally.

## Features

- **Text-to-Music**: Describe music in natural language, get instant results
- **100% Local/Offline**: Uses Ollama for LLM processing, no cloud required
- **Real-time DAW**: Loop-based music creation with live editing
- **Smart Editing**: Edits are quantized to bar boundaries for seamless playback
- **Interactive UI**: 
  - Top 66%: DAW view with transport, tracks, and playhead
  - Bottom 34%: Chat-style prompt interface

## UI Layout

```
┌─────────────────────────────────────┐
│   Transport Bar (Play/BPM/Metro)    │
├─────────────────────────────────────┤
│                                     │
│          DAW Area (66%)            │
│   • Track list with clips          │
│   • Timeline grid                  │  
│   • Animated playhead              │
│                                     │
├─────────────────────────────────────┤
│                                     │
│      Prompt Panel (34%)            │
│   • Message history                │
│   • Input box + Send               │
│                                     │
└─────────────────────────────────────┘
```

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Ollama** - [Install Ollama](https://ollama.ai/)
3. **An LLM model** - Pull a model with Ollama:
   ```bash
   ollama pull llama2
   # or
   ollama pull mistral
   ```

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start Ollama** (in a separate terminal):
   ```bash
   ollama serve
   ```

3. **Run LexiTune**:
   ```bash
   npm run dev
   ```

4. **Open in browser**: http://localhost:3000

## Usage

1. **Start the transport**: Click "▶ Play" to start the loop
2. **Describe your music**: Type prompts like:
   - "Create a kick drum on every beat"
   - "Add a simple bass line"
   - "Make it 140 BPM"
   - "Add a snare on beats 2 and 4"
3. **Watch it happen**: Edits apply at the next bar boundary
4. **Iterate**: Keep adding prompts to build your track

## Architecture

### Core Components

- **AudioEngine** (`audioEngine.ts`): Tone.js wrapper for sound generation
- **Scheduler** (`scheduler.ts`): Transport control and event scheduling
- **Store** (`store.ts`): Zustand state management for project data
- **Ollama Integration** (`ollama.ts`): LLM communication with JSON validation

### UI Components

- **AppShell** (`App.tsx`): Fixed 66/34 split layout
- **DawView** (`DawView.tsx`): Top section with transport and tracks
- **PromptPanel** (`PromptPanel.tsx`): Bottom section with chat interface
- **TransportBar** (`TransportBar.tsx`): Play/Stop, BPM, Metronome, Ollama status
- **TrackList** (`TrackList.tsx`): Track visualization with clips and playhead

### Data Flow

```
User Prompt → Ollama (JSON) → EditPlan → Quantized Apply → Project State → Audio + Visual Update
```

## Project Structure

```
lexi-tune/
├── src/
│   ├── components/
│   │   ├── DawView.tsx
│   │   ├── PromptPanel.tsx
│   │   ├── TransportBar.tsx
│   │   └── TrackList.tsx
│   ├── audioEngine.ts
│   ├── scheduler.ts
│   ├── store.ts
│   ├── ollama.ts
│   ├── types.ts
│   ├── App.tsx
│   ├── App.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Technologies

- **React** + **TypeScript**: UI framework
- **Vite**: Build tool
- **Tone.js**: Web Audio synthesis
- **Zustand**: State management
- **Ollama**: Local LLM inference

## Development

- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Future Enhancements

- [ ] Resizable split pane
- [ ] MIDI note editor
- [ ] Audio sample support
- [ ] Export to WAV/MIDI
- [ ] Undo/redo system
- [ ] Multiple loops/scenes
- [ ] VST/plugin support

## License

MIT License - See [LICENSE](LICENSE) file for details
