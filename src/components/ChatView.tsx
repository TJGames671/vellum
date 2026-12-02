import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, ImagePlus, RotateCcw, Square } from 'lucide-react';
import type {
  ChatMessage,
  ChatThread,
  ModelSourceMode,
  UserPreferences,
} from '../types/studio';
import { MarkdownRenderer } from './MarkdownRenderer';
import { StudioLogo } from './StudioLogo';

interface ChatViewProps {
  thread: ChatThread | null;
  preferences: UserPreferences;
  modelMode: ModelSourceMode;
  modelName: string;
  isStreaming: boolean;
  imageMode: boolean;
  onToggleImageMode: () => void;
  errorMessage: string | null;
  onSendMessage: (text: string) => void;
  onStopStreaming: () => void;
  onRegenerateLast: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
}

const STARTER_PROMPTS = [
  {
    title: 'Generate a picture of anything',
    prompt: 'Draw a cozy treehouse library glowing with warm lanterns in a misty forest.',
  },
  {
    title: 'Design a clean HTML, CSS, and JS chat UI',
    prompt: 'Show me how index.html, styles.css, and app.js stream responses smoothly.',
  },
  {
    title: 'Explain a complex topic simply',
    prompt: 'Explain how transformer attention works in simple, intuitive terms.',
  },
  {
    title: 'Help me brainstorm & outline a project',
    prompt: 'Help me brainstorm and outline a modern web project step by step.',
  },
];

export function ChatView({
  thread,
  preferences,
  modelMode,
  modelName,
  isStreaming,
  imageMode,
  onToggleImageMode,
  errorMessage,
  onSendMessage,
  onStopStreaming,
  onRegenerateLast,
  onOpenSettings,
  onOpenGuide,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const messages = thread?.messages ?? [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, messages[messages.length - 1]?.content, messages[messages.length - 1]?.statusText]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isStreaming) return;
      setInput('');
      onSendMessage(trimmed);
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const firstName = preferences.displayName.trim().split(' ')[0];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F7F6F2] dark:bg-[#141311]">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-8 py-8">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 ? (
            <div className="pt-8 sm:pt-14 pb-8 space-y-10">
              <div className="space-y-4">
                <StudioLogo size={48} />
                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1B18] dark:text-[#F2EFE9] text-balance">
                  {firstName ? `Hello, ${firstName}. What are we working on?` : 'What can I help you build today?'}
                </h1>
                <p className="text-[15px] leading-relaxed text-[#6E6B63] dark:text-[#9E9A90] max-w-xl">
                  Ask questions, draft ideas, write code, or explore new topics. Your conversations save automatically and adapt to your style and interests.
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6B63] dark:text-[#9E9A90]">
                  <span>{modelMode === 'external' ? 'Private Server' : modelName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{preferences.toneStyle}</span>
                  {preferences.interests.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Focused on {preferences.interests.slice(0, 3).join(', ')}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="underline underline-offset-4 hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] transition-colors"
                  >
                    Adjust profile
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onOpenGuide}
                    className="underline underline-offset-4 hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] transition-colors"
                  >
                    View build steps
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onSendMessage(item.prompt)}
                    className="text-left p-4 rounded-2xl bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] hover:border-[#1F4E43] dark:hover:border-[#4FA892] transition-colors space-y-1.5"
                  >
                    <div className="text-sm font-medium text-[#1C1B18] dark:text-[#F2EFE9]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90] line-clamp-2 leading-relaxed">
                      {item.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 pb-6">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastAssistant = !isUser && idx === messages.length - 1;

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] sm:max-w-[75%] px-4 py-3 rounded-2xl bg-[#1F4E43] dark:bg-[#275A4E] text-white text-[15px] leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <article key={msg.id} className="flex items-start gap-3.5">
                    <div className="pt-0.5 shrink-0">
                      <StudioLogo size={26} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2.5">
                      {msg.content ? (
                        <MarkdownRenderer content={msg.content} />
                      ) : (
                        <div className="text-sm text-[#6E6B63] dark:text-[#9E9A90]">
                          {msg.statusText || 'Thinking...'}
                        </div>
                      )}

                      {(!isStreaming || !isLastAssistant) && msg.content && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90] tabular-nums">
                            {modelName} · {msg.tokenCount} tokens
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg)}
                              aria-label="Copy response"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] hover:bg-[#ECEAE2] dark:hover:bg-[#23201C] transition-colors"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                            </button>

                            {isLastAssistant && (
                              <button
                                type="button"
                                onClick={onRegenerateLast}
                                aria-label="Regenerate response"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] hover:bg-[#ECEAE2] dark:hover:bg-[#23201C] transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Retry</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {errorMessage && (
            <div className="mt-4 px-4 py-3 rounded-xl bg-[#FEF2F2] dark:bg-[#2A1818] border border-[#FECACA] dark:border-[#5C2828] text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
              {errorMessage}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="px-4 sm:px-8 pb-5 pt-2 bg-gradient-to-t from-[#F7F6F2] via-[#F7F6F2] to-transparent dark:from-[#141311] dark:via-[#141311]">
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl p-2.5 flex items-end gap-2 focus-within:border-[#1F4E43] dark:focus-within:border-[#4FA892] transition-colors"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              imageMode
                ? 'Describe any picture you want to create...'
                : 'Message Vellum (or ask me to draw anything)...'
            }
            aria-label="Prompt input"
            className="flex-1 resize-none bg-transparent px-3 py-2 text-[15px] text-[#1C1B18] dark:text-[#F2EFE9] placeholder:text-[#6E6B63] dark:placeholder:text-[#888378] focus:outline-none max-h-[180px]"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              aria-label="Stop generating"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1C1B18] dark:bg-[#F2EFE9] text-white dark:text-[#141311] hover:opacity-90 transition-opacity shrink-0"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] hover:opacity-90 transition-opacity shrink-0 disabled:opacity-35"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </form>
        <div className="max-w-3xl mx-auto mt-2 flex items-center justify-between gap-2 text-[11px] text-[#6E6B63] dark:text-[#9E9A90] px-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleImageMode}
              aria-pressed={imageMode}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md transition-colors ${
                imageMode
                  ? 'text-[#1F4E43] dark:text-[#66C7B0] bg-[#E8F1EE] dark:bg-[#1C2E29]'
                  : 'text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
              }`}
            >
              <ImagePlus className="w-3 h-3" />
              <span>{imageMode ? 'Image mode on' : 'Image mode'}</span>
            </button>
          </div>
          <span className="hidden sm:inline">Enter to send · Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  );
}
