import type { User } from 'firebase/auth';
import { LogIn, MessageSquarePlus, PanelLeftClose, Settings, Trash2 } from 'lucide-react';
import type { ChatThread } from '../types/studio';
import { StudioLogo } from './StudioLogo';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: string) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onOpenSettings: () => void;
  saveLabel: string;
}

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function Sidebar({
  isOpen,
  onToggle,
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  user,
  authLoading,
  onSignIn,
  onOpenSettings,
  saveLabel,
}: SidebarProps) {
  if (!isOpen) return null;

  const initials = (user?.displayName || user?.email || 'U').slice(0, 1).toUpperCase();

  return (
    <aside className="w-[260px] shrink-0 h-full flex flex-col bg-white dark:bg-[#191714] border-r border-[#E5E3DC] dark:border-[#2E2B26] transition-colors duration-150">
      <div className="flex items-center justify-between px-4 h-14 border-b border-[#E5E3DC] dark:border-[#2E2B26]">
        <div className="flex items-center gap-2.5 min-w-0">
          <StudioLogo size={28} />
          <span className="font-display font-semibold text-base tracking-tight text-[#1C1B18] dark:text-[#F2EFE9] whitespace-nowrap">
            Vellum AI
          </span>
        </div>
        <button
          type="button"
          onClick={onToggle}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          className="p-2 rounded-lg text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] hover:bg-[#F7F6F2] dark:hover:bg-[#23201C] transition-colors"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={onNewThread}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      <div className="px-4 pb-2 flex items-center justify-between text-xs text-[#6E6B63] dark:text-[#9E9A90]">
        <span>Conversations</span>
        <span className="tabular-nums">{saveLabel}</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-3 space-y-1" aria-label="Saved chats">
        {threads.length === 0 ? (
          <div className="px-3 py-6 text-xs text-[#6E6B63] dark:text-[#9E9A90] leading-relaxed">
            Your conversations auto-save here as soon as you send your first prompt.
          </div>
        ) : (
          threads.map((thread) => {
            const isActive = thread.id === activeThreadId;
            return (
              <div
                key={thread.id}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[#F2F0EA] dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F2EFE9]'
                    : 'text-[#4B4842] dark:text-[#C5C0B6] hover:bg-[#F7F6F2] dark:hover:bg-[#211E1A]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="text-sm font-medium truncate">{thread.title}</div>
                  <div className="text-[11px] text-[#6E6B63] dark:text-[#9E9A90] mt-0.5 tabular-nums truncate">
                    {thread.messageCount} msgs · {formatRelativeTime(thread.updatedAt)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteThread(thread.id)}
                  aria-label={`Delete ${thread.title}`}
                  title="Delete conversation"
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </nav>

      <div className="p-3 border-t border-[#E5E3DC] dark:border-[#2E2B26] space-y-2">
        {user ? (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#F7F6F2] dark:bg-[#23201C]">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Google user avatar'}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] text-xs font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9] truncate">
                {user.displayName || user.email}
              </div>
              <div className="text-[11px] text-[#6E6B63] dark:text-[#9E9A90] truncate">
                Cloud auto-save active
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={authLoading}
            onClick={onSignIn}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#E5E3DC] dark:border-[#2E2B26] bg-[#F7F6F2] dark:bg-[#23201C] text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9] hover:border-[#1F4E43] dark:hover:border-[#4FA892] transition-colors whitespace-nowrap disabled:opacity-50"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{authLoading ? 'Connecting...' : 'Sign in with Google'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6] hover:bg-[#F7F6F2] dark:hover:bg-[#23201C] transition-colors whitespace-nowrap"
        >
          <span className="inline-flex items-center gap-2">
            <Settings className="w-3.5 h-3.5" />
            <span>Settings &amp; Personality</span>
          </span>
        </button>
      </div>
    </aside>
  );
}
