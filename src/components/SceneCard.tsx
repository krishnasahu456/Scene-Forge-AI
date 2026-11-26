import React, { useState } from "react";
import { Check, CheckCircle2, Copy, Image, PenTool, Sparkles, Volume2, Wand2 } from "lucide-react";
import { SceneItem } from "../types/sceneforge";

interface SceneCardProps {
  scene: SceneItem;
  idx: number;
  copiedIndex: number | string | null;
  onCopy: (text: string, id: number | string) => void;
  onUpdateScene: (idx: number, updated: Partial<SceneItem>) => void;
  getBundleText: (scene: SceneItem, idx: number) => string;
}

export function SceneCard({
  scene,
  idx,
  copiedIndex,
  onCopy,
  onUpdateScene,
  getBundleText,
}: SceneCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftVideoPrompt, setDraftVideoPrompt] = useState(scene.veoExportPrompt || "");
  const [draftTechPrompt, setDraftTechPrompt] = useState(scene.prompt || "");

  const handleSaveEdit = () => {
    onUpdateScene(idx, {
      veoExportPrompt: draftVideoPrompt,
      prompt: draftTechPrompt,
    });
    setIsEditing(false);
  };

  const castLabel =
    scene.charactersInScene && scene.charactersInScene.length > 0
      ? scene.charactersInScene.join(", ")
      : null;

  return (
    <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-sky-500/40">
      {/* Header Row */}
      <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-[#3F3F46]/60 bg-slate-50/60 dark:bg-[#1C1C22]">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span className="font-bold text-sky-700 dark:text-sky-400">
              Scene {String(idx + 1).padStart(2, "0")}
            </span>
            {scene.durationSeconds && (
              <>
                <span aria-hidden="true">·</span>
                <span>~{scene.durationSeconds}s clip</span>
              </>
            )}
            {castLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>Cast: {castLabel}</span>
              </>
            )}
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
            {scene.sceneBreakdown}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDraftVideoPrompt(scene.veoExportPrompt || "");
              setDraftTechPrompt(scene.prompt || "");
              setIsEditing(!isEditing);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#27272A] hover:bg-slate-100 dark:hover:bg-[#323236] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#3F3F46] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{isEditing ? "Cancel" : "Edit"}</span>
          </button>

          <button
            type="button"
            onClick={() => onCopy(getBundleText(scene, idx), `${idx}-bundle`)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 dark:bg-[#1D1E2C] dark:hover:bg-sky-950/40 rounded-lg text-xs font-semibold text-sky-700 dark:text-sky-400 border border-sky-200/80 dark:border-sky-900/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedIndex === `${idx}-bundle` ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied Report</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Metadata Strip */}
      <div className="bg-slate-50/40 dark:bg-[#16161A] px-6 py-3 border-b border-slate-100 dark:border-[#3F3F46]/50 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="block text-slate-500 dark:text-slate-400 font-medium mb-0.5">Emotion</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{scene.emotion || "Neutral"}</span>
        </div>
        <div>
          <span className="block text-slate-500 dark:text-slate-400 font-medium mb-0.5">Camera</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{scene.camera || "Eye-level"}</span>
        </div>
        <div>
          <span className="block text-slate-500 dark:text-slate-400 font-medium mb-0.5">Lighting</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{scene.lighting || "Natural light"}</span>
        </div>
        <div>
          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium mb-0.5">
            <Volume2 className="w-3.5 h-3.5 text-sky-500" /> Audio / SFX Cue
          </span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {scene.audioCue || "Ambient room tone"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col gap-5">
        {scene.directorNotes && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-5 border-b border-slate-100 dark:border-[#3F3F46]/50 text-xs">
            <div>
              <span className="block font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Why this emotion
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {scene.directorNotes.emotionReason}
              </p>
            </div>
            <div>
              <span className="block font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Why this camera shot
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {scene.directorNotes.cameraReason}
              </p>
            </div>
            <div>
              <span className="block font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Why this lighting
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {scene.directorNotes.lightingReason}
              </p>
            </div>
          </div>
        )}

        {scene.storyboard && (
          <div className="grid grid-cols-1 xl:grid-cols-[170px_1fr] gap-4 pb-5 border-b border-dashed border-slate-200 dark:border-[#3F3F46]/50">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <Image className="w-3.5 h-3.5" /> Storyboard Frame
              </span>
              <button
                type="button"
                onClick={() => onCopy(scene.storyboard || "", `${idx}-storyboard`)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#27272A] dark:hover:bg-[#323236] text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedIndex === `${idx}-storyboard` ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Visual</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#12131A] p-4 rounded-lg border border-slate-200/70 dark:border-[#3F3F46]/40">
              {scene.storyboard}
            </div>
          </div>
        )}

        {/* Technical Prompt */}
        <div className="grid grid-cols-1 xl:grid-cols-[170px_1fr] gap-4 pb-5 border-b border-dashed border-slate-200 dark:border-[#3F3F46]/50">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 text-sky-500" /> Technical Prompt
            </span>
            <button
              type="button"
              onClick={() => onCopy(scene.prompt, `${idx}-struct`)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#27272A] dark:hover:bg-[#323236] text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedIndex === `${idx}-struct` ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Tech</span>
                </>
              )}
            </button>
          </div>
          {isEditing ? (
            <textarea
              value={draftTechPrompt}
              onChange={(e) => setDraftTechPrompt(e.target.value)}
              rows={4}
              className="w-full text-xs font-mono leading-relaxed bg-white dark:bg-[#10111A] text-slate-800 dark:text-slate-200 p-3.5 rounded-lg border border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          ) : (
            <div className="text-xs md:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-mono bg-slate-50 dark:bg-[#10111A] p-4 rounded-lg border border-slate-200/80 dark:border-[#3F3F46]/40 whitespace-pre-wrap">
              {scene.prompt}
            </div>
          )}
        </div>

        {/* Platform-Native Video Prompt */}
        {(scene.veoExportPrompt || isEditing) && (
          <div className="grid grid-cols-1 xl:grid-cols-[170px_1fr] gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Platform Prompt
              </span>
              <button
                type="button"
                onClick={() => onCopy(scene.veoExportPrompt || "", `${idx}-veo`)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedIndex === `${idx}-veo` ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Video</span>
                  </>
                )}
              </button>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Paste directly into Veo 3.1, Sora 2, Kling, or Runway Gen-4.5.
              </span>
            </div>

            {isEditing ? (
              <div className="space-y-3">
                <textarea
                  value={draftVideoPrompt}
                  onChange={(e) => setDraftVideoPrompt(e.target.value)}
                  rows={4}
                  className="w-full text-sm leading-relaxed bg-white dark:bg-[#101A15] text-slate-900 dark:text-emerald-100 p-3.5 rounded-lg border border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-sm leading-relaxed font-medium text-slate-800 dark:text-emerald-100 bg-emerald-50/50 dark:bg-[#101A15] p-4 rounded-lg border border-emerald-200/70 dark:border-emerald-900/40 whitespace-pre-wrap">
                {scene.veoExportPrompt}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
