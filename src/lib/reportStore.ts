export type ReportCategory =
  | 'Underwriting'
  | 'Lifecycle ML'
  | 'Frontier AI'
  | 'Governance'
  | 'Workbench';

export type ReportRunMode = 'run' | 'pytest' | 'pylint' | 'black';

export interface ParsedMetric {
  label: string;
  value: string;
}

export interface CapturedRunReport {
  id: string;
  runNumber: number;
  timestamp: string;
  scriptId: string;
  title: string;
  category: ReportCategory;
  mode: ReportRunMode;
  durationMs: number;
  status: 'success' | 'error';
  stdout: string;
  stderr: string;
  error?: string;
  images: string[];
  metrics: ParsedMetric[];
}

export type NewReportInput = Omit<CapturedRunReport, 'id' | 'runNumber' | 'timestamp' | 'metrics'>;

type Listener = (runs: CapturedRunReport[]) => void;

export function inferReportCategory(scriptId: string, title: string): ReportCategory {
  const s = `${scriptId} ${title}`.toLowerCase();
  if (s.includes('underwriting') || s.includes('main')) return 'Underwriting';
  if (
    s.includes('tabformer') ||
    s.includes('graphsage') ||
    s.includes('llm') ||
    s.includes('open_banking')
  ) {
    return 'Frontier AI';
  }
  if (s.includes('monitoring') || s.includes('psi')) return 'Governance';
  if (s.includes('custom')) return 'Workbench';
  return 'Lifecycle ML';
}

export function extractRunMetrics(stdout: string, mode: ReportRunMode): ParsedMetric[] {
  const metrics: ParsedMetric[] = [];
  const seen = new Set<string>();

  const addMetric = (label: string, value: string) => {
    const cleanLabel = label.trim();
    if (!cleanLabel || seen.has(cleanLabel) || metrics.length >= 8) return;
    seen.add(cleanLabel);
    metrics.push({ label: cleanLabel, value: value.trim() });
  };

  if (mode === 'pytest') {
    const pytestSummary = stdout.match(/(\d+\s+passed,\s+\d+\s+failed\s+in\s+[0-9.]+s)/);
    if (pytestSummary) {
      addMetric('PyTest', pytestSummary[1]);
    }
  }

  // Parse [MLflow] metrics=(k=v, ...)
  const mlflowMatches = stdout.matchAll(/\[MLflow\][^\n]*?metrics=\(([^)]+)\)/g);
  for (const match of mlflowMatches) {
    const pairs = match[1].split(',');
    for (const pair of pairs) {
      const [k, v] = pair.split('=').map((p) => p.trim());
      if (k && v) {
        addMetric(k, v);
      }
    }
  }

  // Parse inline AUC=, KS=, Brier=, Silhouette=
  const kvMatches = stdout.matchAll(
    /\b(AUC|ROC-AUC|KS|Brier|Silhouette|Gini|PD|ECL|Loss|NPV|Lift|Precision|Recall)\s*[:=]\s*([+-]?[0-9]+(?:\.[0-9]+)?%?)/gi
  );
  for (const m of kvMatches) {
    addMetric(m[1], m[2]);
  }

  // Parse PyLint rating
  const pylintScore = stdout.match(/rated at\s+([0-9.]+\/10)/i);
  if (pylintScore) {
    addMetric('PyLint Score', pylintScore[1]);
  }

  return metrics;
}

class ReportStoreManager {
  private runs: CapturedRunReport[] = [];
  private listeners = new Set<Listener>();
  private counter = 1;

  getRuns(): CapturedRunReport[] {
    return this.runs;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.runs);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.runs));
  }

  addRun(input: NewReportInput): CapturedRunReport {
    const runNumber = this.counter++;
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const entry: CapturedRunReport = {
      ...input,
      id: `run-${runNumber}-${Date.now()}`,
      runNumber,
      timestamp,
      metrics: extractRunMetrics(input.stdout, input.mode),
    };

    this.runs = [...this.runs, entry];
    this.emit();
    return entry;
  }

  clearRuns(): void {
    this.runs = [];
    this.emit();
  }
}

