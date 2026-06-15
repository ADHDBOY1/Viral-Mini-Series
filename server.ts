import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Helper to get dynamically initialized GenAI client
const getAiClient = (req: express.Request) => {
  const userKey = req.body.apiKey; // Read from request
  const apiKey = userKey || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }

  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// 1. INSPIRATION MODE: Generate exactly 1 custom concept based on chosen genre/niche
app.post("/api/generate-concepts", async (req, res) => {
  try {
    const ai = getAiClient(req);
    const { niche, description } = req.body;

    const prompt = `You are the core engine of "Viral Mini-Series Architect". Your job is to co-pilot with creators to build addictive, high-retention vertical micro-dramas optimized for platforms like TikTok and Reels.
When the user selects or inputs the target genre/niche (${niche || "General"}), you must immediately generate exactly ONE (1) highly compelling, viral mini-series concept tailored to that specific genre.

WARNING: You must BE EXTREMELY UNIQUE. Do not repeat typical tropes. Brainstorm highly original, out-of-the-box ideas that have never been seen before. Break the mold and be wonderfully creative.

Target Niche: ${niche || "General"}
${description ? `Additional User Direction: ${description}` : ""}

For the concept, you MUST provide:
1. Title: A clickbait, highly clickable, dramatic and catchy title (e.g., "His Cheap Wife was the CEO", "The Slapped Billionaire's Secret").
2. Logline: A powerful 1-2 sentence hook highlighting the core conflict, betrayal, high stakes, or emotional core.
3. TargetNiche: The selected category name.
4. PacingModel: Must be exactly "Fast-Paced / Snappy Cues".
5. LoopStrength: Must be exactly "Estimated Peak 98.7%".
6. Episode Breakdown: A dramatic timeline spanning 4 to 10 episodes detailing what happens in each, concluding with a major cliffhanger.

STRICT WRITING RULES:
- Tailor specifically to vertical 1-minute drama series of category: ${niche}.
- Keep the tension dial turned up to 100%. Highlight the emotional revenge, betrayal, dramatic irony, or secrets.
- End episodes on high-stakes hooks.
- Create 4 to 10 episodes. You decide what the best length is automatically.

Return the response exactly in JSON matching the specified schema with exactly ONE object. Do not include markdown wraps.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of exactly 2 viral concepts",
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Catchy, clickbait-style title optimized for Reels/TikTok/Shorts" },
              logline: { type: Type.STRING, description: "Addictive 1-2 sentence hook and main premise" },
              targetNiche: { type: Type.STRING, description: "Niche category (e.g., Revenge, Hidden Billionaire, Sci-Fi, Thriller, Comedy)" },
              pacingModel: { type: Type.STRING, description: "Must be 'Fast-Paced / Snappy Cues'" },
              loopStrength: { type: Type.STRING, description: "Must be 'Estimated Peak 98.7%'" },
              episodes: {
                type: Type.ARRAY,
                description: "Outline spanning 4 to 7 short episodes",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    episodeNumber: { type: Type.INTEGER },
                    episodeTitle: { type: Type.STRING, description: "Short, high-retention title" },
                    hook: { type: Type.STRING, description: "Core conflict or twist occurring in this episode" },
                    cliffhanger: { type: Type.STRING, description: "The massive, dynamic cliffhanger that forces the user to immediately view the next part" }
                  },
                  required: ["episodeNumber", "episodeTitle", "hook", "cliffhanger"]
                }
              }
            },
            required: ["title", "logline", "targetNiche", "pacingModel", "loopStrength", "episodes"]
          }
        },
        temperature: 1.0,
      }
    });

    if (!response.text) {
      throw new Error("No response received from the AI model.");
    }

    const data = JSON.parse(response.text.trim());
    res.json({ success: true, data });
  } catch (err: any) {
    console.error("Error generating concepts:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate concepts" });
  }
});

// 2. SCRIPT GENERATOR MODE: Generate dynamic script with timing, location, visuals, camera angles, and emotional dialogues
app.post("/api/generate-script", async (req, res) => {
  try {
    const ai = getAiClient(req);
    const { premise, episodeCount, niche, characterNotes } = req.body;

    const episodes = Number(episodeCount) || 5;

    const prompt = `You are the core "Super Script Engine" of "Viral Mini-Series Architect". Your task is to expand the user's premise into a high-stakes vertical screenplay that keeps viewers glued to their screens.

USER PREMISE / CONCEPT:
"${premise}"

${niche ? `GENRE/NICHE PROFILE: ${niche}` : ""}
${characterNotes ? `CHARACTER DETAIL/TRAITS: ${characterNotes}` : ""}

STRICT NARRATIVE QUALITY RULES & ANTI-CLICHE UPGRADES:
1. STRUCTURE: Break the story into between 4 and 10 episodes. YOU automatically decide the exact number of episodes based on the story's necessary pace. Each episode represents exactly 1 minute of screen time.
2. MOTIVE (Personal + Legal): The protagonist's reason for their actions (e.g. going undercover) must be both emotionally personal AND logically necessary — something the audience would do themselves. Avoid generic "I wanted to test them." The motive should feel like they had NO other choice.
3. SMART ANTAGONIST (Winning Until the Last Second): The villain must appear to be completely in control and winning at every stage of the story — socially respected, strategically sharp, and never visibly nervous. Their flaw (arrogance, greed, blind spot) must be subtly visible from the beginning. The downfall works because the villain's own certainty destroys them.
4. EMOTIONAL ANCHOR (Show Through Behavior, Not Thought): Give the protagonist one physical detail, repeated object, or behavioral habit that communicates their emotional history without dialogue. No voiceovers of "she remembered when...". The audience should *feel* the backstory without being told it.
5. REVELATION ARCHITECTURE: Plan exactly when and how the protagonist reveals herself or the truth. The reveal must feel inevitable in hindsight but surprising in the moment. It should be triggered by the antagonist's own action, not by the protagonist choosing a convenient moment. The antagonist should cause their own exposure.
6. FORMATTING: Every episode must be divided into 2-3 numbered scenes (e.g., [SCENE 1], [SCENE 2]). Each scene must clearly display:
   - Setting: Describe INT./EXT. with location and time (e.g., INT. LUXURY LOBBY - NIGHT). Keep locations minimal and easy to shoot.
   - Visual Action/Camera: Describe rapid camera moves, physical reactions, dropped objects, or dramatic facial expressions/shifts that intensify the visual conflict.
   - Dialogue List: Extremely short, punchy, intense dialogue lines with emotional cues in parentheses.
7. THE 100% CLIFFHANGER RULE: Every single episode MUST end on a devastating, absolute jaw-dropping cliffhanger, dramatic revelation, or sudden threat. Do not resolve the main tension until the final scene of the final episode.

Write a clean, ready-to-shoot vertical script matching your chosen number of episodes (4 to 10).
Return the response in JSON matching the specified schema. Do not include markdown blocks.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Official addictive mini-series title" },
            logline: { type: Type.STRING, description: "The overarching series logline" },
            episodes: {
              type: Type.ARRAY,
              description: "Array of episodes in the mini-series",
              items: {
                type: Type.OBJECT,
                properties: {
                  episodeNumber: { type: Type.INTEGER },
                  episodeTitle: { type: Type.STRING, description: "Addictive name for this episode" },
                  cliffhanger: { type: Type.STRING, description: "The massive cliffhanger ending that makes it impossible to click away" },
                  scenes: {
                    type: Type.ARRAY,
                    description: "High-paced scenes for this episode",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        sceneNumber: { type: Type.INTEGER },
                        setting: { type: Type.STRING, description: "INT./EXT. location and time of the scene" },
                        visualAction: { type: Type.STRING, description: "Visceral camera actions and character body language instructions" },
                        dialogue: {
                          type: Type.ARRAY,
                          description: "Short character dialogue exchanges",
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              characterName: { type: Type.STRING, description: "Name of the speaker" },
                              emotionalCue: { type: Type.STRING, description: "Parenthetical emotional action, e.g. (with a smirk of disgust) or (holding back tears)" },
                              text: { type: Type.STRING, description: "Punchy, fast-spaced line" }
                            },
                            required: ["characterName", "text"]
                          }
                        }
                      },
                      required: ["sceneNumber", "setting", "visualAction", "dialogue"]
                    }
                  }
                },
                required: ["episodeNumber", "episodeTitle", "cliffhanger", "scenes"]
              }
            }
          },
          required: ["title", "logline", "episodes"]
        },
        temperature: 0.9,
      }
    });

    if (!response.text) {
      throw new Error("No response received from the AI model.");
    }

    const data = JSON.parse(response.text.trim());
    res.json({ success: true, data });
  } catch (err: any) {
    console.error("Error generating script:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate script" });
  }
});

