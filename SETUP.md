# LexiTune Setup Guide

## Quick Start Instructions

### 1. Install Prerequisites

#### Install Node.js
1. Download Node.js from: https://nodejs.org/ (LTS version recommended)
2. Run the installer
3. Verify installation:
   ```powershell
   node --version
   npm --version
   ```

#### Install Ollama
1. Download Ollama from: https://ollama.ai/
2. Run the installer
3. Open a new terminal and pull a model:
   ```powershell
   ollama pull llama2
   ```
   Or for a smaller/faster model:
   ```powershell
   ollama pull mistral
   ```

### 2. Install LexiTune Dependencies

```powershell
cd c:\Users\admin\repos\lexi-tune
npm install
```

### 3. Start Ollama Server

Open a **separate terminal window** and run:
```powershell
ollama serve
```

Keep this running in the background.

### 4. Start LexiTune

In your main terminal:
```powershell
npm run dev
```

### 5. Open in Browser

Navigate to: http://localhost:3000

You should see:
- **Top section (66%)**: DAW area with transport controls
- **Bottom section (34%)**: Prompt/chat interface
- **Ollama indicator**: Should show "connected" with your model name

## Using LexiTune

### Starting Music Creation

1. **Click "▶ Play"** in the transport bar to start the loop
2. **Type a prompt** in the bottom input box, for example:
   - "Create a simple 4/4 kick drum pattern"
   - "Add a bassline in C minor"
   - "Set BPM to 128"
   - "Add hi-hats on every eighth note"

3. **Press Enter or click Send**
4. **Wait for processing**: The LLM will generate an EditPlan
5. **Changes apply** at the next bar boundary (seamless)
6. **See the results**:
   - Tracks appear in the DAW area
   - Clips show as colored blocks
   - Playhead animates across the timeline
   - Audio plays through your speakers

### Transport Controls

- **▶ Play / ⏸ Stop**: Start/stop the loop
- **🎵 Metro**: Toggle metronome (click sound on beats)
- **BPM**: Shows current tempo
- **Loop**: Shows loop length in bars
- **Ollama**: Connection status indicator

### Track Controls

Each track has:
- **M (Mute)**: Silence this track
- **S (Solo)**: Play only this track
- **Vol**: Volume level (0-100%)

### Example Prompts

Start simple and build up:

```
1. "Create a kick drum on beats 1 and 3"
2. "Add a snare on beats 2 and 4"  
3. "Add a hi-hat pattern on every 8th note"
4. "Create a bass track with a simple C-E-G progression"
5. "Make it 140 BPM"
6. "Extend the loop to 8 bars"
```

## Troubleshooting

### Ollama shows "disconnected"

1. Make sure Ollama is running: `ollama serve`
2. Check if a model is pulled: `ollama list`
3. If no models, pull one: `ollama pull llama2`

### No sound when playing

1. Check your system audio isn't muted
2. Try clicking in the browser window first (browsers require user interaction before audio)
3. Check the console for errors (F12 → Console tab)

### LLM returns invalid JSON

The app includes automatic JSON repair:
1. If first generation fails, it attempts to fix the JSON
2. Check the console for error details
3. Try simpler prompts if complex ones fail

### Edits don't appear

1. Make sure transport is playing (edits apply at bar boundaries)
2. Check the message history for error messages
3. Look at the browser console for detailed errors

## Development

### Project Structure

```
src/
├── components/        # React UI components
│   ├── DawView.tsx   # Top 66% - DAW interface
│   ├── PromptPanel.tsx  # Bottom 34% - Chat interface
│   ├── TransportBar.tsx # Play/Stop, BPM controls
│   └── TrackList.tsx # Track visualization
├── audioEngine.ts    # Tone.js audio synthesis
├── scheduler.ts      # Transport and timing
├── store.ts         # Zustand state management
├── ollama.ts        # LLM integration
└── types.ts         # TypeScript definitions
```

### Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Audio**: Tone.js (Web Audio API)
- **State**: Zustand
- **LLM**: Ollama (local)
- **Styling**: Pure CSS (no framework)

### Available Scripts

- `npm run dev` - Start development server (http://localhost:3000)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## How It Works

### Architecture Flow

```
┌─────────────┐
│ User Prompt │
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌──────────────┐
│   Ollama    │◄────►│ System Prompt│
│  (Local LLM)│      │ + Context    │
└──────┬──────┘      └──────────────┘
       │
       ▼
┌──────────────┐
│  EditPlan    │ (JSON)
│  Validation  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Quantized   │ (Wait for bar boundary)
│   Apply      │
└──────┬───────┘
       │
       ▼
┌──────────────┐      ┌──────────────┐
│ Project State│─────►│ Visual Update│
│   Update     │      │  + Audio     │
└──────────────┘      └──────────────┘
```

### Key Features

1. **Quantized Editing**: Edits apply at bar boundaries to prevent audio glitches
2. **JSON Schema Validation**: Ensures LLM output is correct, with auto-repair
3. **Continuous Loop**: Music plays continuously while you chat
4. **Real-time Visualization**: Playhead animates in sync with audio
5. **Offline-First**: Everything runs locally, no cloud dependencies

## Next Steps

Once you have it running, try:

1. Building a complete drum pattern
2. Adding melodic elements (bass, lead)
3. Adjusting tempo and loop length
4. Using mute/solo to isolate tracks
5. Creating complex multi-track arrangements

## Support

For issues or questions:
- Check the browser console (F12)
- Review Ollama logs
- Ensure all prerequisites are installed correctly

Happy music making! 🎵
