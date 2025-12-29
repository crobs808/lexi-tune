import type { EditPlan, Project } from "./types";
import { useProjectStore } from "./store";

// Direct connection to Ollama
const OLLAMA_API_URL = "http://localhost:11434";

interface OllamaGenerateRequest {
  model: string;
  prompt: string;
  stream: boolean;
  format?: string;
  options?: {
    temperature?: number;
  };
}

interface OllamaGenerateResponse {
  model: string;
  response: string;
  done: boolean;
}

// Note: EditPlan validation is done via TypeScript types and parsing logic

export async function checkOllamaHealth(): Promise<{
  connected: boolean;
  model?: string;
}> {
  try {
    console.log("→ Health check: fetching from", `${OLLAMA_API_URL}/api/tags`);

    // Use AbortController to enforce a 5 second timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(`${OLLAMA_API_URL}/api/tags`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log("→ Health check response status:", response.status);

      if (!response.ok) {
        console.warn("→ Health check failed:", response.status);
        return { connected: false };
      }

      const data = await response.json();
      console.log("→ Ollama connected with models:", data.models?.length || 0);

      const models = data.models || [];
      const preferredModel = models.find(
        (m: any) =>
          m.name.includes("mistral") ||
          m.name.includes("dolphin-mixtral") ||
          m.name.includes("dolphin") ||
          m.name.includes("llama")
      );

      return {
        connected: true,
        model: preferredModel?.name || models[0]?.name || "unknown",
      };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.warn("⏱ Health check timeout (Ollama not responding)");
    } else {
      console.error("✗ Health check error:", error);
    }
    return { connected: false };
  }
}

export async function restartOllama(): Promise<{
  connected: boolean;
  model?: string;
}> {
  const store = useProjectStore.getState();
  const addMessage = store.addMessage;

  const addConsoleMessage = (
    text: string,
    role: "user" | "assistant" = "assistant"
  ) => {
    addMessage({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      role,
      content: text,
      timestamp: Date.now(),
    });
  };

  try {
    addConsoleMessage("🔄 Attempting to restart Ollama server...");
    console.log("🔄 Restarting Ollama...");

    // Try to check if it's already running
    addConsoleMessage("📍 Step 1: Checking current Ollama status...");
    const currentStatus = await checkOllamaHealth();

    if (currentStatus.connected) {
      addConsoleMessage("✓ Ollama is already running!");
      console.log("✓ Ollama is already running");
      return currentStatus;
    }

    // Try to start via PowerShell script if on Windows
    if (navigator.platform.includes("Win")) {
      addConsoleMessage(
        "📍 Step 2: To start Ollama on Windows, open PowerShell and run:"
      );
      addConsoleMessage(
        `powershell -ExecutionPolicy Bypass -File ./start-ollama.ps1`,
        "user"
      );
      addConsoleMessage("Or download and run Ollama from: https://ollama.ai");
    } else {
      addConsoleMessage(
        "📍 Step 2: To start Ollama, run this command in your terminal:"
      );
      addConsoleMessage(`ollama serve`, "user");
      addConsoleMessage("Or download and run Ollama from: https://ollama.ai");
    }

    // Wait for the service to start
    addConsoleMessage(
      "📍 Step 3: Waiting for Ollama to respond on http://localhost:11434..."
    );
    let attempts = 0;
    const maxAttempts = 20; // 20 seconds with 1 second intervals
    let status: { connected: boolean; model?: string } = { connected: false };

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      status = await checkOllamaHealth();
      attempts++;

      if (status.connected) {
        addConsoleMessage(`✓ Ollama connected successfully after ${attempts}s`);
        addConsoleMessage(`✓ Model available: ${status.model || "default"}`);
        console.log("✓ Ollama started:", status);
        return status;
      }

      if (attempts % 5 === 0) {
        addConsoleMessage(`⏳ Still waiting... (${attempts}s elapsed)`);
      }
    }

    // If we got here, startup timed out
    addConsoleMessage(
      `⚠️  Ollama did not respond after ${maxAttempts}s. Make sure Ollama is running on http://localhost:11434`
    );
    console.warn("⚠️  Ollama startup timeout");
    return { connected: false };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    addConsoleMessage(`✗ Error during restart: ${errorMsg}`);
    console.error("✗ Restart error:", error);
    return { connected: false };
  }
}

