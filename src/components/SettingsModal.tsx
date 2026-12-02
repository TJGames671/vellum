import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogIn, LogOut, Monitor, Moon, Plus, Sun, X } from 'lucide-react';
import { TONE_STYLE_OPTIONS } from '../lib/adaptiveProfile';
import {
  SCHEMA_LIMITS,
  type ResponseLength,
  type ThemeMode,
  type UserPreferences,
} from '../types/studio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  preferences,
  onUpdatePreferences,
  user,
  onSignIn,
  onSignOut,
}: SettingsModalProps) {
  const [newInterest, setNewInterest] = useState('');

  if (!isOpen) return null;

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newInterest.trim().slice(0, SCHEMA_LIMITS.INTEREST_ITEM_MAX);
    if (!cleaned) return;
    if (
      preferences.interests.some((i) => i.toLowerCase() === cleaned.toLowerCase()) ||
      preferences.interests.length >= SCHEMA_LIMITS.INTERESTS_MAX
    ) {
      setNewInterest('');
      return;
    }
    onUpdatePreferences({ interests: [...preferences.interests, cleaned] });
    setNewInterest('');
  };

  const removeInterest = (target: string) => {
    onUpdatePreferences({
      interests: preferences.interests.filter((item) => item !== target),
    });
  };

  const removeLearnedTrait = (target: string) => {
    onUpdatePreferences({
      learnedTraits: preferences.learnedTraits.filter((item) => item !== target),
    });
  };

  const themes: Array<{ id: ThemeMode; label: string; icon: React.ReactNode }> = [
    { id: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'system', label: 'System', icon: <Monitor className="w-3.5 h-3.5" /> },
  ];

  const lengths: Array<{ id: ResponseLength; label: string }> = [
    { id: 'concise', label: 'Concise' },
    { id: 'balanced', label: 'Balanced' },
    { id: 'detailed', label: 'Detailed' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E3DC] dark:border-[#2E2B26]">
          <h2
            id="settings-modal-title"
            className="font-display text-lg font-semibold text-[#1C1B18] dark:text-[#F2EFE9]"
          >
            Studio Settings &amp; Adaptive Memory
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] hover:bg-[#F7F6F2] dark:hover:bg-[#282520] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {/* Appearance */}
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                Appearance
              </h3>
              <p className="text-xs text-[#6E6B63] dark:text-[#9E9A90] mt-0.5">
                Choose between Light Studio, Dark Studio, or follow your operating system.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2F0EA] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26]">
              {themes.map((t) => {
                const active = preferences.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdatePreferences({ theme: t.id })}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#282520] text-[#1C1B18] dark:text-[#F2EFE9] shadow-xs'
                        : 'text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#E5E3DC] dark:border-[#2E2B26]" />

          {/* Personality & Communication */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                Personality &amp; Response Adaptation
              </h3>
              <p className="text-xs text-[#6E6B63] dark:text-[#9E9A90] mt-0.5">
                Vellum adjusts its voice, depth, and examples around these preferences.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                  Your Name
                </span>
                <input
                  type="text"
                  maxLength={120}
                  value={preferences.displayName}
                  onChange={(e) => onUpdatePreferences({ displayName: e.target.value })}
                  placeholder="Optional greeting name"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9] focus:outline-none focus:border-[#1F4E43] dark:focus:border-[#4FA892]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                  Communication Tone
                </span>
                <select
                  value={preferences.toneStyle}
                  onChange={(e) => onUpdatePreferences({ toneStyle: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9] focus:outline-none focus:border-[#1F4E43] dark:focus:border-[#4FA892]"
                >
                  {TONE_STYLE_OPTIONS.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                Response Depth
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2F0EA] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] w-fit">
                {lengths.map((len) => {
                  const active = preferences.responseLength === len.id;
                  return (
                    <button
                      key={len.id}
                      type="button"
                      onClick={() => onUpdatePreferences({ responseLength: len.id })}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#282520] text-[#1C1B18] dark:text-[#F2EFE9] shadow-xs'
                          : 'text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      {len.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <div className="text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9]">
                  Auto-Learn Interests &amp; Style from Chats
                </div>
                <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90]">
                  Automatically extracts topics and preferences as you converse.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.autoAdapt}
                onClick={() => onUpdatePreferences({ autoAdapt: !preferences.autoAdapt })}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                  preferences.autoAdapt
                    ? 'bg-[#1F4E43] dark:bg-[#4FA892]'
                    : 'bg-[#D5D2C9] dark:bg-[#38342E]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white dark:bg-[#141311] transition-transform mt-0.5 ${
                    preferences.autoAdapt ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </section>

          <hr className="border-[#E5E3DC] dark:border-[#2E2B26]" />

          {/* Interests & Learned Traits */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                Your Interests ({preferences.interests.length}/{SCHEMA_LIMITS.INTERESTS_MAX})
              </h3>
            </div>

            <form onSubmit={handleAddInterest} className="flex gap-2">
              <input
                type="text"
                maxLength={SCHEMA_LIMITS.INTEREST_ITEM_MAX}
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                placeholder="Add an interest (e.g., Robotics, Indie Games, Architecture)"
                className="flex-1 px-3 py-2 text-sm rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9] focus:outline-none focus:border-[#1F4E43] dark:focus:border-[#4FA892]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {preferences.interests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => removeInterest(interest)}
                  title="Remove interest"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9] hover:border-[#DC2626] dark:hover:border-[#F87171] transition-colors"
                >
                  <span>{interest}</span>
                  <X className="w-3 h-3 text-[#6E6B63] dark:text-[#9E9A90]" />
                </button>
              ))}
            </div>

            {preferences.learnedTraits.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                    Learned Personality Cues
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdatePreferences({ learnedTraits: [] })}
                    className="text-xs text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-colors"
                  >
                    Clear learned cues
                  </button>
                </div>
                <div className="space-y-1.5">
                  {preferences.learnedTraits.map((trait) => (
                    <div
                      key={trait}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F7F6F2] dark:bg-[#141311] text-xs text-[#4B4842] dark:text-[#C5C0B6]"
                    >
                      <span>{trait}</span>
                      <button
                        type="button"
                        onClick={() => removeLearnedTrait(trait)}
                        aria-label={`Remove cue ${trait}`}
                        className="text-[#6E6B63] hover:text-[#DC2626] dark:hover:text-[#F87171]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <hr className="border-[#E5E3DC] dark:border-[#2E2B26]" />

          {/* Account */}
          <section className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                Google Account &amp; Auto-Save
              </h3>
              <p className="text-xs text-[#6E6B63] dark:text-[#9E9A90] mt-0.5">
                {user
                  ? `Signed in as ${user.email}. Chats and personality memory sync automatically.`
                  : 'Sign in with Google to auto-save conversations and preferences across sessions.'}
              </p>
            </div>
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E3DC] dark:border-[#2E2B26] text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9] hover:bg-[#F7F6F2] dark:hover:bg-[#282520] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in with Google</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
