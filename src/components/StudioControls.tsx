import React from "react";
import { Plus, Users, X } from "lucide-react";
import {
  ASPECT_RATIOS,
  AspectRatio,
  CharacterProfile,
  SCENE_COUNT_OPTIONS,
  SceneCountOption,
  TARGET_PLATFORMS,
  TargetPlatform,
  VISUAL_STYLES,
  VisualStyle,
} from "../types/sceneforge";

interface StudioControlsProps {
  visualStyle: VisualStyle;
  setVisualStyle: (v: VisualStyle) => void;
  customStyleNote: string;
  setCustomStyleNote: (v: string) => void;
  sceneCountMode: SceneCountOption;
  setSceneCountMode: (v: SceneCountOption) => void;
  targetPlatform: TargetPlatform;
  setTargetPlatform: (v: TargetPlatform) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (v: AspectRatio) => void;
  directorStyle: string;
  setDirectorStyle: (v: string) => void;
  audience: string;
  onAudienceChange: (v: string) => void;
  promptLanguage: string;
  setPromptLanguage: (v: string) => void;
  customCast: CharacterProfile[];
  pinnedCastIds: string[];
  onTogglePinCast: (id: string) => void;
  onOpenAddCast: () => void;
}

export function StudioControls({
  visualStyle,
  setVisualStyle,
  customStyleNote,
  setCustomStyleNote,
  sceneCountMode,
  setSceneCountMode,
  targetPlatform,
  setTargetPlatform,
  aspectRatio,
  setAspectRatio,
  directorStyle,
  setDirectorStyle,
  audience,
  onAudienceChange,
  promptLanguage,
  setPromptLanguage,
  customCast,
  pinnedCastIds,
  onTogglePinCast,
  onOpenAddCast,
}: StudioControlsProps) {
  const activeStyleInfo = VISUAL_STYLES.find((s) => s.value === visualStyle);
  const activePlatformInfo = TARGET_PLATFORMS.find((p) => p.value === targetPlatform);

  return (
    <div className="px-6 md:px-8 py-5 md:py-6 border-b border-slate-200/80 dark:border-[#3F3F46] flex flex-col gap-5 bg-slate-50/70 dark:bg-[#18181B] w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-6 h-6 rounded-md bg-sky-600 flex items-center justify-center text-xs font-mono font-bold text-white tabular-nums shrink-0">
            1
          </div>
          <h2 className="font-semibold text-slate-900 dark:text-white text-base">
            Script &amp; Production Controls
          </h2>
          <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
            Hindi · Hinglish · English
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span>{activeStyleInfo?.hint}</span>
        </div>
      </div>

      {/* Visual Medium Selector (Realistic, Anime, 2D, 3D, Documentary) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Visual Style Medium
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            No forced 3D bias unless selected
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 dark:bg-[#111113] rounded-lg border border-slate-200/80 dark:border-[#2E2E35]">
          {VISUAL_STYLES.map((style) => {
            const active = visualStyle === style.value;
            return (
              <button
                key={style.value}
                type="button"
                onClick={() => setVisualStyle(style.value)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-white dark:bg-[#27272A] text-sky-700 dark:text-sky-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {style.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Core Controls Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Target Platform
          </label>
          <select
            value={targetPlatform}
            onChange={(e) => setTargetPlatform(e.target.value as TargetPlatform)}
            className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {TARGET_PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Scene Count
          </label>
          <select
            value={sceneCountMode}
            onChange={(e) => setSceneCountMode(e.target.value as SceneCountOption)}
            className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
          >
            {SCENE_COUNT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Aspect Ratio
          </label>
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
            className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
          >
            {ASPECT_RATIOS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Director Tone
          </label>
          <select
            value={directorStyle}
            onChange={(e) => setDirectorStyle(e.target.value)}
            className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="Educational">Educational</option>
            <option value="Commercial / Ad">Commercial / Ad</option>
            <option value="Christopher Nolan">Cinematic Thriller</option>
            <option value="Documentary">Documentary</option>
            <option value="MrBeast">High-Retention Hook</option>
            <option value="Storytelling">Emotional Story</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Audience
          </label>
          <select
            value={audience}
            onChange={(e) => onAudienceChange(e.target.value)}
            className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="YouTube">YouTube</option>
            <option value="Instagram Reel">Instagram Reel</option>
            <option value="Educational Video">Educational Video</option>
            <option value="Marketing Ad">Marketing Ad</option>
            <option value="Kids Content">Kids Content</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Prompt Language
          </label>
          <select
            value={promptLanguage}
            onChange={(e) => setPromptLanguage(e.target.value)}
            className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Hinglish">Hinglish</option>
          </select>
        </div>
      </div>

      {/* Optional Custom Style Note & Pinned Multi-Character Cast Row */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center pt-1 border-t border-slate-200/70 dark:border-[#3F3F46]/60">
        <input
          type="text"
          value={customStyleNote}
          onChange={(e) => setCustomStyleNote(e.target.value)}
          placeholder={`Optional style tweak for ${activePlatformInfo?.label || "engine"} (e.g., Kodak Portra 400, Makoto Shinkai sky, warm studio key light)`}
          className="bg-white dark:bg-[#1C1C22] border border-slate-200 dark:border-[#3F3F46] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-500"
        />

        <div className="flex flex-wrap items-center gap-2">
          {customCast.map((char) => {
            const isPinned = pinnedCastIds.includes(char.id);
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => onTogglePinCast(char.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isPinned
                    ? "bg-sky-600 text-white border-sky-600"
                    : "bg-white dark:bg-[#1C1C22] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#3F3F46] hover:border-sky-400"
                }`}
                title={`${char.role || "Cast"}: ${char.outfit}`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{char.id}</span>
                {isPinned && <X className="w-3 h-3 opacity-80" />}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenAddCast}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#1C1C22] text-sky-700 dark:text-sky-400 border border-slate-200 dark:border-[#3F3F46] hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Cast</span>
          </button>
        </div>
      </div>

      {activePlatformInfo && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Engine focus: <span className="font-semibold text-slate-700 dark:text-slate-200">{activePlatformInfo.label}</span> — {activePlatformInfo.hint}
        </p>
      )}
    </div>
  );
}
