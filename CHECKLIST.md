# 🎵 LexiTune - Getting Started Checklist

## Pre-Installation Checklist

- [ ] Node.js installed (check with `node --version`)
  - If not: Download from https://nodejs.org/
  
- [ ] Ollama installed (check with `ollama --version`)
  - If not: Download from https://ollama.ai/
  
- [ ] A language model pulled
  - Run: `ollama pull llama2`
  - Or: `ollama pull mistral`
  - Verify: `ollama list`

---

## Installation Steps

### Step 1: Install Dependencies
```powershell
cd c:\Users\admin\repos\lexi-tune
npm install
```
- [ ] Command completed successfully
- [ ] `node_modules/` folder created
- [ ] No errors in output

### Step 2: Verify Installation
```powershell
npm run build
```
- [ ] Build completed successfully
- [ ] `dist/` folder created
- [ ] No errors in output

---

## Running LexiTune

### Terminal 1: Start Ollama
```powershell
ollama serve
```
- [ ] Ollama started
- [ ] Shows "Listening on localhost:11434"
- [ ] Keep this running (don't close)

### Terminal 2: Start LexiTune
```powershell
cd c:\Users\admin\repos\lexi-tune
npm run dev
```
- [ ] Dev server started
- [ ] Shows "Local: http://localhost:3000"
- [ ] Shows "VITE v5.0.x ready"
- [ ] Keep this running (don't close)

### Step 3: Open Browser
- [ ] Open http://localhost:3000
- [ ] Application loaded
- [ ] UI visible (dark theme)
- [ ] No errors in browser console (F12)

---

## First-Time Test (Without Prompts)

### Load Demo Project
- [ ] Click **"📦 Load Demo"** button in top bar
- [ ] Wait 1 second for tracks to load
- [ ] See "Drums" and "Bass" tracks appear

### Play Audio
- [ ] Click **"▶ Play"** button
- [ ] Audio starts playing
- [ ] Red playhead animates across timeline
- [ ] Sound comes from speakers

### Test Track Controls
- [ ] Click **M** on Drums track → sound changes (drums muted)
- [ ] Click **M** again → drums return
- [ ] Click **S** on Bass track → only bass plays
- [ ] Click **S** again → drums + bass

### Test Transport
- [ ] Click **"⏸ Stop"** → stops playback
- [ ] Click **"▶ Play"** → resumes
- [ ] Click **"🎵 Metro"** → hear metronome click
- [ ] Click **"🎵 Metro"** again → metronome off

### Check Ollama Status
- [ ] Look at top right - should show "Ollama: connected"
- [ ] Dot should be green
- [ ] Model name should show (e.g., "Ollama: llama2")

---

## Second Test (With Ollama Prompts)

### Send First Prompt
- [ ] Type in bottom input box: `"Create a kick drum on every beat"`
- [ ] Press **Enter** (or click Send)
- [ ] Wait 2-5 seconds for LLM to respond
- [ ] See message appear in history (left-aligned, gray)
- [ ] See green text saying what changed (humanNotes)

### Verify Changes
- [ ] At next bar boundary, audio changes
- [ ] New drum pattern plays
- [ ] New track shows up in DAW
- [ ] Playback doesn't glitch

### Send Another Prompt
- [ ] Type: `"Set BPM to 140"`
- [ ] Press Enter
- [ ] BPM display updates
- [ ] Tempo increases
- [ ] Music continues without interruption

---

## Troubleshooting Checklist

### No Sound
- [ ] System volume is up (not muted)
- [ ] Browser tab isn't muted
- [ ] Click in browser window first (required)
- [ ] Check speaker settings in Windows
- [ ] Try different audio output device

### Ollama Shows "disconnected"
- [ ] `ollama serve` is running (check Terminal 1)
- [ ] Run `ollama list` to check models
- [ ] If no models: `ollama pull llama2`
- [ ] Check http://localhost:11434/api/tags in browser
- [ ] Restart Ollama

### Prompts Not Working
- [ ] Ollama indicator shows "connected" (green)
- [ ] Transport is playing (▶ button is active)
- [ ] Check browser console (F12) for errors
- [ ] Try simpler prompt (e.g., "Set BPM to 120")
- [ ] Check Ollama terminal for errors

### Build Failed
- [ ] Clear node_modules: `Remove-Item node_modules -Recurse`
- [ ] Clear cache: `npm cache clean --force`
- [ ] Reinstall: `npm install`
- [ ] Try again: `npm run build`

### React Errors
- [ ] Check browser console (F12)
- [ ] Note the error message
- [ ] Refresh page (F5)
- [ ] Clear browser cache (Ctrl+Shift+Delete)
- [ ] Try incognito mode

---

## Performance Checklist

### Should Be Fast
- [ ] Page loads in <2 seconds
- [ ] Buttons respond instantly
- [ ] Playhead animation is smooth
- [ ] No stuttering in audio

### Should Use Reasonable Resources
- [ ] Task Manager shows <200 MB for node
- [ ] Browser uses <300 MB
- [ ] CPU usage < 10% when idle

### Known Slow Things
- [ ] First Ollama response takes 2-5 seconds (normal)
- [ ] Large models (llama2) slower than small ones (mistral)
- [ ] First load slower than subsequent loads (caching)

---

## Feature Verification Checklist

### UI Components
- [ ] Transport bar visible with all buttons
- [ ] Track list shows tracks properly
- [ ] Timeline grid shows beats and bars
- [ ] Playhead is red and animated
- [ ] Clips show correct colors (drums=orange, notes=blue)
- [ ] Prompt panel shows message history
- [ ] Input area has textarea and send button

### Controls
- [ ] Play/Stop button toggles
- [ ] Metronome button toggles
- [ ] Load Demo button loads project
- [ ] Mute buttons work
- [ ] Solo buttons work
- [ ] BPM/Loop display updates

### Audio
- [ ] Background music plays continuously
- [ ] Metronome clicks when enabled
- [ ] Muting changes audio
- [ ] Solo isolates tracks
- [ ] No audio glitches

### LLM
- [ ] Ollama health check working
- [ ] Model name displays
- [ ] Prompts generate responses
- [ ] humanNotes appear
- [ ] Tracks are created
- [ ] Edits apply at bar boundary

---

## Project Files Verification

- [ ] `src/` folder exists with:
  - [ ] `components/` folder (4 files)
  - [ ] `audioEngine.ts`
  - [ ] `scheduler.ts`
  - [ ] `store.ts`
  - [ ] `ollama.ts`
  - [ ] `types.ts`
  - [ ] `demoProject.ts`
  - [ ] `App.tsx`
  - [ ] `App.css`
  - [ ] `main.tsx`

- [ ] Config files exist:
  - [ ] `package.json`
  - [ ] `tsconfig.json`
  - [ ] `vite.config.ts`
  - [ ] `index.html`

- [ ] Documentation exists:
  - [ ] `README.md`
  - [ ] `QUICKSTART.md`
  - [ ] `SETUP.md`
  - [ ] `IMPLEMENTATION.md`
  - [ ] `ARCHITECTURE.md`
  - [ ] `DEVELOPMENT.md`
  - [ ] `BUILD_SUMMARY.md`
  - [ ] `INDEX.md`

---

## Sign-Off Checklist

### Development
- [ ] Code compiles without errors
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] All dependencies installed
- [ ] Build succeeds

### Testing
- [ ] Demo project loads
- [ ] Audio plays
- [ ] Controls work
- [ ] Ollama connects
- [ ] Prompts work

### Documentation
- [ ] README.md complete
- [ ] Setup instructions clear
- [ ] Architecture documented
- [ ] Code is commented
- [ ] Examples provided

### Deployment Ready
- [ ] No console errors
- [ ] No performance issues
- [ ] No memory leaks
- [ ] Builds successfully
- [ ] Ready for production

---

## Quick Reference

### Commands
```powershell
# Install
npm install

# Development
npm run dev

# Build
npm run build

# Preview
npm run preview

# Lint
npm run lint
```

### URLs
- **App**: http://localhost:3000
- **Ollama**: http://localhost:11434
- **Ollama Models API**: http://localhost:11434/api/tags

### Default Settings
- **BPM**: 120
- **Loop Length**: 4 bars
- **Metronome**: On

---

## Success Criteria

✅ **All checks complete** = LexiTune is ready to use!

✅ **Demo loads and plays** = Audio engine working

✅ **Ollama shows connected** = LLM integration working

✅ **Prompt creates track** = Full pipeline working

---

## Next Steps

1. **Explore features**
   - Try different prompts
   - Experiment with parameters
   - Test all controls

2. **Create music**
   - Build a drum pattern
   - Add bass line
   - Add melody

3. **Extend the app**
   - Read DEVELOPMENT.md
   - Add custom features
   - Experiment with audio

---

## Support

| Issue | Solution |
|-------|----------|
| Won't start | Node.js installed? npm install done? |
| No Ollama | Start `ollama serve` in terminal |
| No sound | Click browser, check volume |
| Errors | Check browser console F12 |
| Stuck | Refresh page or restart terminal |

---

## Completed! 🎉

When all checkboxes above are checked, LexiTune is fully operational.

**Let's make some music!** 🎵

---

**Created**: December 28, 2025
**Status**: ✅ Ready
**Next**: Start `npm run dev`!