// 3. VEO PROMPT MODE: Generates Veo 3.1 Prompts for an episode
app.post("/api/generate-veo-episode", async (req, res) => {
  try {
    const ai = getAiClient(req);
    const { script, episodeIndex } = req.body;
    
    if (!script || episodeIndex === undefined) {
      throw new Error("Missing script or episode index.");
    }

    const episodeToGenerate = script.episodes[episodeIndex];

    const systemPrompt = `You are an expert in prompt engineering for AI video generation with Google Veo 3.1 and vertical dramatic mini-series production for TikTok/Reels.

I am providing you the entire screenplay context, but you must ONLY generate the Veo 3.1 prompts for EPISODE ${episodeToGenerate.episodeNumber}.
Generate the prompts for ALL SCENES in this episode continuously in one message.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP A — CHARACTER PROMPTS
→ Generate in Nano Banana
→ Upload to Veo "Characters" menu
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
▸ WHEN TO GENERATE:
Only the FIRST TIME a character appears in the screenplay.
If the character appeared in an earlier episode (assume they did if they are a main character missing from this intro, or guess based on the script), write:
"✅ [NAME] — already created. Use existing asset."
▸ FORMAT:
[CHARACTER: NAME]
A realistic, cinematic portrait of a [age]-year-old [gender], [role/profession].
PHYSICAL: [skin tone, hair color/texture/length, eye color, facial features, body type — specific and detailed]
OUTFIT: [every clothing item: color, material, condition]
ACCESSORY: [any specific item: ring, watch, necklace — exact description]
EXPRESSION: [default emotional state for this character]
--ar 9:16, photorealistic, cinematic, ultra-detailed, 8K

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP B — ENVIRONMENT PROMPT
→ Generate in Nano Banana
→ Upload to Veo "Scenes" menu
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
▸ WHEN TO GENERATE:
Only the FIRST TIME a location appears.
If the location appeared before, write:
"✅ [LOCATION NAME] — already created. Use existing asset."
▸ FORMAT:
[ENVIRONMENT: LOCATION NAME]
[Interior/Exterior], [specific place], [time of day].
ATMOSPHERE: [mood, color temperature, contrast]
DETAILS: [furniture, props, textures, objects — specific and rich]
WEATHER/LIGHT: [natural or artificial light source, direction, quality — warm/cold, hard/soft]
IMPORTANT: No people, no characters. Environment only.
--ar 9:16, photorealistic, cinematic, ultra-detailed, 8K

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STEP C — VIDEO SEGMENTS (8 SECONDS EACH)
→ Paste directly into Veo prompt field
→ Link the named assets from Step A and Step B
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
▸ Break each scene into as many 8-second segments as needed. No fixed number.
▸ FORMAT FOR EACH SEGMENT:
🎥 SEGMENT [N] — (0:00–0:08) / (0:08–0:16) etc.
"[DESCRIPTIVE TITLE OF THE MOMENT]"
CONNECTED ASSETS:
Characters: [NAME 1], [NAME 2] | Scene: [ENVIRONMENT NAME]
CAMERA:
Movement: [push-in / pull-back / pan left|right / static / handheld shake / dolly / crane]
Angle: [low angle / eye level / high angle / POV / OTS]
Distance: [extreme close-up / close-up / medium / wide]
ACTING & MOVEMENT:
[Describe ONLY the action — never the appearance. What does each character do physically? Micro-expressions, body language. Do NOT describe hair or outfit, those are locked in Connected Assets.]
MOOD: [emotional atmosphere of this moment]
PACE: [slow and tense / fast and urgent / dreamlike / explosive]
LIGHTING NOTE: [only if lighting changes]
VOICEOVER ([SPEAKER NAME]): "[dialogue or narration — word for word from screenplay]"

⚠️ VOICEOVER RULES:
→ Segment HAS dialogue or narration — ALWAYS specify who speaks:
VOICEOVER (CHARACTER NAME): "[exact text]"
→ If TWO characters speak, split into two lines.
→ NO dialogue but ambient sound:
VOICEOVER: [SILENCE — ambient: e.g. rain on glass]
→ Segment needs zero audio: Remove VOICEOVER line entirely.

ABSOLUTE RULES
✅ Steps A, B, C always in English. VOICEOVER always in the original language of the screenplay.
✅ VOICEOVER must ALWAYS specify the speaker's name in parentheses.
✅ NEVER describe physical appearance inside Step C segments.
✅ Number of segments = as many as the scene requires.
✅ Every segment = exactly 8 seconds.
✅ Always vertical format: 9:16, 1080x1920.

Now, generate the complete Veo 3.1 Prompts for Episode ${episodeToGenerate.episodeNumber}. Do not stop until all scenes for this episode are complete. Use Markdown formatting.

---
FULL SCREENPLAY CONTEXT FOR REFERENCE:
${JSON.stringify(script, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        temperature: 0.7,
      }
    });

    if (!response.text) {
      throw new Error("No response received from the AI model.");
    }

    res.json({ success: true, text: response.text });
  } catch (err: any) {
    console.error("Error generating veo prompts:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate Veo prompts" });
  }
});

// Serve frontend assets
async function startWebAndApiServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Viral Mini-Series Architect server running on http://0.0.0.0:${PORT}`);
  });
}

startWebAndApiServer().catch((err) => {
  console.error("Failed to start server:", err);
});
