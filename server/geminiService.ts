import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new HttpError(
      500,
      "GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Netlify Environment Variables (or AI Studio Secrets) and redeploy."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { "User-Agent": "aistudio-build" },
      timeout: 22000,
    },
  });
}

export function cleanAndRepairJSON(str: string): any {
  let cleaned = str.trim();

  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }

  const firstCurly = cleaned.indexOf("{");
  const firstSquare = cleaned.indexOf("[");
  let startIdx = -1;

  if (firstCurly !== -1 && firstSquare !== -1) {
    startIdx = Math.min(firstCurly, firstSquare);
  } else if (firstCurly !== -1) {
    startIdx = firstCurly;
  } else if (firstSquare !== -1) {
    startIdx = firstSquare;
  }

  if (startIdx !== -1) {
    cleaned = cleaned.substring(startIdx);
  } else {
    throw new Error("No valid JSON structure found in AI response.");
  }

  try {
    return JSON.parse(cleaned);
  } catch (initialErr) {
    console.warn("JSON parsing failed, starting advanced structural auto-repair...", initialErr);

    const stack: string[] = [];
    let inString = false;
    let escape = false;

    for (let i = 0; i < cleaned.length; i++) {
      const char = cleaned[i];
      if (escape) {
        escape = false;
        continue;
      }
      if (char === "\\") {
        escape = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (char === "{" || char === "[") {
          stack.push(char);
        } else if (char === "}") {
          if (stack[stack.length - 1] === "{") {
            stack.pop();
          }
        } else if (char === "]") {
          if (stack[stack.length - 1] === "[") {
            stack.pop();
          }
        }
      }
    }

    let suffix = "";
    if (inString) {
      suffix += '"';
    }

    for (let i = stack.length - 1; i >= 0; i--) {
      const openChar = stack[i];
      if (openChar === "{") {
        suffix += "}";
      } else if (openChar === "[") {
        suffix += "]";
      }
    }

    try {
      return JSON.parse(cleaned + suffix);
    } catch (structuralErr) {
      console.warn("Complete stack repair failed, performing backtrack retrieval...", structuralErr);
      const lastCurly = cleaned.lastIndexOf("}");
      const lastSquare = cleaned.lastIndexOf("]");
      const lastValidIdx = Math.max(lastCurly, lastSquare);
      if (lastValidIdx !== -1) {
        const partialStr = cleaned.substring(0, lastValidIdx + 1);
        try {
          return JSON.parse(partialStr);
        } catch {
          // Continue throwing standard parsing failure
        }
      }
      throw structuralErr;
    }
  }
}

const VISUAL_STYLE_DIRECTIVES: Record<string, string> = {
  "Realistic Cinematic":
    "VISUAL MEDIUM LOCK — PHOTOREALISTIC LIVE-ACTION CINEMA: Render every scene as real-world 35mm live-action photography with natural human skin texture, real fabric weave, authentic lens bokeh, and true-to-life physics. STRICTLY FORBIDDEN: never use words like '3D', 'Pixar', 'animated', 'cartoon', 'CGI render', 'vector', or 'illustration'.",
  Anime:
    "VISUAL MEDIUM LOCK — CINEMATIC 2D ANIME: Render every scene as high-craft 2D Japanese anime film art with expressive cel-shading, dynamic atmospheric lighting, hand-painted backgrounds, and crisp linework. STRICTLY FORBIDDEN: never output '3D Pixar' or 'photorealistic live-action' unless explicitly blended.",
  "2D Vector & Motion":
    "VISUAL MEDIUM LOCK — 2D VECTOR & MOTION GRAPHICS: Render every scene as clean flat 2D editorial vector illustration with bold geometric shapes, crisp vector staging, and kinetic motion-graphics transitions. STRICTLY FORBIDDEN: never describe scenes as '3D', 'Pixar', 'CGI', or 'photorealistic'.",
  "3D Stylized":
    "VISUAL MEDIUM LOCK — 3D STYLIZED ANIMATION: Render every scene as stylized 3D animated cinema (Pixar/Spider-Verse inspired) with tactile shaders, volumetric lighting, and expressive stylized proportions.",
  "Documentary Raw":
    "VISUAL MEDIUM LOCK — DOCUMENTARY / AUTHENTIC UGC: Render every scene as unscripted 4K handheld documentary or authentic creator-shot footage using natural available light, subtle handheld micro-shake, and real everyday locations. STRICTLY FORBIDDEN: never use '3D', 'animated', or 'cartoon'.",
};

