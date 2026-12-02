import React, { useState } from 'react';
import { RefreshCw, Sparkles, Upload } from 'lucide-react';
import {
  SCHEMA_LIMITS,
  type ModelSourceMode,
  type ModelStatusResponse,
} from '../types/studio';

interface ModelStudioViewProps {
  status: ModelStatusResponse | null;
  modelMode: ModelSourceMode;
  onChangeModelMode: (mode: ModelSourceMode) => void;
  temperature: number;
  onChangeTemperature: (value: number) => void;
  maxTokens: number;
  onChangeMaxTokens: (value: number) => void;
  systemDirective: string;
  onChangeSystemDirective: (value: string) => void;
  corpus: string;
  onChangeCorpus: (value: string) => void;
  onRetrainModel: (corpusText: string, customName: string) => Promise<void>;
}

export function ModelStudioView({
  status,
  modelMode,
  onChangeModelMode,
  temperature,
  onChangeTemperature,
  maxTokens,
  onChangeMaxTokens,
  systemDirective,
  onChangeSystemDirective,
  corpus,
  onChangeCorpus,
  onRetrainModel,
}: ModelStudioViewProps) {
  const [modelNameInput, setModelNameInput] = useState(
    status?.stats.modelName || 'Vellum'
  );
  const [isTraining, setIsTraining] = useState(false);
  const [trainNotice, setTrainNotice] = useState<string | null>(null);
  const [seedInput, setSeedInput] = useState('Building modern web applications');
  const [predictions, setPredictions] = useState<
    Array<{ token: string; probability: number }>
  >([]);
  const [isInspecting, setIsInspecting] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onChangeCorpus(text.slice(0, SCHEMA_LIMITS.CORPUS_MAX));
    setTrainNotice(`Loaded ${file.name}. Click Update Knowledge to apply changes.`);
  };

  const handleTrainClick = async () => {
    setIsTraining(true);
    setTrainNotice(null);
    try {
      await onRetrainModel(corpus, modelNameInput);
      setTrainNotice('Knowledge base and response index updated.');
    } catch (err) {
      setTrainNotice(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setIsTraining(false);
    }
  };

  const handleInspect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedInput.trim()) return;
    setIsInspecting(true);
    try {
      const res = await fetch('/api/model/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seed: seedInput, temperature }),
      });
      const data = (await res.json()) as {
        predictions?: Array<{ token: string; probability: number }>;
      };
      setPredictions(data.predictions ?? []);
    } finally {
      setIsInspecting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F7F6F2] dark:bg-[#141311] px-6 sm:px-10 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DC] dark:border-[#2E2B26] pb-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
              Assistant Tuning
            </h1>
            <p className="text-sm text-[#6E6B63] dark:text-[#9E9A90] max-w-2xl">
              Add reference notes, adjust response creativity and length, or connect your own private backend endpoint.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#ECEAE2] dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] self-start">
            <button
              type="button"
              onClick={() => onChangeModelMode('builtin')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                modelMode === 'builtin'
                  ? 'bg-white dark:bg-[#2B2823] text-[#1C1B18] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Built-in Assistant
            </button>
            <button
              type="button"
              onClick={() => onChangeModelMode('external')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                modelMode === 'external'
                  ? 'bg-white dark:bg-[#2B2823] text-[#1C1B18] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#6E6B63] dark:text-[#9E9A90] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9]'
              }`}
            >
              Private Endpoint
            </button>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26]">
            <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90]">Indexed Terms</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C1B18] dark:text-[#F2EFE9]">
              {status?.stats.vocabSize ?? 0}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26]">
            <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90]">Total Words</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C1B18] dark:text-[#F2EFE9]">
              {status?.stats.corpusTokens ?? 0}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26]">
            <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90]">Context Links</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C1B18] dark:text-[#F2EFE9]">
              {status?.stats.trigramCount ?? 0}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26]">
            <div className="text-xs text-[#6E6B63] dark:text-[#9E9A90]">Private Endpoint</div>
            <div className="mt-1 text-sm font-medium text-[#1C1B18] dark:text-[#F2EFE9] truncate pt-1.5">
              {status?.externalEndpoint.configured
                ? status.externalEndpoint.hostLabel
                : 'Not configured'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Knowledge Base */}
          <div className="lg:col-span-2 bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                  Reference Knowledge Base
                </h2>
                <p className="text-xs text-[#6E6B63] dark:text-[#9E9A90]">
                  Organize notes with blank lines and ## Headings so Vellum retrieves relevant context.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E5E3DC] dark:border-[#2E2B26] text-xs font-medium text-[#1C1B18] dark:text-[#F2EFE9] hover:bg-[#F7F6F2] dark:hover:bg-[#282520] cursor-pointer transition-colors whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>Load .txt / .md</span>
                <input
                  type="file"
                  accept=".txt,.md,.json,.jsonl"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={12}
              maxLength={SCHEMA_LIMITS.CORPUS_MAX}
              value={corpus}
              onChange={(e) => onChangeCorpus(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] font-mono text-xs leading-relaxed text-[#1C1B18] dark:text-[#E8E4DA] focus:outline-none focus:border-[#1F4E43] dark:focus:border-[#4FA892]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#6E6B63] dark:text-[#9E9A90] tabular-nums">
                {corpus.length.toLocaleString()} / {SCHEMA_LIMITS.CORPUS_MAX.toLocaleString()} chars
              </span>
              <button
                type="button"
                disabled={isTraining || !corpus.trim()}
                onClick={handleTrainClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTraining ? 'animate-spin' : ''}`} />
                <span>{isTraining ? 'Updating...' : 'Update Knowledge'}</span>
              </button>
            </div>

            {trainNotice && (
              <div className="text-xs text-[#1F4E43] dark:text-[#4FA892]">{trainNotice}</div>
            )}
          </div>

          {/* Parameters & Next-Word Preview */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                Response Parameters
              </h2>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                  Assistant Name
                </span>
                <input
                  type="text"
                  maxLength={64}
                  value={modelNameInput}
                  onChange={(e) => setModelNameInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9] focus:outline-none focus:border-[#1F4E43] dark:focus:border-[#4FA892]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                    Creativity (Temperature)
                  </span>
                  <span className="font-mono tabular-nums text-[#1C1B18] dark:text-[#F2EFE9]">
                    {temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => onChangeTemperature(parseFloat(e.target.value))}
                  className="w-full accent-[#1F4E43] dark:accent-[#4FA892]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                    Max Output Length
                  </span>
                  <span className="font-mono tabular-nums text-[#1C1B18] dark:text-[#F2EFE9]">
                    {maxTokens}
                  </span>
                </div>
                <input
                  type="range"
                  min="128"
                  max="1200"
                  step="32"
                  value={maxTokens}
                  onChange={(e) => onChangeMaxTokens(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1F4E43] dark:accent-[#4FA892]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4B4842] dark:text-[#C5C0B6]">
                  System Instructions
                </span>
                <textarea
                  rows={3}
                  maxLength={SCHEMA_LIMITS.DIRECTIVE_MAX}
                  value={systemDirective}
                  onChange={(e) => onChangeSystemDirective(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9] focus:outline-none focus:border-[#1F4E43] dark:focus:border-[#4FA892]"
                />
              </label>
            </div>

            <div className="bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1F4E43] dark:text-[#4FA892]" />
                <h2 className="font-display text-base font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
                  Next-Word Preview
                </h2>
              </div>
              <form onSubmit={handleInspect} className="flex gap-2">
                <input
                  type="text"
                  value={seedInput}
                  onChange={(e) => setSeedInput(e.target.value)}
                  placeholder="Enter seed phrase..."
                  className="flex-1 px-3 py-2 text-xs rounded-xl bg-[#F7F6F2] dark:bg-[#141311] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#1C1B18] dark:text-[#F2EFE9]"
                />
                <button
                  type="submit"
                  disabled={isInspecting}
                  className="px-3.5 py-2 rounded-xl bg-[#1C1B18] dark:bg-[#F2EFE9] text-white dark:text-[#141311] text-xs font-medium whitespace-nowrap"
                >
                  Predict
                </button>
              </form>

              {predictions.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {predictions.map((p, idx) => (
                    <div
                      key={`${p.token}-${idx}`}
                      className="flex items-center justify-between text-xs font-mono px-2.5 py-1.5 rounded-lg bg-[#F7F6F2] dark:bg-[#141311]"
                    >
                      <span className="text-[#1C1B18] dark:text-[#F2EFE9]">{p.token}</span>
                      <span className="tabular-nums text-[#6E6B63] dark:text-[#9E9A90]">
                        {(p.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
