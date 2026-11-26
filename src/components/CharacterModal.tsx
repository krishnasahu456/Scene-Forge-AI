import React, { useState } from "react";
import { UserCircle2, X } from "lucide-react";
import { CharacterProfile } from "../types/sceneforge";

interface CharacterModalProps {
  isOpen: boolean;
  initialCharacter?: CharacterProfile | null;
  onClose: () => void;
  onSave: (character: CharacterProfile) => void;
}

export function CharacterModal({
  isOpen,
  initialCharacter,
  onClose,
  onSave,
}: CharacterModalProps) {
  const [id, setId] = useState(initialCharacter?.id || "");
  const [role, setRole] = useState(initialCharacter?.role || "Lead Presenter");
  const [age, setAge] = useState(initialCharacter?.age || "25-30");
  const [hair, setHair] = useState(initialCharacter?.hair || "Short textured black hair");
  const [outfit, setOutfit] = useState(initialCharacter?.outfit || "Olive jacket over white t-shirt, dark jeans");
  const [skinTone, setSkinTone] = useState(initialCharacter?.skinTone || "Warm medium brown");
  const [accessories, setAccessories] = useState(initialCharacter?.accessories || "None");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim()) return;
    onSave({
      id: id.trim(),
      role: role.trim() || "Cast Member",
      age: age.trim() || "25",
      hair: hair.trim() || "Natural dark hair",
      outfit: outfit.trim() || "Casual everyday wear",
      skinTone: skinTone.trim() || "Natural",
      accessories: accessories.trim() || "None",
      consistencyScore: 100,
      matchedTraits: ["Custom Pinned DNA"],
      isCustom: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#18181B] border border-slate-200 dark:border-[#3F3F46] rounded-2xl max-w-lg w-full p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200 dark:border-[#3F3F46]">
          <div className="flex items-center gap-2.5">
            <UserCircle2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {initialCharacter ? "Edit Cast Character" : "Add Cast Character"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Character Name / ID *
              </label>
              <input
                type="text"
                required
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g., Aarav, Maya, Coach"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Story Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Founder, Friend, Host"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Age Range
              </label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Skin Tone / Complexion
              </label>
              <input
                type="text"
                value={skinTone}
                onChange={(e) => setSkinTone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Hair &amp; Facial Features
            </label>
            <input
              type="text"
              value={hair}
              onChange={(e) => setHair(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Wardrobe / Outfit Lock
            </label>
            <input
              type="text"
              value={outfit}
              onChange={(e) => setOutfit(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Accessories / Props
            </label>
            <input
              type="text"
              value={accessories}
              onChange={(e) => setAccessories(e.target.value)}
              placeholder="e.g., Round glasses, silver watch, headphones"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#3F3F46] bg-white dark:bg-[#111113] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-[#3F3F46]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#27272A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
            >
              Save &amp; Pin Character
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