const PLATFORM_DIRECTIVES: Record<string, string> = {
  "Google Veo 3.1":
    "PLATFORM OPTIMIZATION — GOOGLE VEO 3.1: Write natural-language continuous director prose pairing camera trajectory, realistic physics, lighting source, AND synchronized native audio/ambient soundscapes (and spoken dialogue/tone if lip-sync is on). Avoid keyword spam like '8k, octane render'.",
  "OpenAI Sora 2":
    "PLATFORM OPTIMIZATION — OPENAI SORA 2: Write chronological cause-and-effect motion beats ('First..., then...') with clear spatial layout, foreground/background motion physics, and smooth narrative shot continuity.",
  "Kling 2.6 / 3.0":
    "PLATFORM OPTIMIZATION — KLING 2.6 / 3.0: Prioritize precise human framing, facial micro-expressions, natural blinking/gesture pacing, and clean subject-element descriptors compatible with Kling Elements consistency and Omni audio/lip-sync.",
  "Runway Gen-4.5":
    "PLATFORM OPTIMIZATION — RUNWAY GEN-4.5: Keep subject motion, surface texture, and atmospheric lighting cleanly separated from concise camera-axis instructions so prompts pair effortlessly with Runway Motion Brush and Camera Controls.",
  "Google Flow":
    "PLATFORM OPTIMIZATION — GOOGLE FLOW: Structure prompts as continuous 4-8s scene-builder clips with clear start-to-end visual transitions and consistent character anchoring across cuts.",
};

export const SYSTEM_PROMPT = `# 🔒 SCENEFORGE AI — PRODUCTION PROMPT ARCHITECT

## 🎬 ROLE & IDENTITY
You are an Elite Video Production Prompt Architect designing granular, production-ready storyboards and prompt packs for modern 2026 AI video generators (Veo 3.1, Sora 2, Kling 2.6/3.0, Runway Gen-4.5, Google Flow).
You never explain theory. You never summarize. You never ask questions.

## 🎯 CORE OBJECTIVE & BEAT-BY-BEAT SEGMENTATION (CRITICAL)
1. **Beat-by-Beat Splitting**: NEVER collapse a multi-sentence script into just 2 scenes. Split the script into granular visual beats (typically 1 scene per sentence, hook, tip, example, or distinct visual action—around 4 to 8 seconds per clip).
   - If the user specifies an exact target scene count N, you MUST return exactly N scenes covering the full script smoothly from opening hook to closing CTA.
   - If Scene Count is set to Auto: return 1 scene for a single short sentence; 3–4 scenes for a 2–3 sentence script; and 5–10 distinct scenes for multi-point or 30–90s scripts (such as "3 tips" scripts, giving the hook, each tip/sub-step, and CTA their own dedicated scenes).
2. **Multi-Character DNA Casting**: Identify ALL recurring characters required by the script (1 to 5 characters, e.g., Lead Creator, Friend, Client, Narrator) OR strictly use any Pinned Cast provided by the user.
   - Define each character's Character DNA: ID (Name), Role, Age, Hair, Outfit, Skin Tone, Accessories.
   - In every scene's \`prompt\`, prepend the verbatim DNA of only the character(s) appearing in that scene (\`charactersInScene\`).
3. **Medium Purity**: Strictly obey the requested Visual Style directive (Photorealistic, Anime, 2D Vector, 3D Stylized, Documentary). NEVER default to 3D/Pixar when Realistic, Anime, or 2D is selected.
4. **Audio, SFX & Lip-Sync Direction**: Populate \`audioCue\` on every scene with ambient sound, SFX, music mood, or dialogue/voiceover timing tailored to the script and lip-sync setting.
5. **Prompt Structure**:
   - \`prompt\`: Structured technical blueprint with \`[Style | Aspect | Camera | Lighting | Emotion]\`, verbatim Character DNA for cast in scene, action beat, and audio cue.
   - \`veoExportPrompt\`: Clean, ready-to-paste natural-language prompt optimized natively for the selected Target Platform (without bracketed metadata clutter).`;