export async function generateEditPlan(
  prompt: string,
  currentProject: Project,
  onStatus?: (message: string, progress?: number) => void
): Promise<EditPlan> {
  console.log("→ generateEditPlan() called");
  onStatus?.("🔄 Checking Ollama connection...", 0);

  const status = await checkOllamaHealth();
  console.log("→ Ollama health check:", status);
  onStatus?.("✓ Connected! Sending request to Ollama...", 10);

  if (!status.connected || !status.model) {
    throw new Error(
      "Ollama is not connected. Please start Ollama and ensure a model is available."
    );
  }

  const systemPrompt = buildSystemPrompt(currentProject);
  const fullPrompt = `${systemPrompt}\n\nUser request: ${prompt}\n\nGenerate an EditPlan JSON:`;

  console.log("→ Sending request to Ollama...", {
    model: status.model,
    url: OLLAMA_API_URL,
  });
  onStatus?.("⏳ Ollama generating response...", 25);

  const controller = new AbortController();
  // Use 300 second timeout - Ollama model loading + generation can take 2-3+ minutes
  const timeout = setTimeout(() => {
    console.warn("⏱ Fetch timeout - aborting request");
    controller.abort();
  }, 300000);

  // Track progress during generation with gradual increment
  let currentProgress = 25;
  const progressInterval = setInterval(() => {
    if (currentProgress < 70) {
      currentProgress += Math.random() * 8 + 2; // Random increment between 2-10%
      currentProgress = Math.min(currentProgress, 70);
      onStatus?.(
        "⏳ Ollama generating response...",
        Math.round(currentProgress)
      );
    }
  }, 1500); // Update every 1.5 seconds

  try {
    console.log("→ Fetching from:", `${OLLAMA_API_URL}/api/generate`);
    console.log("→ Request body:", {
      model: status.model,
      prompt_length: fullPrompt.length,
    });
    console.log("⏱️ FETCH START TIME:", new Date().toLocaleTimeString());

    const response = (await Promise.race([
      fetch(`${OLLAMA_API_URL}/api/generate`, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: status.model,
          prompt: fullPrompt,
          stream: false,
          format: "json",
          options: {
            temperature: 0.7,
          },
        } as OllamaGenerateRequest),
        signal: controller.signal,
      }).then((r) => {
        clearInterval(progressInterval);
        console.log(
          "📬 FETCH RECEIVED RESPONSE at",
          new Date().toLocaleTimeString(),
          "Status:",
          r.status
        );
        if (!r.ok) {
          throw new Error(
            `Ollama API error: ${r.status} ${r.statusText}. The model may be still loading or unavailable.`
          );
        }
        onStatus?.("📝 Parsing response...", 75);
        return r;
      }),
    ])) as Response;

    const data = (await response.json()) as OllamaGenerateResponse;
    onStatus?.("📝 Processing JSON...", 90);

    if (!data.response) {
      throw new Error(
        "Ollama returned an invalid response (missing response field)"
      );
    }

    console.log(
      "⏱️ FETCH COMPLETE TIME:",
      new Date().toLocaleTimeString(),
      "Response length:",
      data.response.length
    );

    let editPlan: EditPlan;

    try {
      editPlan = JSON.parse(data.response);
      console.log("→ EditPlan JSON parsed successfully");
    } catch (error) {
      console.error("✗ Failed to parse JSON, attempting repair...");
      editPlan = await repairJSON(data.response, status.model);
      console.log("→ EditPlan repaired");
    }

    // Validate the structure
    if (!validateEditPlan(editPlan)) {
      throw new Error("Invalid EditPlan structure received from LLM");
    }
    console.log("→ EditPlan validated");

    return editPlan;
  } catch (error) {
    clearTimeout(timeout);
    clearInterval(progressInterval);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(
        "Request to Ollama timed out after 300 seconds (5 minutes). Ollama may be busy or the model is still loading."
      );
    }
    throw error;
  }
}

