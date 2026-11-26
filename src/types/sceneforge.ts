export type VisualStyle =
  | "Realistic Cinematic"
  | "Anime"
  | "2D Vector & Motion"
  | "3D Stylized"
  | "Documentary Raw";

export type TargetPlatform =
  | "Google Veo 3.1"
  | "OpenAI Sora 2"
  | "Kling 2.6 / 3.0"
  | "Runway Gen-4.5"
  | "Google Flow";

export type AspectRatio = "16:9" | "9:16" | "1:1";

export type SceneCountOption = "auto" | "4" | "5" | "6" | "8" | "10" | "12";

export interface CharacterDrift {
  sceneNumber: number;
  issue: string;
  suggestedFix: string;
}

export interface CharacterEvolution {
  beginning: string;
  middle: string;
  end: string;
}

export interface CharacterProfile {
  id: string;
  role?: string;
  age: string;
  hair: string;
  outfit: string;
  skinTone: string;
  accessories: string;
  consistencyScore?: number;
  matchedTraits?: string[];
  evolution?: CharacterEvolution;
  driftsDetected?: CharacterDrift[];
  isCustom?: boolean;
}

export interface PromptVariation {
  version: string;
  prompt: string;
  cinematicQuality: number;
  visualDetail: number;
  retentionPotential: number;
  veoCompatibility: number;
}

export interface SceneItem {
  sceneNumber?: number;
  sceneBreakdown: string;
  durationSeconds?: number;
  charactersInScene?: string[];
  audioCue?: string;
  emotion: string;
  camera: string;
  lighting: string;
  prompt: string;
  veoExportPrompt?: string;
  storyboard?: string;
  directorNotes?: {
    emotionReason: string;
    cameraReason: string;
    lightingReason: string;
  };
  promptVariations?: PromptVariation[];
  winningPromptVersion?: string;
  winnerExplanation?: string;
  generatedImage?: string;
}

export interface StudioSettings {
  characterConsistency: boolean;
  hinglishText: boolean;
  lipSync: boolean;
  veoOptimized: boolean;
  autoSceneDetection: boolean;
  dynamicCharacter: boolean;
}

export const VISUAL_STYLES: { value: VisualStyle; label: string; hint: string }[] = [
  { value: "Realistic Cinematic", label: "Realistic Cinematic", hint: "35mm live-action film & natural physics" },
  { value: "Anime", label: "Anime", hint: "Cel-shaded 2D Japanese animation" },
  { value: "2D Vector & Motion", label: "2D Vector & Motion", hint: "Clean flat 2D editorial & kinetic motion" },
  { value: "3D Stylized", label: "3D Stylized", hint: "Pixar / Spider-Verse tactile 3D render" },
  { value: "Documentary Raw", label: "Documentary Raw", hint: "Authentic handheld 4K & UGC look" },
];

export const TARGET_PLATFORMS: { value: TargetPlatform; label: string; hint: string }[] = [
  { value: "Google Veo 3.1", label: "Google Veo 3.1", hint: "Native synchronized audio, SFX & physics" },
  { value: "OpenAI Sora 2", label: "OpenAI Sora 2", hint: "Chronological beats & multi-shot continuity" },
  { value: "Kling 2.6 / 3.0", label: "Kling 2.6 / 3.0", hint: "Elements character lock, expressions & lip-sync" },
  { value: "Runway Gen-4.5", label: "Runway Gen-4.5", hint: "Motion Brush & post-production camera control" },
  { value: "Google Flow", label: "Google Flow", hint: "Scene-builder clip chaining & transitions" },
];

export const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: "16:9", label: "16:9 Landscape" },
  { value: "9:16", label: "9:16 Vertical" },
  { value: "1:1", label: "1:1 Square" },
];

export const SCENE_COUNT_OPTIONS: { value: SceneCountOption; label: string }[] = [
  { value: "auto", label: "Auto Beat-by-Beat" },
  { value: "4", label: "4 Scenes" },
  { value: "5", label: "5 Scenes" },
  { value: "6", label: "6 Scenes" },
  { value: "8", label: "8 Scenes" },
  { value: "10", label: "10 Scenes" },
  { value: "12", label: "12 Scenes" },
];