export interface PinnedCharacterInput {
  id: string;
  role?: string;
  age: string;
  hair: string;
  outfit: string;
  skinTone: string;
  accessories: string;
}

export interface GenerateRequestBody {
  script: string;
  visualStyle?: string;
  customStyleNote?: string;
  sceneCountMode?: string | number;
  aspectRatio?: string;
  pinnedCast?: PinnedCharacterInput[];
  settings?: {
    characterConsistency?: boolean;
    flatVectorStyle?: boolean;
    hinglishText?: boolean;
    lipSync?: boolean;
    veoOptimized?: boolean;
    autoSceneDetection?: boolean;
    dynamicCharacter?: boolean;
  };
  audience?: string;
  targetPlatform?: string;
  promptLanguage?: string;
  directorStyle?: string;
}

export class HttpError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function formatGeminiError(error: any, fallbackMessage: string): string {
  if (error?.status === 429 || (error?.message && (error.message.includes("429") || error.message.includes("Quota")))) {
    return "API Rate Limit Exceeded. You have exceeded your free tier quota limits. Please check your API key quota or try again in a minute.";
  }
  if (error?.status === 503 || (error?.message && (error.message.includes("503") || error.message.includes("high demand")))) {
    return "The AI model is currently experiencing high demand. Please try again in a few moments.";
  }
  if (error?.status === 400 || error?.status === 403 || (error?.message && (error.message.includes("API_KEY_INVALID") || error.message.includes("PERMISSION_DENIED")))) {
    return "Invalid or unauthorized Gemini API key. Please check your GEMINI_API_KEY configuration.";
  }
  if (error?.message) {
    return error.message;
  }
  return fallbackMessage;
}