export const reportStore = new ReportStoreManager();

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildStandaloneHtmlReport(runs: CapturedRunReport[]): string {
  const generatedAt = new Date().toLocaleString();
  const totalCharts = runs.reduce((sum, r) => sum + r.images.length, 0);
  const passCount = runs.filter((r) => r.status === 'success').length;

  const summaryRows = runs
    .map((r) => {
      const metricStr =
        r.metrics.length > 0
          ? r.metrics.map((m) => `${escapeHtml(m.label)}: <strong>${escapeHtml(m.value)}</strong>`).join(' &middot; ')
          : 'Console output captured';
      return `<tr>
        <td class="mono">#${String(r.runNumber).padStart(2, '0')}</td>
        <td><strong>${escapeHtml(r.title)}</strong><div class="sub">${escapeHtml(r.scriptId)}</div></td>
        <td>${escapeHtml(r.category)}</td>
        <td class="mono">${escapeHtml(r.mode)}</td>
        <td>${metricStr}</td>
        <td class="mono">${r.images.length}</td>
        <td class="mono">${r.durationMs} ms</td>
        <td class="${r.status === 'success' ? 'ok' : 'err'}">${r.status.toUpperCase()}</td>
      </tr>`;
    })
    .join('\n');

  const stackedSections = runs
    .map((r) => {
      const metricsHtml =
        r.metrics.length > 0
          ? `<div class="kpi-row">${r.metrics
              .map(
                (m) =>
                  `<div class="kpi"><span class="kpi-k">${escapeHtml(m.label)}</span><span class="kpi-v">${escapeHtml(
                    m.value
                  )}</span></div>`
              )
              .join('')}</div>`
          : '';
      const chartsHtml =
        r.images.length > 0
          ? `<div class="charts">${r.images
              .map(
                (src, idx) =>
                  `<figure><figcaption>Figure ${idx + 1} · ${escapeHtml(r.scriptId)}</figcaption><img src="${src}" alt="${escapeHtml(
                    r.title
                  )} chart ${idx + 1}" /></figure>`
              )
              .join('')}</div>`
          : '';
      return `<article class="run-card" id="stacked-${r.id}">
        <header class="run-head">
          <div>
            <div class="meta">Run #${String(r.runNumber).padStart(2, '0')} &middot; ${escapeHtml(
              r.category
            )} &middot; ${escapeHtml(r.mode)} &middot; ${escapeHtml(r.timestamp)}</div>
            <h3>${escapeHtml(r.title)}</h3>
          </div>
          <div class="status ${r.status === 'success' ? 'ok' : 'err'}">${r.status.toUpperCase()} &middot; ${
            r.durationMs
          } ms</div>
        </header>
        ${metricsHtml}
        ${r.stdout ? `<pre class="stdout">${escapeHtml(r.stdout)}</pre>` : ''}
        ${r.stderr ? `<pre class="stderr">${escapeHtml(r.stderr)}</pre>` : ''}
        ${r.error ? `<pre class="errlog">${escapeHtml(r.error)}</pre>` : ''}
        ${chartsHtml}
      </article>`;
    })
    .join('\n');

  const individualTabButtons = runs
    .map(
      (r) =>
        `<button type="button" class="tab-btn" data-tab="run-${r.id}">#${String(r.runNumber).padStart(2, '0')} ${escapeHtml(
          r.scriptId
        )}</button>`
    )
    .join('\n');

  const individualTabPanels = runs
    .map((r) => {
      const singleCard = stackedSections
        .split('\n')
        .filter(Boolean)
        .join('\n');
      void singleCard;
      const metricsHtml =
        r.metrics.length > 0
          ? `<div class="kpi-row">${r.metrics
              .map(
                (m) =>
                  `<div class="kpi"><span class="kpi-k">${escapeHtml(m.label)}</span><span class="kpi-v">${escapeHtml(
                    m.value
                  )}</span></div>`
              )
              .join('')}</div>`
          : '';
      const chartsHtml =
        r.images.length > 0
          ? `<div class="charts">${r.images
              .map(
                (src, idx) =>
                  `<figure><figcaption>Figure ${idx + 1} · ${escapeHtml(r.scriptId)}</figcaption><img src="${src}" alt="${escapeHtml(
                    r.title
                  )} chart ${idx + 1}" /></figure>`
              )
              .join('')}</div>`
          : '';
      return `<section class="tab-panel" id="tab-run-${r.id}">
        <article class="run-card">
          <header class="run-head">
            <div>
              <div class="meta">Run #${String(r.runNumber).padStart(2, '0')} &middot; ${escapeHtml(
                r.category
              )} &middot; ${escapeHtml(r.mode)} &middot; ${escapeHtml(r.timestamp)}</div>
              <h3>${escapeHtml(r.title)}</h3>
            </div>
            <div class="status ${r.status === 'success' ? 'ok' : 'err'}">${r.status.toUpperCase()} &middot; ${
              r.durationMs
            } ms</div>
          </header>
          ${metricsHtml}
          ${r.stdout ? `<pre class="stdout">${escapeHtml(r.stdout)}</pre>` : ''}
          ${r.stderr ? `<pre class="stderr">${escapeHtml(r.stderr)}</pre>` : ''}
          ${r.error ? `<pre class="errlog">${escapeHtml(r.error)}</pre>` : ''}
          ${chartsHtml}
        </article>
      </section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CardQuant Data Science &amp; AI Stacked Execution Report</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #F2FDFB; color: #0F172A; margin: 0; padding: 24px; }
  .wrap { max-width: 1200px; margin: 0 auto; }
  .banner { background: #ffffff; border: 1px solid #99F6E4; border-radius: 14px; padding: 20px 24px; margin-bottom: 18px; }
  .banner h1 { margin: 4px 0 6px; font-size: 22px; color: #0F292E; }
  .meta { font-size: 12px; color: #0F766E; font-weight: 600; }
  .stats { display: flex; gap: 20px; flex-wrap: wrap; font-size: 13px; color: #334155; margin-top: 8px; }
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; background: #ECFEFF; border: 1px solid #A5F3FC; border-radius: 12px; padding: 6px; margin-bottom: 18px; }
  .tab-btn { border: none; background: transparent; padding: 8px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; color: #334155; cursor: pointer; }
  .tab-btn.active { background: #0F766E; color: #ffffff; }
  .tab-panel { display: none; }
  .tab-panel.active { display: block; }
  .run-card { background: #ffffff; border: 1px solid #99F6E4; border-radius: 12px; padding: 18px; margin-bottom: 16px; }
  .run-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; border-bottom: 1px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 12px; }
  .run-head h3 { margin: 4px 0 0; font-size: 16px; }
  .status { font-family: monospace; font-size: 12px; font-weight: 700; }
  .ok { color: #047857; }
  .err { color: #BE123C; }
  .kpi-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
  .kpi { background: #F0FDFA; border: 1px solid #CCFBF1; border-radius: 8px; padding: 8px 10px; }
  .kpi-k { display: block; font-size: 11px; color: #0F766E; }
  .kpi-v { font-family: monospace; font-size: 14px; font-weight: 700; color: #0F172A; }
  pre { background: #0B1120; color: #6EE7B7; padding: 14px; border-radius: 8px; font-size: 12px; overflow-x: auto; white-space: pre-wrap; margin: 10px 0; }
  pre.stderr { color: #FCD34D; }
  pre.errlog { color: #FDA4AF; }
  .charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 14px; margin-top: 12px; }
  figure { margin: 0; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px; }
  figcaption { font-size: 11px; font-weight: 600; color: #475569; margin-bottom: 6px; }
  figure img { width: 100%; height: auto; border-radius: 4px; background: #ffffff; }
  table { width: 100%; border-collapse: collapse; background: #ffffff; border: 1px solid #99F6E4; border-radius: 12px; overflow: hidden; font-size: 12px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
  th { background: #ECFEFF; color: #0F172A; font-weight: 700; }
  .mono { font-family: monospace; font-variant-numeric: tabular-nums; }
  .sub { font-family: monospace; font-size: 11px; color: #64748B; }
</style>
</head>
<body>
<div class="wrap">
  <div class="banner">
    <div class="meta">CardQuant Data Science &amp; AI Execution Report &middot; Generated ${escapeHtml(generatedAt)}</div>
    <h1>Stacked Model Runs, MLflow Telemetry &amp; Matplotlib Visuals</h1>
    <div class="stats">
      <span><strong>${runs.length}</strong> Stacked Runs</span>
      <span><strong>${passCount}</strong> Passed</span>
      <span><strong>${totalCharts}</strong> Charts Embedded</span>
    </div>
  </div>

  <div class="tabs" role="tablist">
    <button type="button" class="tab-btn active" data-tab="stacked">1. Stacked All Runs (${runs.length})</button>
    <button type="button" class="tab-btn" data-tab="matrix">2. Cross-Model Metrics Matrix</button>
    ${individualTabButtons}
  </div>

  <section class="tab-panel active" id="tab-stacked">
    ${stackedSections}
  </section>

  <section class="tab-panel" id="tab-matrix">
    <table>
      <thead>
        <tr><th>Run</th><th>Model / Script</th><th>Category</th><th>Mode</th><th>Extracted Metrics</th><th>Charts</th><th>Duration</th><th>Status</th></tr>
      </thead>
      <tbody>
        ${summaryRows}
      </tbody>
    </table>
  </section>

  ${individualTabPanels}
</div>
<script>
  const btns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => b.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById('tab-' + btn.getAttribute('data-tab'));
      if (target) target.classList.add('active');
    });
  });
</script>
</body>
</html>`;
}
