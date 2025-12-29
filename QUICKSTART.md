# 🎵 LexiTune - Quick Start

## What is LexiTune?

A local/offline text-to-music web app. Describe music in plain English, and LexiTune creates it using AI (Ollama) running on your computer.

## Installation (First Time Only)

### 1. Install Node.js
Download from: https://nodejs.org/
- Choose LTS version
- Run installer
- Restart your terminal

### 2. Install Ollama
Download from: https://ollama.ai/
- Run installer
- Pull a model:
  ```powershell
  ollama pull llama2
  ```

### 3. Install LexiTune Dependencies
```powershell
cd c:\Users\admin\repos\lexi-tune
npm install
```

## Running LexiTune

### Every Time You Use It:

**Terminal 1** - Start Ollama:
```powershell
ollama serve
```

**Terminal 2** - Start LexiTune:
```powershell
cd c:\Users\admin\repos\lexi-tune
npm run dev
```

**Browser**: Open http://localhost:3000

## First Time Usage

### Option A: Try the Demo (No Ollama Required)
1. Click **"📦 Load Demo"** button in the top bar
2. Click **"▶ Play"**
3. You'll hear drums and bass!
4. Try muting/soloing tracks

### Option B: Create Your Own Music
1. Make sure Ollama indicator shows **"connected"** (green dot)
2. Click **"▶ Play"** to start the loop
3. Type a prompt:
   ```
   Create a simple kick drum pattern on every beat
   ```
4. Press **Enter**
5. Changes apply at the next bar!

## Example Prompts

Start simple and build up:

```
1. "Create a kick drum on beats 1 and 3"
2. "Add a snare on beats 2 and 4"
3. "Add hi-hat every eighth note"
4. "Set BPM to 128"
5. "Create a bass line in C minor"
6. "Make it 8 bars long"
```

## UI Overview

```
┌─────────────────────────────────────┐
│ ▶ Play  🎵 Metro  │  BPM: 120       │ ← Transport Controls
├─────────────────────────────────────┤
│  Track 1: Drums        [M][S] Vol   │
│  ████░░████░░████░░████░░ ←Clips    │ ← DAW Area (66%)
│  Track 2: Bass                      │
│  ████████████████████████            │
│         ▐ ← Playhead                │
├─────────────────────────────────────┤
│ User: "Create a kick drum pattern"  │
│ Assistant: ✨ Added drum track      │ ← Prompt Panel (34%)
│                                     │
│ [Type your prompt here...]  [Send]  │
└─────────────────────────────────────┘
```

## Controls

### Transport Bar
- **▶ Play / ⏸ Stop**: Start/stop playback
- **🎵 Metro**: Toggle metronome click
- **📦 Load Demo**: Load example project
- **BPM**: Current tempo
- **Loop**: Loop length in bars
- **Ollama**: Connection status

### Track Controls
- **M**: Mute track
- **S**: Solo track (only this track plays)
- **Vol**: Volume level

### Keyboard Shortcuts
- **Enter**: Send prompt
- **Shift + Enter**: New line in prompt

## Troubleshooting

### "Ollama: disconnected"
1. Make sure `ollama serve` is running
2. Check you pulled a model: `ollama list`
3. If empty: `ollama pull llama2`

### No sound
1. Click in browser window first (required by browsers)
2. Check system volume
3. Open browser console (F12) for errors

### Prompts not working
1. Verify Ollama shows "connected"
2. Try simpler prompts
3. Check browser console for errors

## Tips

- **Keep it playing**: The loop runs continuously, make changes while it plays!
- **Build gradually**: Start with drums, add bass, then melody
- **Experiment**: Try different BPMs, loop lengths, instruments
- **Use mute/solo**: Isolate tracks to hear specific parts

## Need Help?

1. Check [SETUP.md](SETUP.md) for detailed setup
2. Check [IMPLEMENTATION.md](IMPLEMENTATION.md) for technical details
3. Open browser console (F12) for error messages

---

**Ready?** Let's make some music! 🎵

```powershell
# Terminal 1
ollama serve

# Terminal 2  
npm run dev
```

Then open: http://localhost:3000