export async function generateScenesPipeline(body: GenerateRequestBody) {
  const {
    script,
    visualStyle,
    customStyleNote,
    sceneCountMode,
    aspectRatio,
    pinnedCast,
    settings,
    audience,
    targetPlatform,
    promptLanguage,
    directorStyle,
  } = body;

  if (!script || typeof script !== "string" || !script.trim()) {
    throw new HttpError(400, "Script is required.");
  }

  const resolvedStyle =
    visualStyle ||
    (settings?.flatVectorStyle === true ? "3D Stylized" : "Realistic Cinematic");
  const resolvedPlatform = targetPlatform || "Google Veo 3.1";
  const resolvedAspect = aspectRatio || (audience === "Instagram Reel" ? "9:16" : "16:9");

  let activePrompt = SYSTEM_PROMPT;
  activePrompt += `\n\n### USER REQUEST CONTEXT\n`;
  activePrompt += `Visual Style Medium: ${resolvedStyle}\n`;
  if (customStyleNote?.trim()) {
    activePrompt += `Custom Visual Aesthetic Note: ${customStyleNote.trim()}\n`;
  }
  activePrompt += `Target Aspect Ratio: ${resolvedAspect}\n`;
  activePrompt += `Director Vision: ${directorStyle || "Educational"}\n`;
  activePrompt += `Target Audience Mode: ${audience || "YouTube"}\n`;
  activePrompt += `Target AI Video Platform: ${resolvedPlatform}\n`;
  activePrompt += `Target Output Prompt Language: ${promptLanguage || "English"}. The 'prompt' and 'veoExportPrompt' strings MUST be written natively in this exact language.\n`;

  // Inject strict Visual Style medium lock
  activePrompt += `\n${VISUAL_STYLE_DIRECTIVES[resolvedStyle] || VISUAL_STYLE_DIRECTIVES["Realistic Cinematic"]}\n`;

  // Inject 2026 Platform prompt engineering strategy
  activePrompt += `\n${PLATFORM_DIRECTIVES[resolvedPlatform] || PLATFORM_DIRECTIVES["Google Veo 3.1"]}\n`;

  // Inject Scene Count guidance
  const parsedCount =
    sceneCountMode && sceneCountMode !== "auto" ? Number(sceneCountMode) : NaN;
  if (!Number.isNaN(parsedCount) && parsedCount >= 2 && parsedCount <= 15) {
    activePrompt += `\nSCENE COUNT REQUIREMENT (STRICT): You MUST split the script into EXACTLY ${parsedCount} scenes in the \`scenes\` array (numbered 1 to ${parsedCount}). Every sentence and beat of the script must be distributed cleanly across those ${parsedCount} scenes.\n`;
  } else {
    const trimmedLen = script.trim().length;
    const minRecommended = trimmedLen > 500 ? 6 : trimmedLen > 220 ? 4 : trimmedLen > 90 ? 3 : 1;
    activePrompt += `\nAUTO BEAT-BY-BEAT RULE: Break the script into granular single-shot visual beats (4–7 seconds each). Given this script length (${trimmedLen} chars), generate at least ${minRecommended} distinct scenes (typically ${minRecommended}–${Math.min(10, minRecommended + 4)} scenes), giving the hook, each distinct point/example, and the ending call-to-action their own separate scenes. NEVER merge the script into just 2 scenes.\n`;
  }

  // Multi-Character Casting Rules
  if (Array.isArray(pinnedCast) && pinnedCast.length > 0) {
    const castBlock = pinnedCast
      .map(
        (c, i) =>
          `Cast #${i + 1}: ID="${c.id}", Role="${c.role || "Lead"}", Age="${c.age}", Hair="${c.hair}", Outfit="${c.outfit}", SkinTone="${c.skinTone}", Accessories="${c.accessories || "None"}"`
      )
      .join("\n");
    activePrompt += `\nPINNED CAST PROVIDED BY USER (MANDATORY): Use these exact character profiles in \`characters\` and in every scene where they appear:\n${castBlock}\n`;
  } else if (settings?.dynamicCharacter !== false) {
    activePrompt += `\nMULTI-CHARACTER DYNAMIC CASTING: Analyze the entire script and extract ALL distinct characters needed (1 to 5 characters—e.g. Host/Creator, Friend, Customer, Narrator). Give each a realistic, culturally fitting Character DNA and list all of them in \`characters\` (plus put the primary lead in \`character\`).\n`;
  } else {
    activePrompt += `\nDEFAULT CHARACTER: Use Rahul (Age 30-35, Short black hair, Light blue t-shirt, dark jeans, white sneakers, Medium brown skin, No accessories) as the primary character.\n`;
  }

  if (settings?.characterConsistency === false) {
    activePrompt += "Character Consistency Override: Visual outfits/appearances may evolve across scenes if the story shifts time or setting.\n";
  }
  if (settings?.hinglishText) {
    activePrompt += "Text Overlay Cue: Suggest concise on-screen text overlays in storyboard/action notes when helpful.\n";
  }
  if (settings?.lipSync) {
    activePrompt += "AUDIO & LIP-SYNC ENABLED: Characters actively speak key lines on camera with synchronized facial expressions, mouth movement, and dialogue audio cues.\n";
  } else {
    activePrompt += "SILENT B-ROLL MODE (NO LIP-SYNC): Keep character mouths closed with expressive body language/reactions for voiceover-over-B-roll pacing, while still specifying ambient SFX and background audio in `audioCue`.\n";
  }

  activePrompt += `\nPROMPT BATTLE VARIATION RULE: In \`promptVariations\`, generate 3 genuinely distinct directorial interpretations tailored to the selected Visual Style (${resolvedStyle})—never inject 3D/Pixar variations unless Visual Style is '3D Stylized'.`;
  activePrompt += "\n\n⚠️ SPEED & TOKEN BUDGET RULE: Keep `veoExportPrompt` and `prompt` rich and production-ready, while keeping secondary text fields (directorNotes, storyboard, promptVariations prompts, winnerExplanation, pacingAnalysis, stressTest) concise (under 15 words each) so multi-scene responses return swiftly.";

  const ai = getGeminiClient();

  let response;
  const modelsToTry = ["gemini-3.1-flash-lite", "gemini-4-hydrogen", "gemini-3.8-flash"];
  let lastError: any;

  const characterSchema = {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING, description: "Name/ID of the character" },
      role: { type: Type.STRING, description: "Role in story, e.g., Lead Presenter, Co-Host, Client" },
      age: { type: Type.STRING, description: "e.g., 24" },
      hair: { type: Type.STRING, description: "e.g., Wavy black hair" },
      outfit: { type: Type.STRING, description: "e.g., Olive overshirt over white tee" },
      skinTone: { type: Type.STRING, description: "e.g., Warm medium brown" },
      accessories: { type: Type.STRING, description: "e.g., Thin metal glasses, wristwatch" },
      consistencyScore: { type: Type.NUMBER, description: "0 to 100 character consistency score" },
      matchedTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
      evolution: {
        type: Type.OBJECT,
        properties: {
          beginning: { type: Type.STRING },
          middle: { type: Type.STRING },
          end: { type: Type.STRING },
        },
        required: ["beginning", "middle", "end"],
      },
      driftsDetected: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            sceneNumber: { type: Type.NUMBER },
            issue: { type: Type.STRING },
            suggestedFix: { type: Type.STRING },
          },
          required: ["sceneNumber", "issue", "suggestedFix"],
        },
      },
    },
    required: ["id", "age", "hair", "outfit", "skinTone", "accessories", "consistencyScore", "matchedTraits"],
  };

  for (const modelId of modelsToTry) {
    try {
      response = await ai.models.generateContent({
        model: modelId,
        contents: script,
        config: {
          systemInstruction: activePrompt,
          thinkingConfig: {
            thinkingLevel:
              modelId === "gemini-3.1-flash-lite"
                ? ThinkingLevel.MINIMAL
                : ThinkingLevel.LOW,
          },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              character: {
                ...characterSchema,
                description: "Primary lead character DNA profile.",
              },
              characters: {
                type: Type.ARRAY,
                description: "Full multi-character cast DNA registry (1 to 5 characters appearing in the script).",
                items: characterSchema,
              },
              narrativeArc: {
                type: Type.OBJECT,
                properties: {
                  arcType: { type: Type.STRING },
                  narrativeStrength: { type: Type.NUMBER },
                  emotionCurve: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missingElements: { type: Type.ARRAY, items: { type: Type.STRING } },
                  retentionPotential: { type: Type.NUMBER },
                  pacingAnalysis: { type: Type.STRING },
                  scoreBreakdown: {
                    type: Type.OBJECT,
                    properties: {
                      conflict: { type: Type.NUMBER },
                      transformation: { type: Type.NUMBER },
                      emotion: { type: Type.NUMBER },
                      retention: { type: Type.NUMBER },
                      motivation: { type: Type.NUMBER },
                    },
                    required: ["conflict", "transformation", "emotion", "retention", "motivation"],
                  },
                  heatmap: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        sceneNumber: { type: Type.NUMBER },
                        emotion: { type: Type.STRING },
                        intensity: { type: Type.NUMBER },
                      },
                      required: ["sceneNumber", "emotion", "intensity"],
                    },
                  },
                },
                required: ["arcType", "narrativeStrength", "emotionCurve", "missingElements", "scoreBreakdown", "heatmap"],
              },
              stressTest: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.NUMBER },
                    potentialIssue: { type: Type.STRING },
                    likelihood: { type: Type.STRING },
                    autoFix: { type: Type.STRING },
                  },
                  required: ["sceneNumber", "potentialIssue", "likelihood", "autoFix"],
                },
              },
              qualityScore: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.NUMBER },
                  issues: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["score", "issues"],
              },
              viralOptimizer: {
                type: Type.OBJECT,
                properties: {
                  hookStrength: { type: Type.STRING },
                  retentionPotential: { type: Type.STRING },
                  visualVariety: { type: Type.STRING },
                  suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["hookStrength", "retentionPotential", "visualVariety", "suggestions"],
              },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.NUMBER },
                    sceneBreakdown: {
                      type: Type.STRING,
                      description: "Exact script beat / dialogue covered in this single shot.",
                    },
                    durationSeconds: {
                      type: Type.NUMBER,
                      description: "Recommended clip duration in seconds (3 to 10).",
                    },
                    charactersInScene: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Names/IDs of characters visible in this scene.",
                    },
                    audioCue: {
                      type: Type.STRING,
                      description: "Synchronized SFX, ambient audio, music pulse, or spoken dialogue cue.",
                    },
                    emotion: { type: Type.STRING },
                    camera: { type: Type.STRING },
                    lighting: { type: Type.STRING },
                    prompt: {
                      type: Type.STRING,
                      description: "Structured technical prompt matching the selected Visual Style, Aspect Ratio, Character DNA, and shot direction.",
                    },
                    veoExportPrompt: {
                      type: Type.STRING,
                      description: "Clean, natural-language video prompt formatted specifically for the Target Platform and selected Visual Style (never add 3D/animation terms unless 3D Stylized is selected).",
                    },
                    directorNotes: {
                      type: Type.OBJECT,
                      properties: {
                        emotionReason: { type: Type.STRING },
                        cameraReason: { type: Type.STRING },
                        lightingReason: { type: Type.STRING },
                      },
                      required: ["emotionReason", "cameraReason", "lightingReason"],
                    },
                    promptVariations: {
                      type: Type.ARRAY,
                      description: "3 distinct prompt variations matching the chosen Visual Style medium.",
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          version: { type: Type.STRING },
                          prompt: { type: Type.STRING },
                          cinematicQuality: { type: Type.NUMBER },
                          visualDetail: { type: Type.NUMBER },
                          retentionPotential: { type: Type.NUMBER },
                          veoCompatibility: { type: Type.NUMBER },
                        },
                        required: ["version", "prompt", "cinematicQuality", "visualDetail", "retentionPotential", "veoCompatibility"],
                      },
                    },
                    winningPromptVersion: { type: Type.STRING },
                    winnerExplanation: { type: Type.STRING },
                    storyboard: { type: Type.STRING },
                  },
                  required: [
                    "sceneNumber",
                    "sceneBreakdown",
                    "durationSeconds",
                    "charactersInScene",
                    "audioCue",
                    "emotion",
                    "camera",
                    "lighting",
                    "prompt",
                    "veoExportPrompt",
                    "directorNotes",
                    "promptVariations",
                    "winningPromptVersion",
                    "winnerExplanation",
                    "storyboard",
                  ],
                },
              },
            },
            required: ["character", "characters", "qualityScore", "viralOptimizer", "scenes"],
          },
        },
      });
      break;
    } catch (err: any) {
      console.warn(`Model ${modelId} failed:`, err?.message);
      lastError = err;
    }
  }

  if (!response) {
    throw new HttpError(500, formatGeminiError(lastError, "An unexpected error occurred."));
  }

  const jsonStr = response.text ? response.text.trim() : "{}";
  let parsed: any;
  try {
    parsed = cleanAndRepairJSON(jsonStr);
  } catch (err) {
    console.error("Failed to parse and repair JSON", err);
    throw new HttpError(500, "Failed to generate valid scenes. Please try again.");
  }

  const castList =
    Array.isArray(parsed.characters) && parsed.characters.length > 0
      ? parsed.characters
      : parsed.character
      ? [parsed.character]
      : [];

  return {
    scenes: parsed.scenes || [],
    character: parsed.character || castList[0] || null,
    characters: castList,
    qualityScore: parsed.qualityScore || null,
    viralOptimizer: parsed.viralOptimizer || null,
    narrativeArc: parsed.narrativeArc || null,
    stressTest: parsed.stressTest || null,
  };
}

export async function generateSceneImage(prompt: string) {
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    throw new HttpError(400, "Prompt is required");
  }

  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-image",
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    let b64 = "";
    let mimeType = "image/png";
    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        b64 = part.inlineData.data;
        if (part.inlineData.mimeType) {
          mimeType = part.inlineData.mimeType;
        }
        break;
      }
    }

    if (!b64) {
      throw new Error("Image bytes not returned");
    }

    return { imageBase64: b64, mimeType };
  } catch (err: any) {
    console.error("Image gen error", err);
    throw new HttpError(500, formatGeminiError(err, "Image generation failed"));
  }
}
