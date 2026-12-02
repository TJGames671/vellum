import { useState } from 'react';
import { Check, CheckCircle2, Circle, Copy, Download } from 'lucide-react';
import { BUILD_STEPS, STARTER_FILES, type StarterFileSpec } from '../data/starterFiles';

export function BuildGuideView() {
  const [completedSteps, setCompletedSteps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vellum_completed_steps');
      return saved ? (JSON.parse(saved) as string[]) : ['step-1', 'step-6'];
    } catch {
      return [];
    }
  });
  const [activeFile, setActiveFile] = useState<StarterFileSpec>(STARTER_FILES[0]);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const toggleStep = (id: string) => {
    const next = completedSteps.includes(id)
      ? completedSteps.filter((item) => item !== id)
      : [...completedSteps, id];
    setCompletedSteps(next);
    try {
      localStorage.setItem('vellum_completed_steps', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyFile = async (file: StarterFileSpec) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedFile(file.filename);
      setTimeout(() => setCopiedFile(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadFile = (file: StarterFileSpec) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = file.filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F7F6F2] dark:bg-[#141311] px-6 sm:px-10 py-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DC] dark:border-[#2E2B26] pb-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
              Build Steps &amp; Starter Files
            </h1>
            <p className="text-sm text-[#6E6B63] dark:text-[#9E9A90] max-w-2xl">
              Follow these seven stages to build, train, serve, and deploy an AI website powered by your own model—and download the standalone .html, .css, .js, server, and PyTorch files below.
            </p>
          </div>
          <div className="text-xs font-medium text-[#6E6B63] dark:text-[#9E9A90] tabular-nums whitespace-nowrap">
            {completedSteps.length} / {BUILD_STEPS.length} steps completed
          </div>
        </div>

        {/* 7-Step Checklist */}
        <section className="space-y-3" aria-label="Build steps roadmap">
          {BUILD_STEPS.map((step) => {
            const done = completedSteps.includes(step.id);
            return (
              <div
                key={step.id}
                className="bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl p-5 flex items-start gap-4"
              >
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-label={`Mark step ${step.number} ${done ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 text-[#1F4E43] dark:text-[#4FA892] shrink-0"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#9E9A90]" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-xs text-[#6E6B63] dark:text-[#9E9A90] tabular-nums">
                      {step.number}.
                    </span>
                    <h2
                      className={`font-display text-base font-semibold ${
                        done
                          ? 'line-through text-[#6E6B63] dark:text-[#9E9A90]'
                          : 'text-[#1C1B18] dark:text-[#F2EFE9]'
                      }`}
                    >
                      {step.title}
                    </h2>
                  </div>

                  <p className="text-sm text-[#4B4842] dark:text-[#C5C0B6] leading-relaxed">
                    {step.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6B63] dark:text-[#9E9A90]">
                    <span>Files: {step.deliverables.join(' · ')}</span>
                    <span aria-hidden="true">·</span>
                    <code className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F2F0EA] dark:bg-[#141311] text-[#1C1B18] dark:text-[#EAE6DD]">
                      {step.codeHint}
                    </code>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Standalone Starter Files Viewer */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                Required Starter Files (.html, .css, .js &amp; Model Server)
              </h2>
              <p className="text-xs text-[#6E6B63] dark:text-[#9E9A90] mt-0.5">
                {activeFile.role}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyFile(activeFile)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E3DC] dark:border-[#2E2B26] bg-white dark:bg-[#1E1C19] text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9] hover:border-[#1F4E43] dark:hover:border-[#4FA892] transition-colors whitespace-nowrap"
              >
                {copiedFile === activeFile.filename ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedFile === activeFile.filename ? 'Copied' : 'Copy Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadFile(activeFile)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {activeFile.filename}</span>
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl overflow-hidden">
            <div className="flex items-center gap-1 px-3 py-2.5 border-b border-[#E5E3DC] dark:border-[#2E2B26] overflow-x-auto bg-[#F7F6F2] dark:bg-[#191714]">
              {STARTER_FILES.map((file) => {
                const isActive = file.filename === activeFile.filename;
                return (
                  <button
                    key={file.filename}
                    type="button"
                    onClick={() => setActiveFile(file)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white dark:bg-[#282520] text-[#1C1B18] dark:text-[#F2EFE9] font-semibold shadow-xs'
                        : 'text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    {file.filename}
                  </button>
                );
              })}
            </div>
            <pre className="p-5 overflow-x-auto max-h-[480px] text-[13px] leading-relaxed font-mono text-[#1C1B18] dark:text-[#EAE6DD]">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