function buildSystemPrompt(project: Project): string {
  return `You are a music composition assistant. Generate music edits in JSON format.

Current project state:
- BPM: ${project.bpm}
- Loop length: ${project.loopLengthBars} bars
- Tracks: ${project.tracks.length}
${project.tracks
  .map((t) => `  - ${t.name} (${t.type}, program: ${t.midiProgram ?? 0})`)
  .join("\n")}

Available edit types:
1. setBPM: { "type": "setBPM", "bpm": number }
2. setLoopLength: { "type": "setLoopLength", "bars": number }
3. addTrack: { "type": "addTrack", "track": {...} }
4. removeTrack: { "type": "removeTrack", "trackId": string }
5. addClip: { "type": "addClip", "trackId": string, "clip": {...} }
6. removeClip: { "type": "removeClip", "trackId": string, "clipId": string }
7. updateTrack: { "type": "updateTrack", "trackId": string, "changes": {...} }
8. setMetronome: { "type": "setMetronome", "enabled": boolean }

Track structure (uses GM MIDI instruments):
{
  "id": "track-unique-id",
  "name": "Track Name",
  "type": "instrument" | "drums",
  "clips": [],
  "muted": false,
  "solo": false,
  "volume": 0.7,
  "midiProgram": 0,
  "instrument": "piano" | "guitar" | "violin" | "flute" | "synth" | etc.
}

MIDI Program numbers (General MIDI):
- 0-7: Pianos (0=Acoustic Piano, 2=Electric Piano)
- 24-31: Guitars (24=Nylon Guitar, 27=Clean Electric)
- 32-39: Bass (32=Acoustic Bass, 33=Electric Bass)
- 40-48: Strings (40=Violin, 42=Cello)
- 52-55: Choir (52=Choir Aahs)
- 56-63: Brass (56=Trumpet, 57=Trombone, 60=Horn)
- 64-71: Reeds (64=Soprano Sax, 73=Flute)
- 80-87: Synths (80=Synth Lead, 81=Sawtooth)
- 128+: Drums (channel 10)

Clip structure (notes):
{
  "id": "clip-unique-id",
  "type": "notes",
  "start": 0,
  "duration": 16,
  "notes": [
    { "pitch": 60, "velocity": 100, "start": 0, "duration": 1 }
  ]
}

Clip structure (drums):
{
  "id": "clip-unique-id",
  "type": "drums",
  "start": 0,
  "duration": 16,
  "drumHits": [
    { "instrument": "kick", "velocity": 100, "time": 0 }
  ]
}

Drum instruments: kick (36), snare (38), hihat (42), tom (45), cymbal (49), ride (51)
MIDI notes: 60 = C4, 62 = D4, 64 = E4, 65 = F4, 67 = G4, 69 = A4, 71 = B4, 72 = C5, etc.
Beats: 4 beats per bar, loop is ${project.loopLengthBars * 4} beats total.

Output format (JSON only):
{
  "humanNotes": "Brief summary of changes for user",
  "edits": [
    { edit objects here }
  ]
}`;
}

async function repairJSON(
  brokenJSON: string,
  model: string
): Promise<EditPlan> {
  const repairPrompt = `The following JSON is malformed. Fix it and return only valid JSON:

${brokenJSON}

Return a valid EditPlan JSON with this structure:
{
  "humanNotes": "string",
  "edits": [...]
}`;

  const response = await fetch(`${OLLAMA_API_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      prompt: repairPrompt,
      stream: false,
      format: "json",
      options: { temperature: 0.3 },
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to repair JSON");
  }

  const data: OllamaGenerateResponse = await response.json();
  return JSON.parse(data.response);
}

function validateEditPlan(plan: any): plan is EditPlan {
  if (!plan || typeof plan !== "object") return false;
  if (typeof plan.humanNotes !== "string") return false;
  if (!Array.isArray(plan.edits)) return false;

  // Validate each edit has a type
  return plan.edits.every(
    (edit: any) =>
      edit && typeof edit === "object" && typeof edit.type === "string"
  );
}

export async function processPrompt(
  prompt: string,
  onStatus?: (message: string, progress?: number) => void
): Promise<void> {
  const currentProject = useProjectStore.getState().project;

  try {
    console.log("=== PROCESSING PROMPT ===");
    console.log("Input:", prompt);
    console.log("Using API URL:", OLLAMA_API_URL);

    const editPlan = await generateEditPlan(prompt, currentProject, onStatus);
    console.log("✓ EditPlan received:", editPlan);

    // Apply edits quantized to next bar
    onStatus?.("✓ Applying edits...", 95);
    useProjectStore.getState().applyEdits(editPlan.edits, editPlan.humanNotes);
    console.log("✓ Edits applied to store");
  } catch (error) {
    console.error("✗ Error processing prompt:", error);
    throw error;
  }
}

// Initialize Ollama connection check (only check once on load, not continuously)
export async function initializeOllama(): Promise<void> {
  console.log("🚀 Initializing Ollama...");
  const status = await checkOllamaHealth();
  useProjectStore.getState().setOllamaStatus(status);

  if (status.connected) {
    console.log("✓ Ollama ready with model:", status.model);
  } else {
    console.warn("⚠ Ollama not available - please start it with: ollama serve");
  }
}
