import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Square,
  Maximize2,
  X,
  Terminal,
  BarChart3,
  Download,
  FlaskConical,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { pyodideRunner, PythonRunResult, RuntimeStatus } from '../lib/pyodideRunner';
import {
  buildBlackCheckRunnerCode,
  buildPylintRunnerCode,
  buildPytestRunnerCode,
} from '../lib/pythonCli';
import {
  inferReportCategory,
  ReportCategory,
  reportStore,
} from '../lib/reportStore';

export interface PythonLabProps {
  title: string;
  subtitle?: string;
  initialCode: string;
  packages?: string[];
  heightClass?: string;
  autoWarmup?: boolean;
  scriptId?: string;
  filePath?: string;
  workspaceFiles?: Record<string, string>;
  reportCategory?: ReportCategory;
  onCodeChange?: (code: string) => void;
  onOpenReport?: () => void;
}

type ExecutionMode = 'run' | 'pytest' | 'pylint' | 'black';

export const PythonLab: React.FC<PythonLabProps> = ({
  title,
  subtitle,
  initialCode,
  packages,
  heightClass = 'h-80',
  autoWarmup = false,
  scriptId,
  filePath,
  workspaceFiles,
  reportCategory,
  onCodeChange,
  onOpenReport,
}) => {
  const [code, setCode] = useState(initialCode);
  const [status, setStatus] = useState<RuntimeStatus>(pyodideRunner.getStatus().status);
  const [statusDetail, setStatusDetail] = useState<string>(pyodideRunner.getStatus().detail);
  const [isRunningLocal, setIsRunningLocal] = useState(false);
  const [activeMode, setActiveMode] = useState<ExecutionMode>('run');
  const [result, setResult] = useState<PythonRunResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resolvedId =
    scriptId ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const filename = filePath || `src/${resolvedId}.py`;

  useEffect(() => {
    setCode(initialCode);
    setResult(null);
    onCodeChange?.(initialCode);
  }, [initialCode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const unsub = pyodideRunner.subscribe((s, detail) => {
      setStatus(s);
      if (detail) setStatusDetail(detail);
    });
    if (autoWarmup && pyodideRunner.getStatus().status === 'idle') {
      pyodideRunner.warmup();
    }
    return unsub;
  }, [autoWarmup]);

  const updateCode = (updated: string) => {
    setCode(updated);
    onCodeChange?.(updated);
  };

  const executeMode = async (mode: ExecutionMode) => {
    setIsRunningLocal(true);
    setActiveMode(mode);
    try {
      let scriptToRun = code;
      const runOptions = workspaceFiles
        ? { files: workspaceFiles, argv: [filename] }
        : undefined;
      if (mode === 'pytest') {
        scriptToRun = buildPytestRunnerCode(code);
      } else if (mode === 'pylint') {
        scriptToRun = buildPylintRunnerCode(code, filename);
      } else if (mode === 'black') {
        scriptToRun = buildBlackCheckRunnerCode(code, filename);
      }
      const res = await pyodideRunner.run(scriptToRun, packages, runOptions);
      setResult(res);
      reportStore.addRun({
        scriptId: resolvedId,
        title,
        category: reportCategory ?? inferReportCategory(resolvedId, title),
        mode,
        durationMs: res.durationMs,
        status: res.error ? 'error' : 'success',
        stdout: res.stdout,
        stderr: res.stderr,
        error: res.error,
        images: res.images,
      });
    } finally {
      setIsRunningLocal(false);
    }
  };

  const handleResetCode = () => {
    updateCode(initialCode);
    setResult(null);
  };

  const handleStopAndResetRuntime = () => {
    pyodideRunner.resetRuntime();
    setIsRunningLocal(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.split('/').pop() || 'script.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isRunningLocal) executeMode('run');
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.substring(0, start) + '    ' + code.substring(end);
      updateCode(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  };

  const lineCount = code.split('\n').length;

  const modeBadgeLabel: Record<ExecutionMode, string> = {
    run: 'Completed Successfully',
    pytest: 'PyTest Suite Finished',
    pylint: 'PyLint Audit Complete',
    black: 'Black Check Complete',
  };

  return (
    <div className="border border-teal-200 rounded-2xl overflow-hidden bg-white">
      {/* Lab Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 bg-[#0F292E] text-slate-100 border-b border-teal-900">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-yellow-300 shrink-0" />
            <h4 className="font-display text-sm font-semibold text-white truncate">{title}</h4>
          </div>
          {subtitle && (
            <p className="text-xs text-slate-300 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="hidden xl:inline-block text-[11px] font-mono text-slate-300 mr-1 max-w-[200px] truncate">
            {statusDetail}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Copy Python code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title={`Download ${filename}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>.py</span>
          </button>
          <button
            type="button"
            onClick={handleResetCode}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Restore original script"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => executeMode('pytest')}
            disabled={isRunningLocal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-cyan-100 hover:text-white bg-cyan-900 hover:bg-cyan-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Run embedded PyTest unit tests"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>PyTest</span>
          </button>
          <button
            type="button"
            onClick={() => executeMode('pylint')}
            disabled={isRunningLocal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-amber-100 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Run PyLint static quality check"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PyLint</span>
          </button>
          <button
            type="button"
            onClick={() => executeMode('black')}
            disabled={isRunningLocal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Check Black 88-char formatting"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Black</span>
          </button>
          {isRunningLocal && (
            <button
              type="button"
              onClick={handleStopAndResetRuntime}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-100 bg-rose-700 hover:bg-rose-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Restart Python worker"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => executeMode('run')}
            disabled={isRunningLocal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 disabled:bg-teal-800 disabled:text-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {isRunningLocal
                ? status === 'loading'
                  ? 'Loading...'
                  : activeMode === 'run'
                    ? 'Running...'
                    : `${activeMode}...`
                : 'Run Python'}
            </span>
          </button>
        </div>
      </div>

      {/* Editable Code Canvas */}
      <div className={`relative flex bg-[#0B1120] text-slate-100 font-mono text-[12.5px] leading-5 overflow-auto ${heightClass}`}>
        <div
          aria-hidden="true"
          className="select-none py-3.5 px-3 text-right text-slate-600 bg-[#080D1A] border-r border-slate-800/80 shrink-0 tabular-nums"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => updateCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          aria-label={`Python code editor for ${title}`}
          className="w-full min-h-full py-3.5 px-4 bg-transparent text-slate-100 resize-none focus:outline-none font-mono text-[12.5px] leading-5 whitespace-pre overflow-x-auto"
          style={{ height: `${Math.max(lineCount * 20 + 28, 300)}px` }}
        />
      </div>

      {/* Hint bar */}
      <div className="px-4 py-1.5 bg-slate-100 border-t border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">{filename} · Editable Python 3.12 · Ctrl/Cmd + Enter to execute</span>
        <span className="font-mono tabular-nums shrink-0">{lineCount} lines</span>
      </div>

      {/* Output Area */}
      {result && (
        <div className="bg-white divide-y divide-slate-200">
          {/* Execution Summary Bar */}
          <div className="px-4 py-2 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <span className={result.error ? 'font-semibold text-red-700' : 'font-semibold text-emerald-700'}>
                {result.error ? 'Execution Error' : modeBadgeLabel[activeMode]}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-slate-600 tabular-nums">{result.durationMs} ms</span>
              {result.images.length > 0 && (
                <>
                  <span className="text-slate-400">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                    <BarChart3 className="w-3.5 h-3.5 text-teal-600" />
                    {result.images.length} Matplotlib {result.images.length === 1 ? 'figure' : 'figures'}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onOpenReport) {
                    onOpenReport();
                  } else {
                    window.dispatchEvent(new CustomEvent('cardquant:open-report'));
                  }
                }}
                className="text-teal-700 hover:text-teal-900 font-semibold whitespace-nowrap"
              >
                Open HTML Output Report →
              </button>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="text-slate-500 hover:text-slate-800 font-medium whitespace-nowrap"
              >
                Clear Output
              </button>
            </div>
          </div>

          {/* Stdout / Stderr */}
          {(result.stdout || result.stderr || result.error) && (
            <div className="p-4 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto max-h-80 overflow-y-auto">
              {result.stdout && <pre className="whitespace-pre-wrap text-emerald-300">{result.stdout}</pre>}
              {result.stderr && <pre className="whitespace-pre-wrap text-amber-300 mt-2">{result.stderr}</pre>}
              {result.error && <pre className="whitespace-pre-wrap text-red-400 mt-2">{result.error}</pre>}
            </div>
          )}

          {/* Rendered Matplotlib Plots */}
          {result.images.length > 0 && (
            <div className="p-4 bg-slate-50 grid grid-cols-1 gap-4">
              {result.images.map((src, idx) => (
                <div key={idx} className="relative bg-white border border-slate-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-600">
                      Figure {idx + 1} (Matplotlib Agg Output)
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomImage(src)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Expand</span>
                    </button>
                  </div>
                  <img
                    src={src}
                    alt={`${title} Figure ${idx + 1}`}
                    className="w-full h-auto rounded border border-slate-100"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Image Zoom Lightbox */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setZoomImage(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-white rounded-xl p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <span className="font-display text-sm font-semibold text-slate-900">{title} — Expanded Figure</span>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Close expanded figure"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img src={zoomImage} alt="Expanded Matplotlib Output" className="w-full h-auto max-h-[80vh] object-contain mx-auto" />
          </div>
        </div>
      )}
    </div>
  );
};
