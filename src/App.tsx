import React, { useState, useEffect } from "react";
import {
  Loader2,
  Sparkles,
  Wand2,
  UserCircle2,
  Video,
  LayoutList,
  LayoutDashboard,
  FolderOpen,
  Users,
  History,
  Settings as SettingsIcon,
  Plus,
  CheckCircle2,
  FileText,
  Files,
  Menu,
  Moon,
  Sun,
  User,
  BrainCircuit,
  AlertTriangle,
  CheckCircle,
  Download,
  Clapperboard,
} from "lucide-react";
import { useAuth } from "./lib/AuthContext";
import { db, handleFirestoreError, OperationType } from "./lib/firebase";
import { collection, addDoc, getDocs, serverTimestamp, query, where } from "firebase/firestore";
import {
  AspectRatio,
  CharacterProfile,
  SceneCountOption,
  SceneItem,
  StudioSettings,
  TargetPlatform,
  VisualStyle,
} from "./types/sceneforge";
import { StudioControls } from "./components/StudioControls";
import { SceneCard } from "./components/SceneCard";
import { CharacterModal } from "./components/CharacterModal";
import {
  AIDirectorReportView,
  CharactersView,
  HistoryView,
  ProfileView,
  ProjectsView,
  PromptBattleView,
  SettingsView,
} from "./components/SecondaryViews";

const LOADING_STEPS = [
  {
    title: "Splitting Script Beat-by-Beat",
    desc: "Mapping each hook, key point, and visual transition into distinct shot beats.",
  },
  {
    title: "Casting Multi-Character DNA",
    desc: "Extracting recurring cast traits, wardrobe, and accessories for visual continuity.",
  },
  {
    title: "Applying Visual Medium & Lens Style",
    desc: "Locking lighting, textures, and framing to your selected style (Realistic, Anime, 2D, or 3D).",
  },
  {
    title: "Scoring Emotion & Audio / SFX Cues",
    desc: "Generating synchronized soundscapes, dialogue beats, and camera motion arcs.",
  },
  {
    title: "Compiling Platform-Native Video Prompts",
    desc: "Tailoring syntax for Veo 3.1, Sora 2, Kling 2.6/3.0, or Runway Gen-4.5.",
  },
  {
    title: "Running Style-Matched Prompt Battles",
    desc: "Evaluating 3 directorial contenders per scene and validating continuity.",
  },
];

const LOADING_TIPS = [
  "Set Scene Count to a specific number (e.g., 6 or 8 Scenes) when matching a fixed 30s or 60s edit timeline.",
  "Switch Visual Style between Realistic Cinematic, Anime, 2D Vector, and 3D Stylized—no 3D bias unless you choose it.",
  "Pin custom cast members via 'Add Cast' before generating to keep the exact same people across multiple scripts.",
  "Google Veo 3.1 & Kling 2.6/3.0 use the generated Audio / SFX Cue directly for synchronized sound and dialogue.",
  "Click 'Edit' on any scene card to fine-tune its video prompt before exporting your TXT, JSON, or CSV shot list.",
];

const CUSTOM_CAST_STORAGE_KEY = "sceneforge_custom_cast_v1";

const getSceneBundleText = (scene: SceneItem, sIdx: number) => {
  const cast = scene.charactersInScene?.length ? scene.charactersInScene.join(", ") : "Auto";
  return `=== SCENEFORGE PRODUCTION REPORT (SCENE ${sIdx + 1}) ===

[SCRIPT BEAT]
"${scene.sceneBreakdown || ""}"

[SHOT METADATA]
* Est. Duration: ~${scene.durationSeconds || 5}s
* Cast: ${cast}
* Emotion: ${scene.emotion || "Neutral"}
* Camera: ${scene.camera || "Eye-level"}
* Lighting: ${scene.lighting || "Natural light"}
* Audio / SFX Cue: ${scene.audioCue || "Ambient sound"}

[STORYBOARD FRAME]
${scene.storyboard || "N/A"}

[PLATFORM VIDEO PROMPT]
${scene.veoExportPrompt || scene.prompt || ""}

[TECHNICAL PROMPT]
${scene.prompt || ""}
`;
};

