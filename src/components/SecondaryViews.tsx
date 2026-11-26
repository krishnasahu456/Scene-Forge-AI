import React from "react";
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Clapperboard,
  Crown,
  Download,
  FileText,
  FolderOpen,
  History,
  LayoutList,
  LogOut,
  Moon,
  Plus,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Trash2,
  Type,
  UserCircle2,
  Users,
  Video,
  Volume2,
} from "lucide-react";
import { CharacterProfile, StudioSettings } from "../types/sceneforge";

export function ProjectsView({
  projects,
  user,
  login,
  onLoad,
}: {
  projects: any[];
  user: any;
  login: () => void;
  onLoad: (proj: any) => void;
}) {
  if (!user) {
    return (
      <div className="space-y-6 text-center py-20">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Projects</h2>
        <p className="text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          Sign in to save and access your generated storyboard packs across devices.
        </p>
        <button
          onClick={login}
          className="mt-2 bg-sky-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-sky-500 transition-colors cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Projects</h2>
      {projects.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-[#18181B]">
          <p className="text-slate-600 dark:text-slate-300">You haven't generated any projects yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj, idx) => (
            <div
              key={proj.id || idx}
              onClick={() => onLoad(proj)}
              className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6 hover:border-sky-400 dark:hover:border-sky-500/60 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-[#27272A] flex items-center justify-center border border-slate-200/70 dark:border-[#3F3F46]">
                  <FolderOpen className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {proj.createdAt ? new Date(proj.createdAt.seconds * 1000).toLocaleDateString() : "Just now"}
                </span>
              </div>
              <h3 className="text-[15px] font-bold text-slate-800 dark:text-slate-100 mt-4 leading-snug truncate">
                {proj.script.substring(0, 48)}...
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
                {proj.scenes?.length || 0} Scenes · {proj.visualStyle || "Realistic"} · {proj.targetPlatform || "Veo"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AIDirectorReportView({ project }: { project: any | null }) {
  if (!project || !project.narrativeArc) {
    return (
      <div className="space-y-4 text-center py-20">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">AI Director Report</h2>
        <p className="text-slate-600 dark:text-slate-300">
          Generate scenes first to inspect your narrative pacing, cast continuity, and stress test.
        </p>
      </div>
    );
  }

  const {
    narrativeArc,
    qualityScore,
    character,
    characters,
    stressTest,
    directorStyle,
    targetPlatform,
    visualStyle,
    createdAt,
  } = project;

  const castList: CharacterProfile[] =
    Array.isArray(characters) && characters.length > 0
      ? characters
      : character
      ? [character]
      : [];

  return (
    <div className="space-y-8 max-w-4xl mx-auto print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 text-sky-600 dark:text-sky-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            AI Director Report
          </h2>
        </div>
        <button
          onClick={() => window.print()}
          className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
        >
          <Download className="w-4 h-4" /> Print Studio Report
        </button>
      </div>

      <div className="bg-white dark:bg-[#111113] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl overflow-hidden print:border-none">
        <div className="p-8 border-b border-slate-200/80 dark:border-[#3F3F46] bg-slate-50 dark:bg-[#18181B]">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                SceneForge Studio · Production Report
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                Generated {new Date(createdAt?.seconds * 1000 || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Visual Style
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{visualStyle || "Realistic Cinematic"}</span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Director Vision
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{directorStyle || "Educational"}</span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Target Engine
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{targetPlatform || "Google Veo 3.1"}</span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Production Score
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {qualityScore?.score || "N/A"}/100
              </span>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          <section className="space-y-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#3F3F46] pb-2">
              <BrainCircuit className="w-5 h-5 text-indigo-500" /> Story Psychology
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Narrative Arc Type
                </p>
                <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  {narrativeArc.arcType}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Est. Viewer Retention
                </p>
                <div className="flex items-center gap-3">
                  <p className="text-xl font-bold text-slate-800 dark:text-slate-200 font-mono tabular-nums">
                    {narrativeArc.retentionPotential || 85}%
                  </p>
                  <div className="flex-1 h-2 bg-slate-100 dark:bg-[#27272A] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${narrativeArc.retentionPotential || 85}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {narrativeArc.pacingAnalysis && (
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Pacing Analysis
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {narrativeArc.pacingAnalysis}
                </p>
              </div>
            )}

            {narrativeArc.heatmap && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Scene Emotion Intensity
                </p>
                {narrativeArc.heatmap.map((point: any, i: number) => (
                  <div key={i} className="flex items-center gap-4 text-sm font-mono tabular-nums">
                    <span className="w-20 font-semibold text-slate-600 dark:text-slate-300">
                      Scene {point.sceneNumber}
                    </span>
                    <span className="w-28 text-slate-700 dark:text-slate-300 truncate">{point.emotion}</span>
                    <div className="flex-1 max-w-sm h-2.5 bg-slate-100 dark:bg-[#27272A] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full"
                        style={{ width: `${point.intensity}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-bold text-slate-800 dark:text-slate-200">
                      {point.intensity}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {castList.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#3F3F46] pb-2">
                <Users className="w-5 h-5 text-sky-500" /> Cast Continuity ({castList.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {castList.map((c, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50 dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-xl p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">{c.id}</span>
                      <span className="text-xs font-mono tabular-nums text-sky-600 dark:text-sky-400">
                        {c.role || "Cast"} · {c.consistencyScore || 95}% match
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Age {c.age} · {c.skinTone} · {c.hair} · {c.outfit}
                      {c.accessories && c.accessories !== "None" ? ` · ${c.accessories}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {stressTest && stressTest.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-[#3F3F46] pb-2">
                <Video className="w-5 h-5 text-emerald-500" /> Pipeline Risk Mitigation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stressTest.map((test: any, i: number) => (
                  <div
                    key={i}
                    className="border border-slate-200/80 dark:border-[#3F3F46] p-5 rounded-xl space-y-2"
                  >
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono">
                      Scene {test.sceneNumber} Risk
                    </p>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {test.potentialIssue}
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{test.autoFix}</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export function CharactersView({
  characters,
  customCast,
  pinnedCastIds,
  onTogglePinCast,
  onAddCharacter,
  onDeleteCustomCharacter,
}: {
  characters: CharacterProfile[];
  customCast: CharacterProfile[];
  pinnedCastIds: string[];
  onTogglePinCast: (id: string) => void;
  onAddCharacter: () => void;
  onDeleteCustomCharacter: (id: string) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Multi-Character Cast Library
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            All characters extracted from your script plus custom cast members you can pin before generation.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddCharacter}
          className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Character</span>
        </button>
      </div>

      {/* Custom Pinned Cast */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Your Custom Cast ({customCast.length})
        </h3>
        {customCast.length === 0 ? (
          <div className="border border-dashed border-slate-300 dark:border-[#3F3F46] rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span>No custom characters created yet. Add one to lock their exact look across every scene.</span>
            <button
              type="button"
              onClick={onAddCharacter}
              className="px-4 py-2 bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#3F3F46] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 cursor-pointer whitespace-nowrap"
            >
              Create First Character
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {customCast.map((char) => {
              const isPinned = pinnedCastIds.includes(char.id);
              return (
                <div
                  key={char.id}
                  className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">{char.id}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {char.role || "Cast"} · Age {char.age} · {char.skinTone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomCharacter(char.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                        title="Remove character"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Hair: {char.hair} · Outfit: {char.outfit} · Accessories: {char.accessories}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePinCast(char.id)}
                    className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isPinned
                        ? "bg-sky-600 text-white"
                        : "bg-slate-100 dark:bg-[#27272A] text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                    }`}
                  >
                    {isPinned ? "Pinned for Next Generation" : "Pin to Active Script"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Extracted Script Cast */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Extracted Script Cast ({characters.length})
        </h3>
        {characters.length === 0 ? (
          <div className="border border-dashed border-slate-300 dark:border-[#3F3F46] rounded-xl p-6 text-sm text-slate-500 dark:text-slate-400">
            Generate scenes from a script to view extracted multi-character DNA profiles.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {characters.map((char, i) => (
              <div
                key={`${char.id}-${i}`}
                className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-lg bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center shrink-0 border border-sky-200/70 dark:border-sky-800/40">
                    <UserCircle2 className="w-6 h-6 text-sky-600 dark:text-sky-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{char.id}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {char.role || "Cast"} · Age {char.age} · {char.consistencyScore || 95}% consistency
                    </p>
                  </div>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
                  <p><span className="font-semibold">Hair:</span> {char.hair}</p>
                  <p><span className="font-semibold">Outfit:</span> {char.outfit}</p>
                  <p><span className="font-semibold">Skin &amp; Acc:</span> {char.skinTone} · {char.accessories}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function PromptBattleView({ project }: { project: any | null }) {
  if (!project || !project.scenes || project.scenes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <Clapperboard className="w-14 h-14 text-slate-400 dark:text-slate-600 mb-4" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">No Battles Available</h2>
        <p className="text-slate-600 dark:text-slate-300 max-w-md">
          Generate scenes first to compare directorial variations tailored to your selected visual style.
        </p>
      </div>
    );
  }

  const scenesWithBattles = project.scenes.filter(
    (s: any) => s.promptVariations && s.promptVariations.length > 0
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-xl p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5 mb-1.5">
          <Sparkles className="w-5 h-5 text-sky-500" />
          Prompt Battle Report
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Compares 3 medium-matched prompt variations per scene for cinematic quality, visual detail, and engine compatibility.
        </p>
      </div>

      <div className="space-y-6">
        {scenesWithBattles.map((scene: any, index: number) => (
          <div
            key={index}
            className="bg-white dark:bg-[#111113] border border-slate-200/80 dark:border-[#3F3F46] rounded-xl overflow-hidden"
          >
            <div className="bg-slate-50 dark:bg-[#18181B] px-6 py-4 border-b border-slate-200/80 dark:border-[#3F3F46]">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Scene {index + 1} · {scene.emotion}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{scene.sceneBreakdown}</p>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex gap-4 p-4 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/30 rounded-lg">
                <Crown className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900 dark:text-emerald-400 text-sm">
                    Winner: {scene.winningPromptVersion || "Selected Style"}
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400/90 mt-1">
                    {scene.winnerExplanation}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {scene.promptVariations.map((v: any, vIdx: number) => (
                  <div
                    key={vIdx}
                    className={`p-5 rounded-xl border ${
                      scene.winningPromptVersion === v.version
                        ? "border-emerald-500 dark:bg-emerald-950/10"
                        : "border-slate-200/80 dark:border-[#3F3F46]"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-3 text-sm font-mono tabular-nums">
                      <span className="font-bold text-slate-900 dark:text-white font-sans">{v.version}</span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {Math.round((v.cinematicQuality + v.visualDetail + v.retentionPotential) / 3)}/100
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                      {v.prompt}
                    </p>
                    <div className="space-y-1.5 text-xs font-mono tabular-nums">
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Cinematic</span>
                        <span>{v.cinematicQuality}</span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Detail</span>
                        <span>{v.visualDetail}</span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Engine Fit</span>
                        <span>{v.veoCompatibility}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HistoryView({
  projects,
  user,
  login,
  onLoad,
}: {
  projects: any[];
  user: any;
  login: () => void;
  onLoad: (proj: any) => void;
}) {
  if (!user) {
    return (
      <div className="space-y-6 text-center py-20">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Generation History</h2>
        <p className="text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          Sign in to view your generation history.
        </p>
        <button
          onClick={login}
          className="bg-sky-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-sky-500 transition-colors cursor-pointer"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Generation History</h2>
      {projects.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">
          <p className="text-slate-600 dark:text-slate-300">No history found.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl divide-y divide-slate-200/70 dark:divide-[#3F3F46]">
          {projects.map((proj, i) => (
            <div
              key={proj.id || i}
              onClick={() => onLoad(proj)}
              className="flex items-center justify-between p-5 hover:bg-slate-50 dark:hover:bg-[#1F1F24] transition-colors cursor-pointer gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <History className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                    {proj.script?.substring(0, 60)}...
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                    {proj.scenes?.length || 0} Scenes · {proj.visualStyle || "Realistic"} ·{" "}
                    {proj.createdAt ? new Date(proj.createdAt.seconds * 1000).toLocaleDateString() : "Just now"}
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 border border-slate-200 dark:border-[#3F3F46] text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0">
                Load
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfileView({
  user,
  login,
  logout,
  projectsCount,
}: {
  user: any;
  login: () => void;
  logout: () => void;
  projectsCount: number;
}) {
  if (!user) {
    return (
      <div className="space-y-6 max-w-2xl text-center py-20 mx-auto">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in to your account</h2>
        <p className="text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          Create an account or sign in to sync your multi-style projects across devices.
        </p>
        <button
          onClick={login}
          className="bg-sky-600 hover:bg-sky-500 text-white font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Profile</h2>
      <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row items-center gap-6 border-b border-slate-200/80 dark:border-[#3F3F46]">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "User avatar"}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-[#3F3F46]"
            />
          ) : (
            <div className="w-20 h-20 bg-sky-600 rounded-xl flex items-center justify-center">
              <UserCircle2 className="w-10 h-10 text-white" />
            </div>
          )}
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {user.displayName || "SceneForge Creator"}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <p className="text-xs font-mono tabular-nums text-sky-600 dark:text-sky-400 mt-1">
              {projectsCount} Projects Saved
            </p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-xs font-semibold rounded-lg text-red-600 dark:text-red-400 flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({
  settings,
  toggleSetting,
  handleResetSettings,
  theme,
  setTheme,
}: {
  settings: StudioSettings;
  toggleSetting: (key: keyof StudioSettings) => void;
  handleResetSettings: () => void;
  theme: string;
  setTheme: (t: string) => void;
}) {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SettingsIcon className="w-6 h-6 text-sky-600 dark:text-sky-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Settings</h2>
        </div>
        <button
          onClick={handleResetSettings}
          className="px-4 py-2 border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#18181B] text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-[#27272A] cursor-pointer"
        >
          Reset Rules
        </button>
      </div>

      <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Appearance
          </h3>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#111113] border border-slate-200/80 dark:border-[#3F3F46]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Theme Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch between light and dark studio workspace
                </p>
              </div>
            </div>
            <div className="flex bg-slate-200 dark:bg-[#18181B] border border-slate-300 dark:border-[#3F3F46] rounded-lg p-1">
              <button
                onClick={() => setTheme("light")}
                className={`px-3 py-1 text-xs font-semibold rounded cursor-pointer ${
                  theme === "light"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                Light
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`px-3 py-1 text-xs font-semibold rounded cursor-pointer ${
                  theme === "dark"
                    ? "bg-[#27272A] text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                Dark
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200/80 dark:border-[#3F3F46] pt-6 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Generation Pipeline Rules
          </h3>
          <SettingToggleRow
            icon={Sparkles}
            title="Multi-Character Auto Casting"
            desc="Automatically extract all characters in your script instead of one fixed default"
            active={settings.dynamicCharacter}
            onClick={() => toggleSetting("dynamicCharacter")}
          />
          <SettingToggleRow
            icon={UserCircle2}
            title="Strict Cast DNA Lock"
            desc="Keep wardrobe, hair, and accessories identical across scenes"
            active={settings.characterConsistency}
            onClick={() => toggleSetting("characterConsistency")}
          />
          <SettingToggleRow
            icon={LayoutList}
            title="Beat-by-Beat Auto Scene Detection"
            desc="Split each distinct visual action or tip into its own dedicated clip"
            active={settings.autoSceneDetection}
            onClick={() => toggleSetting("autoSceneDetection")}
          />
          <SettingToggleRow
            icon={Volume2}
            title="Dialogue & Lip-Sync Cues"
            desc="Enable speaking poses and lip-sync cues for Veo 3.1 & Kling (off = silent B-roll)"
            active={settings.lipSync}
            onClick={() => toggleSetting("lipSync")}
          />
          <SettingToggleRow
            icon={Type}
            title="Hinglish On-Screen Text Cues"
            desc="Suggest concise on-screen hook captions inside storyboard notes"
            active={settings.hinglishText}
            onClick={() => toggleSetting("hinglishText")}
          />
        </div>
      </div>
    </div>
  );
}

function SettingToggleRow({ icon: Icon, title, desc, active, onClick }: any) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#111113] border border-slate-200/80 dark:border-[#3F3F46] hover:border-sky-400 transition-colors cursor-pointer text-left gap-4"
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`p-2 rounded-lg shrink-0 ${
            active
              ? "bg-sky-100 text-sky-700 dark:bg-sky-600/20 dark:text-sky-400"
              : "bg-slate-200 text-slate-600 dark:bg-[#27272A] dark:text-slate-300"
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
        </div>
      </div>
      <div
        className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
          active ? "bg-sky-600" : "bg-slate-300 dark:bg-[#27272A]"
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white transition-transform ${
            active ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </div>
    </button>
  );
}
