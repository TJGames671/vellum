import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Maximize2, X } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

function isAllowedImageSrc(src: string): boolean {
  return (
    src.startsWith('/generated-images/') ||
    /^https?:\/\/[^\s)]+$/i.test(src)
  );
}

function ImageCard({ alt, src }: { alt: string; src: string }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const rawFile = src.split('/').pop() || 'vellum-picture.jpg';
  const downloadName = rawFile.includes('.') ? rawFile : `${rawFile}.jpg`;

  return (
    <>
      <figure className="my-2 rounded-2xl border border-[#E5E3DC] dark:border-[#2E2B26] overflow-hidden bg-[#F2F0EA] dark:bg-[#191714] max-w-lg">
        <div className="relative bg-[#EAE7DF] dark:bg-[#141311] min-h-[200px] flex items-center justify-center">
          {!loaded && !errored && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-[#6E6B63] dark:text-[#9E9A90]">
              Loading picture...
            </div>
          )}
          {errored ? (
            <div className="p-6 text-center text-xs text-[#6E6B63] dark:text-[#9E9A90]">
              Unable to display picture ({alt}).
            </div>
          ) : (
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              onLoad={() => setLoaded(true)}
              onError={() => setErrored(true)}
              onClick={() => setLightboxOpen(true)}
              className={`w-full h-auto max-h-[480px] object-contain cursor-zoom-in transition-opacity duration-200 ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        <figcaption className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-t border-[#E5E3DC] dark:border-[#2E2B26] text-xs text-[#6E6B63] dark:text-[#9E9A90]">
          <span className="truncate">{alt || 'Generated picture'}</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Expand picture"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[#E5E3DC]/60 dark:hover:bg-[#282520] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Expand</span>
            </button>
            <a
              href={src}
              download={downloadName}
              aria-label="Download picture"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-[#E5E3DC]/60 dark:hover:bg-[#282520] hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
          </div>
        </figcaption>
      </figure>

      {lightboxOpen && !errored && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt || 'Generated picture preview'}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between text-xs text-white/85">
              <span className="truncate pr-4">{alt}</span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={src}
                  download={downloadName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close preview"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain bg-[#141311]"
            />
          </div>
        </div>
      )}
    </>
  );
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(
    /(!\[[^\]]*\]\((?:\/generated-images\/[^\s)]+|https?:\/\/[^\s)]+)\)|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  );
  return tokens.map((part, idx) => {
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch && isAllowedImageSrc(imgMatch[2])) {
      return <ImageCard key={idx} alt={imgMatch[1]} src={imgMatch[2]} />;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1F4E43] dark:text-[#66C7B0] underline underline-offset-2 hover:opacity-80 transition-opacity"
        >
          {linkMatch[1]}
        </a>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 text-[13px] font-mono rounded bg-[#ECEAE2] dark:bg-[#282520] text-[#1C1B18] dark:text-[#EAE6DD]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  return (
    <div className="my-3 rounded-xl border border-[#E5E3DC] dark:border-[#2E2B26] overflow-hidden bg-[#F2F0EA] dark:bg-[#191714]">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#E5E3DC] dark:border-[#2E2B26] text-xs text-[#6E6B63] dark:text-[#9E9A90]">
        <span className="font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 hover:text-[#1C1B18] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed font-mono text-[#1C1B18] dark:text-[#EAE6DD]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-[15px] leading-[1.65] text-[#1C1B18] dark:text-[#E8E4DA]">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : '';
          const code = firstNewline >= 0 ? inner.slice(firstNewline + 1).trimEnd() : inner.trim();
          return <CodeBlock key={bIdx} language={lang} code={code} />;
        }

        const paragraphs = block
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

        return (
          <React.Fragment key={bIdx}>
            {paragraphs.map((para, pIdx) => {
              const standaloneImage = para.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
              if (standaloneImage && isAllowedImageSrc(standaloneImage[2])) {
                return <ImageCard key={pIdx} alt={standaloneImage[1]} src={standaloneImage[2]} />;
              }

              const lines = para.split('\n');

              if (lines.every((l) => /^[-*]\s+/.test(l))) {
                return (
                  <ul key={pIdx} className="list-disc pl-5 space-y-1.5">
                    {lines.map((line, lIdx) => (
                      <li key={lIdx}>{renderInline(line.replace(/^[-*]\s+/, ''))}</li>
                    ))}
                  </ul>
                );
              }

              if (lines.every((l) => /^\d+\.\s+/.test(l))) {
                return (
                  <ol key={pIdx} className="list-decimal pl-5 space-y-1.5">
                    {lines.map((line, lIdx) => (
                      <li key={lIdx}>{renderInline(line.replace(/^\d+\.\s+/, ''))}</li>
                    ))}
                  </ol>
                );
              }

              if (para.startsWith('### ')) {
                return (
                  <h3
                    key={pIdx}
                    className="text-base font-semibold text-[#1C1B18] dark:text-[#F2EFE9] pt-1"
                  >
                    {renderInline(para.slice(4))}
                  </h3>
                );
              }

              if (para.startsWith('## ')) {
                return (
                  <h2
                    key={pIdx}
                    className="text-lg font-semibold text-[#1C1B18] dark:text-[#F2EFE9] pt-1"
                  >
                    {renderInline(para.slice(3))}
                  </h2>
                );
              }

              if (para.startsWith('> ')) {
                return (
                  <blockquote
                    key={pIdx}
                    className="px-4 py-3 rounded-xl bg-[#F2F0EA] dark:bg-[#191714] border border-[#E5E3DC] dark:border-[#2E2B26] text-[#4B4842] dark:text-[#C5C0B6]"
                  >
                    {renderInline(para.replace(/^>\s?/gm, ''))}
                  </blockquote>
                );
              }

              return (
                <p key={pIdx} className="whitespace-pre-wrap">
                  {renderInline(para)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
}