export default function App() {
  const { user, login, logout } = useAuth();

  const [script, setScript] = useState("");
  const [visualStyle, setVisualStyle] = useState<VisualStyle>("Realistic Cinematic");
  const [customStyleNote, setCustomStyleNote] = useState("");
  const [sceneCountMode, setSceneCountMode] = useState<SceneCountOption>("auto");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [audience, setAudience] = useState("YouTube");
  const [targetPlatform, setTargetPlatform] = useState<TargetPlatform>("Google Veo 3.1");
  const [promptLanguage, setPromptLanguage] = useState("English");
  const [directorStyle, setDirectorStyle] = useState("Educational");

  const [scenes, setScenes] = useState<SceneItem[]>([]);
  const [extractedCharacter, setExtractedCharacter] = useState<CharacterProfile | null>(null);
  const [extractedCast, setExtractedCast] = useState<CharacterProfile[]>([]);
  const [qualityScore, setQualityScore] = useState<{ score: number; issues: string[] } | null>(null);
  const [viralOptimizer, setViralOptimizer] = useState<{
    hookStrength: string;
    retentionPotential: string;
    visualVariety: string;
    suggestions: string[];
  } | null>(null);
  const [narrativeArc, setNarrativeArc] = useState<any>(null);
  const [stressTest, setStressTest] = useState<
    { sceneNumber: number; potentialIssue: string; autoFix: string }[] | null
  >(null);

  const [customCast, setCustomCast] = useState<CharacterProfile[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_CAST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pinnedCastIds, setPinnedCastIds] = useState<string[]>([]);
  const [showCastModal, setShowCastModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [loadingTipIndex, setLoadingTipIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | string | null>(null);

  const [currentScenePage, setCurrentScenePage] = useState(1);
  const scenesPerPage = 6;
  const indexOfLastScene = currentScenePage * scenesPerPage;
  const indexOfFirstScene = indexOfLastScene - scenesPerPage;
  const currentScenes = scenes.slice(indexOfFirstScene, indexOfLastScene);
  const totalPages = Math.ceil(scenes.length / scenesPerPage);
  const [allCopied, setAllCopied] = useState(false);

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const [theme, setTheme] = useState("light");

  const [settings, setSettings] = useState<StudioSettings>({
    characterConsistency: true,
    hinglishText: true,
    lipSync: false,
    veoOptimized: true,
    autoSceneDetection: true,
    dynamicCharacter: true,
  });

  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_CAST_STORAGE_KEY, JSON.stringify(customCast));
    } catch {
      // Ignore storage quota issues
    }
  }, [customCast]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    if (user && (activeTab === "Projects" || activeTab === "History")) {
      fetchProjects();
    }
  }, [user, activeTab]);

  useEffect(() => {
    let stepInterval: any;
    let tipInterval: any;
    if (loading) {
      setLoadingStep(0);
      setLoadingTipIndex(Math.floor(Math.random() * LOADING_TIPS.length));

      stepInterval = setInterval(() => {
        setLoadingStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
      }, 2400);

      tipInterval = setInterval(() => {
        setLoadingTipIndex((prev) => (prev + 1) % LOADING_TIPS.length);
      }, 5000);
    } else {
      setLoadingStep(0);
    }
    return () => {
      clearInterval(stepInterval);
      clearInterval(tipInterval);
    };
  }, [loading]);

  const fetchProjects = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, "projects"), where("ownerId", "==", user.uid));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setProjects(fetched);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, "projects");
    }
  };

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), type === "error" ? 7000 : 3000);
  };

  const handleLogin = async () => {
    try {
      await login();
      showToast("Signed in successfully!");
    } catch (err: any) {
      const code = err?.code || "";
      const host = typeof window !== "undefined" ? window.location.hostname : "this domain";
      let msg = err?.message || "Google Sign-In failed.";
      if (code === "auth/unauthorized-domain") {
        msg = `Sign-in blocked: add "${host}" to Firebase Console > Authentication > Settings > Authorized domains.`;
      } else if (code === "auth/popup-blocked") {
        msg = "Pop-up blocked by your browser. Please allow pop-ups and try again.";
      } else if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        msg = "Sign-in pop-up was closed before completing.";
      }
      setError(msg);
      showToast(msg, "error");
    }
  };

  const handleAudienceChange = (nextAudience: string) => {
    setAudience(nextAudience);
    if (nextAudience === "Instagram Reel") {
      setAspectRatio("9:16");
    } else if (nextAudience === "YouTube" && aspectRatio === "9:16") {
      setAspectRatio("16:9");
    }
  };

  const handleTogglePinCast = (id: string) => {
    setPinnedCastIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveCustomCharacter = (char: CharacterProfile) => {
    setCustomCast((prev) => {
      const exists = prev.some((c) => c.id.toLowerCase() === char.id.toLowerCase());
      if (exists) {
        return prev.map((c) => (c.id.toLowerCase() === char.id.toLowerCase() ? char : c));
      }
      return [...prev, char];
    });
    setPinnedCastIds((prev) => (prev.includes(char.id) ? prev : [...prev, char.id]));
    showToast(`Saved & pinned "${char.id}" to active cast.`);
  };

  const handleDeleteCustomCharacter = (id: string) => {
    setCustomCast((prev) => prev.filter((c) => c.id !== id));
    setPinnedCastIds((prev) => prev.filter((item) => item !== id));
    showToast(`Removed "${id}" from custom cast.`);
  };

  const handleUpdateScene = (idx: number, updated: Partial<SceneItem>) => {
    setScenes((prev) => prev.map((s, i) => (i === idx ? { ...s, ...updated } : s)));
    showToast(`Updated Scene ${idx + 1}.`);
  };

  const handleLoadProject = (proj: any) => {
    setScript(proj.script || "");
    setVisualStyle((proj.visualStyle as VisualStyle) || "Realistic Cinematic");
    setAspectRatio((proj.aspectRatio as AspectRatio) || "16:9");
    setSceneCountMode((proj.sceneCountMode as SceneCountOption) || "auto");
    setAudience(proj.audience || "YouTube");
    setTargetPlatform((proj.targetPlatform as TargetPlatform) || "Google Veo 3.1");
    setPromptLanguage(proj.promptLanguage || "English");
    setDirectorStyle(proj.directorStyle || "Educational");
    setScenes(proj.scenes || []);
    const cast: CharacterProfile[] =
      Array.isArray(proj.characters) && proj.characters.length > 0
        ? proj.characters
        : proj.character
        ? [proj.character]
        : [];
    setExtractedCast(cast);
    setExtractedCharacter(proj.character || cast[0] || null);
    setQualityScore(proj.qualityScore || null);
    setViralOptimizer(proj.viralOptimizer || null);
    setNarrativeArc(proj.narrativeArc || null);
    setStressTest(proj.stressTest || null);
    setCurrentScenePage(1);
    setActiveTab("Dashboard");
  };

  const handleResetSettings = () => {
    setSettings({
      characterConsistency: true,
      hinglishText: true,
      lipSync: false,
      veoOptimized: true,
      autoSceneDetection: true,
      dynamicCharacter: true,
    });
    showToast("Settings reset to default.");
  };

  const handleNewProject = () => {
    setScript("");
    setScenes([]);
    setExtractedCharacter(null);
    setExtractedCast([]);
    setQualityScore(null);
    setViralOptimizer(null);
    setNarrativeArc(null);
    setStressTest(null);
    setError(null);
    setCurrentScenePage(1);
    setActiveTab("Dashboard");
    showToast("Started new project.");
  };

  const toggleSetting = (key: keyof StudioSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerate = async () => {
    if (!script.trim()) return;

    setLoading(true);
    setError(null);
    setScenes([]);
    setExtractedCharacter(null);
    setExtractedCast([]);
    setQualityScore(null);
    setViralOptimizer(null);
    setNarrativeArc(null);
    setStressTest(null);
    setCurrentScenePage(1);

    const pinnedCast = customCast.filter((c) => pinnedCastIds.includes(c.id));

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
        }),
      });

      const rawText = await response.text();
      let data: any;
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          response.ok
            ? "Invalid response format from server."
            : `Server error (${response.status}). Please ensure the API endpoint is deployed and reachable.`
        );
      }

      if (!response.ok || data?.error) {
        throw new Error(data?.error || "Failed to generate prompts.");
      }

      const generatedScenes: SceneItem[] = data.scenes || [];
      const castList: CharacterProfile[] =
        Array.isArray(data.characters) && data.characters.length > 0
          ? data.characters
          : data.character
          ? [data.character]
          : [];

      setScenes(generatedScenes);
      setExtractedCast(castList);
      setExtractedCharacter(data.character || castList[0] || null);
      setQualityScore(data.qualityScore || null);
      setViralOptimizer(data.viralOptimizer || null);
      setNarrativeArc(data.narrativeArc || null);
      setStressTest(data.stressTest || null);

      if (user) {
        try {
          const projectData: any = {
            ownerId: user.uid,
            script,
            visualStyle,
            aspectRatio,
            sceneCountMode: String(sceneCountMode),
            audience,
            targetPlatform,
            promptLanguage,
            directorStyle,
            scenes: generatedScenes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (data.character || castList[0]) projectData.character = data.character || castList[0];
          if (castList.length > 0) projectData.characters = castList.slice(0, 10);
          if (data.qualityScore) projectData.qualityScore = data.qualityScore;
          if (data.viralOptimizer) projectData.viralOptimizer = data.viralOptimizer;
          if (data.narrativeArc) projectData.narrativeArc = data.narrativeArc;
          if (data.stressTest) projectData.stressTest = data.stressTest;

          await addDoc(collection(db, "projects"), projectData);
          fetchProjects();
          showToast(`Generated ${generatedScenes.length} scenes & saved to your account!`);
        } catch (dbErr) {
          console.error("Failed to save project to db:", dbErr);
        }
      } else {
        showToast(`Generated ${generatedScenes.length} scenes in ${visualStyle} style!`);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, index: number | string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyAll = () => {
    const all = scenes
      .map(
        (s, i) =>
          `Scene ${i + 1} (~${s.durationSeconds || 5}s)\nBeat: ${s.sceneBreakdown}\nAudio/SFX: ${s.audioCue || "N/A"}\nVideo Prompt:\n${s.veoExportPrompt || s.prompt}`
      )
      .join("\n\n---\n\n");
    navigator.clipboard.writeText(all);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
  };

  const handleExportCSV = () => {
    const escapeCsv = (val: string) => `"${String(val || "").replace(/"/g, '""')}"`;
    const headers = [
      "Scene",
      "DurationSec",
      "Cast",
      "ScriptBeat",
      "Emotion",
      "Camera",
      "Lighting",
      "AudioSFX",
      "PlatformPrompt",
      "TechnicalPrompt",
    ];
    const rows = scenes.map((s, i) =>
      [
        i + 1,
        s.durationSeconds || 5,
        escapeCsv((s.charactersInScene || []).join(", ")),
        escapeCsv(s.sceneBreakdown),
        escapeCsv(s.emotion),
        escapeCsv(s.camera),
        escapeCsv(s.lighting),
        escapeCsv(s.audioCue || ""),
        escapeCsv(s.veoExportPrompt || s.prompt),
        escapeCsv(s.prompt),
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sceneforge-shotlist.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalEstimatedSeconds = scenes.reduce(
    (sum, s) => sum + (Number(s.durationSeconds) || 5),
    0
  );

  return (
    <div className="h-[100dvh] w-full bg-slate-50 dark:bg-[#111113] text-slate-900 dark:text-slate-50 flex font-sans overflow-hidden transition-colors">
      {/* Immersive Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 md:p-6 text-white">
          <div className="max-w-lg w-full bg-slate-900/95 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 text-center shadow-2xl">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-sky-400">
                {visualStyle} · {targetPlatform} · {aspectRatio}
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                SceneForge AI Engine
              </h2>
              <p className="text-xs md:text-sm text-slate-400">
                Architecting beat-by-beat scenes, multi-character DNA, and platform prompts.
              </p>
            </div>

            <div className="space-y-2.5 max-w-md mx-auto">
              <div className="flex justify-between items-center text-xs text-slate-400 font-mono tabular-nums">
                <span>
                  Step {loadingStep + 1} of {LOADING_STEPS.length}
                </span>
                <span className="text-sky-400 font-semibold">
                  {Math.round(((loadingStep + 1) / LOADING_STEPS.length) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all duration-500 rounded-full"
                  style={{ width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%` }}
                />
              </div>
              <div className="pt-3 min-h-[76px]">
                <h4 className="text-base font-bold text-white">
                  {LOADING_STEPS[loadingStep].title}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  {LOADING_STEPS[loadingStep].desc}
                </p>
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-left">
              <p className="text-[11px] font-mono uppercase tracking-wider text-sky-400 mb-1">
                Production Tip
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                {LOADING_TIPS[loadingTipIndex]}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`w-[250px] bg-white dark:bg-[#111113] border-r border-slate-200/80 dark:border-[#3F3F46] flex flex-col shrink-0 overflow-y-auto hide-scrollbar z-50 transition-all duration-200 fixed md:relative h-full ${
          isMobileMenuOpen ? "left-0 shadow-2xl" : "-left-full md:left-0"
        }`}
      >
        <div
          onClick={() => {
            setActiveTab("Dashboard");
            setIsMobileMenuOpen(false);
          }}
          className="h-20 shrink-0 flex items-center px-6 gap-3.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-slate-900 dark:text-white text-[15px] tracking-tight leading-tight">
            SceneForge AI
            <br />
            <span className="text-xs text-sky-600 dark:text-sky-400 font-medium">
              Multi-Style Video Studio
            </span>
          </span>
        </div>

        <div className="px-5 py-2">
          <button
            onClick={handleNewProject}
            className="w-full bg-sky-600 hover:bg-sky-500 text-white rounded-lg py-2.5 flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <SidebarItem
            icon={LayoutDashboard}
            label="Dashboard"
            active={activeTab === "Dashboard"}
            onClick={() => {
              setActiveTab("Dashboard");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={FolderOpen}
            label="Projects"
            active={activeTab === "Projects"}
            onClick={() => {
              setActiveTab("Projects");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={FileText}
            label="Director Report"
            active={activeTab === "Templates"}
            onClick={() => {
              setActiveTab("Templates");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={Users}
            label="Cast Library"
            active={activeTab === "Characters"}
            onClick={() => {
              setActiveTab("Characters");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={Clapperboard}
            label="Prompt Battle"
            active={activeTab === "PromptBattle"}
            onClick={() => {
              setActiveTab("PromptBattle");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={History}
            label="History"
            active={activeTab === "History"}
            onClick={() => {
              setActiveTab("History");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={User}
            label="Profile"
            active={activeTab === "Profile"}
            onClick={() => {
              setActiveTab("Profile");
              setIsMobileMenuOpen(false);
            }}
          />
          <SidebarItem
            icon={SettingsIcon}
            label="Settings"
            active={activeTab === "Settings"}
            onClick={() => {
              setActiveTab("Settings");
              setIsMobileMenuOpen(false);
            }}
          />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="flex-1 overflow-y-auto px-6 md:px-8 pt-7 pb-10 w-full">
          <div className="max-w-[1400px] mx-auto space-y-7">
            {/* Top Bar */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-[#3F3F46]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="md:hidden p-2 -ml-2 text-slate-800 dark:text-slate-200"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <div>
                  <h1
                    className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight cursor-pointer"
                    onClick={() => setActiveTab("Dashboard")}
                  >
                    SceneForge AI
                  </h1>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                    Beat-by-beat script breakdown · Realistic, Anime, 2D &amp; 3D · Veo 3.1, Sora 2, Kling &amp; Runway Gen-4.5
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#18181B] hover:bg-slate-100 dark:hover:bg-[#27272A] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  title="Toggle Theme"
                >
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                {user ? (
                  <button
                    onClick={() => setActiveTab("Profile")}
                    className="w-10 h-10 rounded-lg bg-sky-600 text-white flex items-center justify-center hover:bg-sky-500 transition-colors shrink-0 overflow-hidden cursor-pointer"
                    title={user.displayName || "Profile"}
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Profile"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="w-5 h-5" />
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleLogin}
                    className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                )}
              </div>
            </header>

            {activeTab === "Projects" && (
              <ProjectsView
                projects={projects}
                user={user}
                login={handleLogin}
                onLoad={handleLoadProject}
              />
            )}
            {activeTab === "Templates" && (
              <AIDirectorReportView
                project={{
                  narrativeArc,
                  qualityScore,
                  character: extractedCharacter,
                  characters: extractedCast,
                  stressTest,
                  directorStyle,
                  targetPlatform,
                  visualStyle,
                  createdAt: { seconds: Date.now() / 1000 },
                }}
              />
            )}
            {activeTab === "Characters" && (
              <CharactersView
                characters={extractedCast}
                customCast={customCast}
                pinnedCastIds={pinnedCastIds}
                onTogglePinCast={handleTogglePinCast}
                onAddCharacter={() => setShowCastModal(true)}
                onDeleteCustomCharacter={handleDeleteCustomCharacter}
              />
            )}
            {activeTab === "PromptBattle" && <PromptBattleView project={{ scenes }} />}
            {activeTab === "History" && (
              <HistoryView
                projects={projects}
                user={user}
                login={handleLogin}
                onLoad={handleLoadProject}
              />
            )}
            {activeTab === "Settings" && (
              <SettingsView
                settings={settings}
                toggleSetting={toggleSetting}
                handleResetSettings={handleResetSettings}
                theme={theme}
                setTheme={setTheme}
              />
            )}
            {activeTab === "Profile" && (
              <ProfileView
                user={user}
                login={handleLogin}
                logout={logout}
                projectsCount={projects.length}
              />
            )}

            {activeTab === "Dashboard" && (
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_350px] gap-6">
                {/* Left Column */}
                <div className="flex flex-col gap-6">
                  <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl flex flex-col overflow-hidden">
                    <StudioControls
                      visualStyle={visualStyle}
                      setVisualStyle={setVisualStyle}
                      customStyleNote={customStyleNote}
                      setCustomStyleNote={setCustomStyleNote}
                      sceneCountMode={sceneCountMode}
                      setSceneCountMode={setSceneCountMode}
                      targetPlatform={targetPlatform}
                      setTargetPlatform={setTargetPlatform}
                      aspectRatio={aspectRatio}
                      setAspectRatio={setAspectRatio}
                      directorStyle={directorStyle}
                      setDirectorStyle={setDirectorStyle}
                      audience={audience}
                      onAudienceChange={handleAudienceChange}
                      promptLanguage={promptLanguage}
                      setPromptLanguage={setPromptLanguage}
                      customCast={customCast}
                      pinnedCastIds={pinnedCastIds}
                      onTogglePinCast={handleTogglePinCast}
                      onOpenAddCast={() => setShowCastModal(true)}
                    />

                    <div className="p-6 md:p-8 flex-1 flex flex-col">
                      <textarea
                        value={script}
                        onChange={(e) => setScript(e.target.value)}
                        placeholder={
                          "Paste your script here (Hindi, Hinglish, or English)...\n\nSceneForge will split every beat into dedicated scenes—or match the exact Scene Count you select above."
                        }
                        className="w-full flex-1 bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none text-[15px] leading-relaxed min-h-[240px]"
                        spellCheck={false}
                      />

                      <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-[#3F3F46]/60 space-y-4">
                        <div className="flex flex-wrap justify-between items-center gap-3">
                          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {script.length} / 10000 chars · {visualStyle} ·{" "}
                            {sceneCountMode === "auto" ? "Auto Beat Split" : `${sceneCountMode} Scenes`}
                          </span>
                          {error && (
                            <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                              {error}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={handleGenerate}
                          disabled={loading || !script.trim()}
                          className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Architecting Scenes...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-5 h-5" />
                              <span>Generate Scene Prompts</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Generated Output */}
                  {scenes.length > 0 && (
                    <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl flex flex-col overflow-hidden">
                      <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 dark:bg-[#18181B] border-b border-slate-200/80 dark:border-[#3F3F46]">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-md bg-sky-600 flex items-center justify-center text-xs font-mono font-bold text-white tabular-nums shrink-0">
                            2
                          </div>
                          <div>
                            <h2 className="font-semibold text-slate-900 dark:text-white">
                              Generated Scene Prompts
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              {scenes.length} Scenes · ~{totalEstimatedSeconds}s total · {visualStyle} · {targetPlatform}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => {
                              const all = scenes
                                .map(
                                  (s, i) =>
                                    `Scene ${i + 1} (~${s.durationSeconds || 5}s)\nBeat: ${s.sceneBreakdown}\nAudio: ${s.audioCue || "N/A"}\nVideo Prompt:\n${s.veoExportPrompt || s.prompt}`
                                )
                                .join("\n\n");
                              const blob = new Blob([all], { type: "text/plain" });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = "scene-prompts-export.txt";
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#27272A] dark:hover:bg-[#323236] text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5 text-sky-500" />
                            <span>TXT</span>
                          </button>

                          <button
                            onClick={handleExportCSV}
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#27272A] dark:hover:bg-[#323236] text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5 text-sky-500" />
                            <span>CSV Shot List</span>
                          </button>

                          <button
                            onClick={() => {
                              const dataStr = JSON.stringify(
                                {
                                  script,
                                  visualStyle,
                                  aspectRatio,
                                  audience,
                                  targetPlatform,
                                  promptLanguage,
                                  directorStyle,
                                  narrativeArc,
                                  cast: extractedCast,
                                  scenes,
                                },
                                null,
                                2
                              );
                              const blob = new Blob([dataStr], { type: "application/json" });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = "scene-prompts-export.json";
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-[#27272A] dark:hover:bg-[#323236] text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5 text-sky-500" />
                            <span>JSON</span>
                          </button>

                          <button
                            onClick={handleCopyAll}
                            className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {allCopied ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Copied All</span>
                              </>
                            ) : (
                              <>
                                <Files className="w-3.5 h-3.5" />
                                <span>Copy All</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="p-6 space-y-6">
                        {currentScenes.map((scene, i) => {
                          const idx = indexOfFirstScene + i;
                          return (
                            <div key={idx}>
                              <SceneCard
                                scene={scene}
                                idx={idx}
                                copiedIndex={copiedIndex}
                                onCopy={handleCopy}
                                onUpdateScene={handleUpdateScene}
                                getBundleText={getSceneBundleText}
                              />
                            </div>
                          );
                        })}

                        {totalPages > 1 && (
                          <div className="flex items-center justify-between border border-slate-200/80 dark:border-[#3F3F46] rounded-xl px-5 py-4">
                            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                              Showing {indexOfFirstScene + 1}–{Math.min(indexOfLastScene, scenes.length)} of{" "}
                              {scenes.length}
                            </span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setCurrentScenePage((p) => Math.max(1, p - 1))}
                                disabled={currentScenePage === 1}
                                className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-[#27272A] text-slate-700 dark:text-slate-200 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                              >
                                Previous
                              </button>
                              <button
                                onClick={() => setCurrentScenePage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentScenePage === totalPages}
                                className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-[#27272A] text-slate-700 dark:text-slate-200 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                              >
                                Next
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Rail */}
                <div className="flex flex-col gap-6">
                  {/* Production Overview */}
                  <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6">
                    <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
                      <LayoutList className="w-4 h-4 text-sky-500" /> Production Overview
                    </h3>
                    <div className="space-y-3 text-sm tabular-nums">
                      <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#3F3F46]/50 pb-2.5">
                        <span className="text-slate-600 dark:text-slate-300">Visual Style</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{visualStyle}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#3F3F46]/50 pb-2.5">
                        <span className="text-slate-600 dark:text-slate-300">Scenes Generated</span>
                        <span className="font-bold font-mono text-slate-900 dark:text-white">
                          {scenes.length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#3F3F46]/50 pb-2.5">
                        <span className="text-slate-600 dark:text-slate-300">Active Cast</span>
                        <span className="font-bold font-mono text-slate-900 dark:text-white">
                          {extractedCast.length || pinnedCastIds.length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-100 dark:border-[#3F3F46]/50 pb-2.5">
                        <span className="text-slate-600 dark:text-slate-300">Est. Runtime</span>
                        <span className="font-bold font-mono text-slate-900 dark:text-white">
                          {scenes.length ? `~${totalEstimatedSeconds}s` : "0s"}
                        </span>
                      </div>
                      {qualityScore && (
                        <div className="flex justify-between items-center pt-0.5">
                          <span className="text-slate-600 dark:text-slate-300">Prompt Quality</span>
                          <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                            {qualityScore.score}/100
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Multi-Character Cast Panel */}
                  <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <Users className="w-4 h-4 text-sky-500" /> Cast DNA ({extractedCast.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("Characters")}
                        className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        Manage Cast
                      </button>
                    </div>

                    {extractedCast.length > 0 ? (
                      <div className="space-y-3">
                        {extractedCast.map((char, i) => (
                          <div
                            key={`${char.id}-${i}`}
                            className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#111113] border border-slate-200/80 dark:border-[#3F3F46] space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {char.id}
                              </span>
                              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                                {char.role || "Cast"} · {char.age}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {char.skinTone} · {char.hair} · {char.outfit}
                              {char.accessories && char.accessories !== "None"
                                ? ` · ${char.accessories}`
                                : ""}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {pinnedCastIds.length > 0
                          ? `${pinnedCastIds.length} pinned cast member(s) ready for generation.`
                          : "Dynamic multi-character casting enabled. AI will extract every recurring character from your script."}
                      </p>
                    )}
                  </div>

                  {/* Narrative Arc Summary */}
                  {narrativeArc && (
                    <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6 space-y-4">
                      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4 text-indigo-500" /> AI Director Insights
                      </h3>
                      <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Narrative Arc</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                          {narrativeArc.arcType}
                        </p>
                      </div>
                      {narrativeArc.emotionCurve?.length > 0 && (
                        <div>
                          <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                            Emotion Curve
                          </span>
                          <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                            {narrativeArc.emotionCurve.join(" → ")}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Viral Optimizer */}
                  {viralOptimizer && (
                    <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6 space-y-3">
                      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <Video className="w-4 h-4 text-emerald-500" /> Retention &amp; Hook
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-mono">
                        Hook: {viralOptimizer.hookStrength} · Retention: {viralOptimizer.retentionPotential} · Variety: {viralOptimizer.visualVariety}
                      </p>
                      {viralOptimizer.suggestions?.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                          {viralOptimizer.suggestions.map((sug, i) => (
                            <li key={i}>{sug}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Stress Test */}
                  {stressTest && stressTest.length > 0 && (
                    <div className="bg-white dark:bg-[#18181B] border border-slate-200/80 dark:border-[#3F3F46] rounded-2xl p-6 space-y-3">
                      <h3 className="text-xs uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> Continuity Checks
                      </h3>
                      <div className="space-y-3">
                        {stressTest.map((test, i) => (
                          <div key={i} className="text-xs space-y-1 border-b border-slate-100 dark:border-[#3F3F46]/50 pb-2.5 last:border-none last:pb-0">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              Scene {test.sceneNumber}: {test.potentialIssue}
                            </p>
                            <p className="text-emerald-600 dark:text-emerald-400 flex items-start gap-1">
                              <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{test.autoFix}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <CharacterModal
        isOpen={showCastModal}
        onClose={() => setShowCastModal(false)}
        onSave={handleSaveCustomCharacter}
      />

      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 max-w-md bg-white dark:bg-[#18181B] px-5 py-3.5 rounded-xl flex items-center gap-3 shadow-xl border ${
            toastType === "error"
              ? "border-red-500/40 text-red-600 dark:text-red-400"
              : "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {toastType === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
        active
          ? "bg-sky-50 text-sky-700 dark:bg-sky-600/15 dark:text-sky-400 font-semibold"
          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-[#1A1A1E]"
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
