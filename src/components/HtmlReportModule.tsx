import React, { useEffect, useRef, useState } from 'react';
import {
  FileCode2,
  Play,
  Download,
  Trash2,
  Square,
  BarChart3,
  Layers,
  Table2,
  Terminal,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { PYTHON_LABS } from '../data/pythonLabs';
import { pyodideRunner } from '../lib/pyodideRunner';
import {
  buildStandaloneHtmlReport,
  CapturedRunReport,
  inferReportCategory,
  reportStore,
} from '../lib/reportStore';

export interface HtmlReportModuleProps {
  onOpenWorkbench?: (labId?: string) => void;
}

type ReportTabId = 'stacked' | 'matrix' | 'charts' | string;

const CORE_DS_IDS = [
  'underwriting_woe_logreg',
  'portfolio_ecl_ccf',
  'collections_survival',
  'fraud_realtime_anomaly',
  'sow_churn_clv',
  'line_shadow_segmentation',
  'kmeans_segmentation',
  'dispute_chargeback_roi',
  'monitoring_psi_drift',
];

const FRONTIER_AI_IDS = [
  'tabformer_sequence',
  'graphsage_fraud_ring',
  'llm_compliant_comms',
  'open_banking_upi_credit',
];

const ALL_SUITE_IDS = [...CORE_DS_IDS, ...FRONTIER_AI_IDS];

export const HtmlReportModule: React.FC<HtmlReportModuleProps> = ({
  onOpenWorkbench,
}) => {
  const [runs, setRuns] = useState<CapturedRunReport[]>(reportStore.getRuns());
  const [activeTab, setActiveTab] = useState<ReportTabId>('stacked');
  const [batchRunning, setBatchRunning] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<{
    done: number;
    total: number;
    currentTitle: string;
  } | null>(null);
  const cancelRef = useRef<boolean>(false);

  useEffect(() => {
    return reportStore.subscribe((nextRuns) => {
      setRuns(nextRuns);
    });
  }, []);

  const runBatchSuite = async (labIds: string[]) => {
    if (batchRunning) return;
    cancelRef.current = false;
    setBatchRunning(true);
    setBatchProgress({ done: 0, total: labIds.length, currentTitle: 'Preparing Pyodide runtime...' });

    try {
      for (let i = 0; i < labIds.length; i += 1) {
        if (cancelRef.current) break;
        const id = labIds[i];
        const lab = PYTHON_LABS[id];
        if (!lab) continue;

        setBatchProgress({
          done: i,
          total: labIds.length,
          currentTitle: lab.title,
        });

        const res = await pyodideRunner.run(lab.code, lab.packages);
        reportStore.addRun({
          scriptId: lab.id,
          title: lab.title,
          category: inferReportCategory(lab.id, lab.title),
          mode: 'run',
          durationMs: res.durationMs,
          status: res.error ? 'error' : 'success',
          stdout: res.stdout,
          stderr: res.stderr,
          error: res.error,
          images: res.images,
        });
      }
      setBatchProgress({
        done: labIds.length,
        total: labIds.length,
        currentTitle: cancelRef.current ? 'Stopped by user' : 'Batch complete',
      });
    } finally {
      setBatchRunning(false);
    }
  };

  const handleStopBatch = () => {
    cancelRef.current = true;
    pyodideRunner.resetRuntime();
    setBatchRunning(false);
  };

  const handleExportHtml = () => {
    if (runs.length === 0) return;
    const html = buildStandaloneHtmlReport(runs);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cardquant-ds-ai-report-${runs.length}-runs.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    reportStore.clearRuns();
    setActiveTab('stacked');
    setBatchProgress(null);
  };

  const totalCharts = runs.reduce((acc, r) => acc + r.images.length, 0);
  const totalMs = runs.reduce((acc, r) => acc + r.durationMs, 0);
  const passCount = runs.filter((r) => r.status === 'success').length;
  const selectedRun = runs.find((r) => r.id === activeTab);

  const renderRunCard = (r: CapturedRunReport) => (
    <article
      key={r.id}
      className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs"
    >
      <div className="px-4 py-3 bg-[#0F292E] text-white border-b border-teal-900 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-mono text-cyan-200">
            Run #{String(r.runNumber).padStart(2, '0')} · {r.category} · {r.mode} · {r.timestamp}
          </div>
          <h3 className="font-display text-sm font-bold text-white truncate mt-0.5">
            {r.title}
          </h3>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums ${
              r.status === 'success' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {r.status === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" />
            )}
            <span>
              {r.status === 'success' ? 'PASS' : 'ERROR'} · {r.durationMs} ms
            </span>
          </span>
          {onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench(r.scriptId)}
              className="px-2.5 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-yellow-300 border border-slate-600 rounded-md whitespace-nowrap"
            >
              Edit Script
            </button>
          )}
        </div>
      </div>

      {r.metrics.length > 0 && (
        <div className="px-4 py-3 bg-cyan-50/50 border-b border-cyan-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {r.metrics.map((m) => (
            <div
              key={`${r.id}-${m.label}`}
              className="bg-white border border-cyan-200 rounded-lg px-2.5 py-1.5"
            >
              <div className="text-[10px] font-semibold text-teal-800 truncate">
                {m.label}
              </div>
              <div className="font-mono text-xs font-bold text-slate-900 tabular-nums mt-0.5 truncate">
                {m.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {(r.stdout || r.stderr || r.error) && (
        <div className="p-4 bg-[#0B1120] text-slate-100 font-mono text-xs leading-relaxed max-h-72 overflow-y-auto">
          {r.stdout && <pre className="whitespace-pre-wrap text-emerald-300">{r.stdout}</pre>}
          {r.stderr && <pre className="whitespace-pre-wrap text-amber-300 mt-2">{r.stderr}</pre>}
          {r.error && <pre className="whitespace-pre-wrap text-rose-400 mt-2">{r.error}</pre>}
        </div>
      )}

      {r.images.length > 0 && (
        <div className="p-4 bg-slate-50 border-t border-cyan-100 grid grid-cols-1 gap-4">
          {r.images.map((src, idx) => (
            <figure
              key={`${r.id}-img-${idx}`}
              className="bg-white border border-slate-200 rounded-lg p-3"
            >
              <figcaption className="text-[11px] font-semibold text-slate-600 mb-2">
                Figure {idx + 1} · {r.scriptId} (Matplotlib Output)
              </figcaption>
              <img
                src={src}
                alt={`${r.title} Output Figure ${idx + 1}`}
                className="w-full h-auto rounded border border-slate-100"
              />
            </figure>
          ))}
        </div>
      )}
    </article>
  );

  return (
    <div className="space-y-4">
      {/* Header & Extensive Batch Runner Controls */}
      <div className="bg-white border border-teal-200 rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-teal-700">
              HTML Output Report Module · Stacked Multi-Tab Execution Deck
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Data Science &amp; AI Extensive Run Report
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Every Python execution across Underwriting, Lifecycle ML, Frontier AI, and Workbench stacks automatically into this tabbed HTML report.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportHtml}
              disabled={runs.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-600 disabled:opacity-40 text-white whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Multi-Tab .html</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={runs.length === 0 || batchRunning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white hover:bg-rose-50 disabled:opacity-40 text-slate-700 hover:text-rose-700 border border-slate-300 whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Stack</span>
            </button>
          </div>
        </div>

        {/* Batch Suite Launchers */}
        <div className="pt-3 border-t border-cyan-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={batchRunning}
              onClick={() => runBatchSuite(CORE_DS_IDS)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-50 hover:bg-cyan-100 disabled:opacity-50 text-teal-950 border border-cyan-300 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current text-teal-700" />
              <span>Run Core DS Suite (01–09)</span>
            </button>
            <button
              type="button"
              disabled={batchRunning}
              onClick={() => runBatchSuite(FRONTIER_AI_IDS)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-100 hover:bg-yellow-200 disabled:opacity-50 text-yellow-950 border border-yellow-300 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current text-yellow-900" />
              <span>Run Frontier AI Suite (TabFormer · GraphSAGE · LLM · UPI)</span>
            </button>
            <button
              type="button"
              disabled={batchRunning}
              onClick={() => runBatchSuite(ALL_SUITE_IDS)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-600 disabled:opacity-50 text-white whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current text-yellow-300" />
              <span>Run Complete 13-Model Extensive Suite</span>
            </button>
            {batchRunning && (
              <button
                type="button"
                onClick={handleStopBatch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop Batch</span>
              </button>
            )}
          </div>

          <div className="text-xs font-mono text-slate-700 tabular-nums">
            {runs.length} runs · {passCount} passed · {totalCharts} figures · {totalMs.toLocaleString()} ms
          </div>
        </div>

        {batchProgress && (
          <div className="bg-cyan-50/70 border border-cyan-200 rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-teal-950 truncate">
              {batchRunning ? 'Executing:' : 'Batch Status:'} {batchProgress.currentTitle}
            </span>
            <span className="font-mono font-bold text-teal-800 tabular-nums shrink-0">
              {batchProgress.done} / {batchProgress.total} modules
            </span>
          </div>
        )}
      </div>

      {/* Separate Tabs inside HTML Report Module */}
      {runs.length === 0 ? (
        <div className="bg-white border border-teal-200 rounded-xl p-8 text-center space-y-3 shadow-xs">
          <FileCode2 className="w-8 h-8 text-teal-700 mx-auto" />
          <h3 className="font-display text-base font-bold text-slate-900">
            No Model Outputs Stacked Yet
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            Click any suite launcher above to execute multiple PyTorch, TabFormer, GraphSAGE, and scikit-learn models sequentially, or click <strong>Run Python</strong> inside any lab tab—every log, MLflow metric, and Matplotlib figure stacks cleanly here into separate HTML report tabs.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Primary Report View Tabs + Dynamic Per-Run Tabs */}
          <div className="bg-white border border-teal-200 rounded-xl p-2 space-y-2 shadow-xs">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-teal-50 rounded-lg border border-teal-200">
              <button
                type="button"
                onClick={() => setActiveTab('stacked')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  activeTab === 'stacked' ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-teal-950'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Stacked All Runs ({runs.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('matrix')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  activeTab === 'matrix' ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-teal-950'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Metrics Summary Matrix</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('charts')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  activeTab === 'charts' ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-teal-950'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Figure Gallery ({totalCharts})</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[11px] font-semibold text-slate-500 px-1.5 shrink-0">
                Individual Run Tabs:
              </span>
              {runs.map((r) => {
                const active = activeTab === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveTab(r.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-semibold rounded-md border whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-cyan-50/60 text-teal-900 border-cyan-200 hover:bg-cyan-100/80'
                    }`}
                  >
                    <Terminal className="w-3 h-3" />
                    <span>
                      #{String(r.runNumber).padStart(2, '0')} {r.scriptId}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Panel 1: Stacked All Runs */}
          {activeTab === 'stacked' && (
            <div className="space-y-4">
              {runs.map((r) => renderRunCard(r))}
            </div>
          )}

          {/* Tab Panel 2: Cross-Model Metrics Summary Matrix */}
          {activeTab === 'matrix' && (
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Cross-Model Execution &amp; MLflow Metrics Comparison
                </h3>
                <span className="text-xs font-medium text-teal-900">
                  Click any row to open its dedicated Run Tab
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Run</th>
                      <th className="py-2.5 px-3.5">Module / Script</th>
                      <th className="py-2.5 px-3.5">Category</th>
                      <th className="py-2.5 px-3.5">Mode</th>
                      <th className="py-2.5 px-3.5">Captured Metrics</th>
                      <th className="py-2.5 px-3.5">Figures</th>
                      <th className="py-2.5 px-3.5">Runtime</th>
                      <th className="py-2.5 px-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {runs.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setActiveTab(r.id)}
                        className="hover:bg-teal-50/50 cursor-pointer"
                      >
                        <td className="py-2.5 px-3.5 font-mono font-bold text-teal-900 tabular-nums">
                          #{String(r.runNumber).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3.5">
                          <div className="font-display font-bold text-slate-900">{r.title}</div>
                          <div className="font-mono text-[11px] text-slate-500">{r.scriptId}</div>
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-700">{r.category}</td>
                        <td className="py-2.5 px-3.5 font-mono text-slate-700">{r.mode}</td>
                        <td className="py-2.5 px-3.5 text-slate-800 max-w-md">
                          {r.metrics.length > 0 ? (
                            <span className="font-mono text-[11px] tabular-nums">
                              {r.metrics.map((m) => `${m.label}=${m.value}`).join(' · ')}
                            </span>
                          ) : (
                            <span className="text-slate-500">Stdout captured</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono tabular-nums">{r.images.length}</td>
                        <td className="py-2.5 px-3.5 font-mono tabular-nums">{r.durationMs} ms</td>
                        <td
                          className={`py-2.5 px-3.5 font-mono font-bold ${
                            r.status === 'success' ? 'text-teal-700' : 'text-rose-700'
                          }`}
                        >
                          {r.status.toUpperCase()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab Panel 3: Unified Chart Gallery */}
          {activeTab === 'charts' && (
            <div className="bg-white border border-teal-200 rounded-xl p-4 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-cyan-100 pb-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Matplotlib Diagnostic Figures Across All Runs ({totalCharts})
                </h3>
                <span className="text-xs text-slate-600">
                  Validation ROC · Calibration · Training Curves · Drift Charts
                </span>
              </div>
              {totalCharts === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Executed runs so far had console output only. Run any model with charts enabled to inspect figures here.
                </p>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {runs.flatMap((r) =>
                    r.images.map((src, idx) => (
                      <figure
                        key={`${r.id}-gal-${idx}`}
                        className="bg-slate-50 border border-cyan-200 rounded-lg p-3"
                      >
                        <figcaption className="text-xs font-semibold text-teal-950 mb-2 flex items-center justify-between gap-2">
                          <span className="truncate">
                            #{String(r.runNumber).padStart(2, '0')} · {r.title}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 shrink-0">
                            Fig {idx + 1}
                          </span>
                        </figcaption>
                        <img
                          src={src}
                          alt={`${r.title} Figure ${idx + 1}`}
                          className="w-full h-auto rounded border border-slate-200 bg-white"
                        />
                      </figure>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Panel 4+: Individual Run Detail Tab */}
          {selectedRun && renderRunCard(selectedRun)}
        </div>
      )}
    </div>
  );
};
