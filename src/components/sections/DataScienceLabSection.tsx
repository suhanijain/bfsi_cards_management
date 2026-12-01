import React, { useEffect, useState } from 'react';
import { CheckSquare, Square, Download, Terminal, FileCode2 } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { PythonLab } from '../PythonLab';
import { HtmlReportModule } from '../HtmlReportModule';
import { PYTHON_LABS } from '../../data/pythonLabs';
import { REGULATORY_CHECKLIST } from '../../data/creditCardContent';
import { reportStore } from '../../lib/reportStore';

export type DsTab =
  | 'guidelines'
  | 'underwriting'
  | 'ecl'
  | 'collections'
  | 'fraud'
  | 'sow_clv'
  | 'line_segmentation'
  | 'disputes'
  | 'frontier_ai'
  | 'monitoring_checklist'
  | 'html_report';

export interface DataScienceLabProps {
  initialTab?: DsTab;
  onOpenWorkbench?: (labId: string) => void;
}

const UNDERWRITING_TRACK_TABS: { id: DsTab; label: string }[] = [
  { id: 'guidelines', label: '0. Regulated ML & PIT Rules' },
  { id: 'underwriting', label: '1. Underwriting Module (Policy · Model · Segments · Sizing)' },
];

const MODEL_CREATION_TABS: { id: DsTab; label: string }[] = [
  { id: 'ecl', label: '2. Portfolio ECL & CCF' },
  { id: 'collections', label: '3. Collections Survival' },
  { id: 'fraud', label: '4. Auth Fraud & OTB' },
  { id: 'sow_clv', label: '5. SoW, Churn & CLV' },
  { id: 'line_segmentation', label: '6. Line, Shadow & K-Means' },
  { id: 'disputes', label: '7. Disputes & CE 3.0' },
  { id: 'frontier_ai', label: '8. Frontier AI (TabFormer · GraphSAGE · LLM · UPI)' },
  { id: 'monitoring_checklist', label: '9. SR 11-7 Drift & Audit' },
];

type UwSubPart = 'policy' | 'model' | 'segments' | 'sizing';
type FrontierAiSub = 'tabformer' | 'graphsage' | 'llm' | 'open_banking';

const ML_GUIDE_SCENES: ComicScene[] = [
  {
    id: 'oot',
    label: '1. Why OOT Splits',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Data Scientist',
        side: 'left',
        line: 'My model scored 0.91 AUC using 5-fold random CV—why did Model Risk Governance reject it?',
      },
      {
        speaker: 'Rohan',
        role: 'Chief Model Validator',
        side: 'right',
        line: 'Random K-fold mixes today’s economy with tomorrow’s. Under SR 11-7, we freeze Point-in-Time features before T0 and validate strictly Out-of-Time (OOT) on newer vintages.',
      },
    ],
    takeaway: 'Never random-split panel credit data: use Point-in-Time snapshots + Out-of-Time validation.',
  },
  {
    id: 'woe',
    label: '2. WoE vs PyTorch / GBDT',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Data Scientist',
        side: 'left',
        line: 'If PyTorch & GBDT achieve higher KS, why do banks maintain WoE Logistic Regression challengers?',
      },
      {
        speaker: 'Rohan',
        role: 'Chief Model Validator',
        side: 'right',
        line: 'Regulators require ECOA Adverse Action Reason Codes on every decline. WoE LogReg gives clean monotonicity, while neural and GBDT production models pair with SHAP and monotonic controls.',
      },
    ],
    takeaway: 'WoE Logistic Regression ensures clean monotonicity & reason codes; PyTorch/GBDT add +3–6% KS.',
  },
];

interface ExampleTableProps {
  title: string;
  subtitle: string;
  headers: string[];
  rows: (string | React.ReactNode)[][];
}

const WorkedExampleTable: React.FC<ExampleTableProps> = ({ title, subtitle, headers, rows }) => (
  <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
    <div className="px-4 py-2.5 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
      <span className="font-display text-xs sm:text-sm font-bold text-slate-900">{title}</span>
      <span className="text-[11px] font-medium text-teal-900">{subtitle}</span>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
            {headers.map((h) => (
              <th key={h} className="py-2 px-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-teal-100">
          {rows.map((cells, rIdx) => (
            <tr key={rIdx} className="hover:bg-teal-50/35">
              {cells.map((cell, cIdx) => (
                <td key={cIdx} className="py-2 px-3 align-top text-slate-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const DataScienceLabSection: React.FC<DataScienceLabProps> = ({
  initialTab,
  onOpenWorkbench,
}) => {
  const [activeTab, setActiveTab] = useState<DsTab>(initialTab ?? 'underwriting');
  const [uwPart, setUwPart] = useState<UwSubPart>('policy');
  const [frontierSub, setFrontierSub] = useState<FrontierAiSub>('tabformer');
  const [eclSubView, setEclSubView] = useState<'python' | 'simulator'>('python');
  const [lineSegSubView, setLineSegSubView] = useState<'pytorch' | 'kmeans'>('pytorch');
  const [monSubView, setMonSubView] = useState<'python' | 'checklist'>('python');
  const [reportCount, setReportCount] = useState<number>(reportStore.getRuns().length);

  // Underwriting Volume & Impact Sizing interactive state
  const [monthlyAppsK, setMonthlyAppsK] = useState<number>(100);
  const [primeSharePct, setPrimeSharePct] = useState<number>(48);
  const [strictGeoAge, setStrictGeoAge] = useState<boolean>(true);
  const [targetPdCutoffPct, setTargetPdCutoffPct] = useState<number>(5.5);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const unsub = reportStore.subscribe((runs) => setReportCount(runs.length));
    const onOpenReportEvent = () => setActiveTab('html_report');
    window.addEventListener('cardquant:open-report', onOpenReportEvent);
    return () => {
      unsub();
      window.removeEventListener('cardquant:open-report', onOpenReportEvent);
    };
  }, []);

  const [calcBalance, setCalcBalance] = useState<number>(3200);
  const [calcLimit, setCalcLimit] = useState<number>(10000);
  const [calcPd12m, setCalcPd12m] = useState<number>(3.5);
  const [calcStage2, setCalcStage2] = useState<boolean>(false);
  const [calcLgd, setCalcLgd] = useState<number>(76);

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({
    'reg-1': true,
    'reg-2': true,
    'reg-4': true,
    'reg-8': true,
  });

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = REGULATORY_CHECKLIST.filter((c) => checkedIds[c.id]).length;

  const handleExportChecklist = () => {
    const lines = [
      '# Credit Card Model Risk Management & Regulatory Validation Checklist',
      `Readiness: ${completedCount} / ${REGULATORY_CHECKLIST.length} controls verified`,
      '',
      ...REGULATORY_CHECKLIST.map(
        (item) =>
          `- [${checkedIds[item.id] ? 'x' : ' '}] **${item.pillar}** (${item.criticality}): ${item.requirement}\n  - Evidence Standard: ${item.evidenceStandard}`
      ),
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'credit-card-regulatory-validation-checklist.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const undrawn = Math.max(0, calcLimit - calcBalance);
  const utilRatio = calcLimit > 0 ? calcBalance / calcLimit : 0;
  const estCcf = Math.min(0.85, Math.max(0.15, 0.68 - 0.36 * utilRatio));
  const ead = calcBalance + estCcf * undrawn;
  const pdEff = calcStage2 ? Math.min(0.99, 1 - Math.pow(1 - calcPd12m / 100, 3.2)) : calcPd12m / 100;
  const eclDollars = ead * (calcLgd / 100) * pdEff;

  // Underwriting Volume & Impact Sizing calculations
  const totalApps = monthlyAppsK * 1000;
  const ageGeoPassRate = strictGeoAge ? 0.905 : 0.958;
  const fraudDtiBureauPassRate = 0.84 - (primeSharePct < 45 ? 0.04 : 0);
  const policyClearedApps = Math.round(totalApps * ageGeoPassRate * fraudDtiBureauPassRate);
  const modelApproveRate = Math.min(
    0.78,
    Math.max(0.32, 0.34 + targetPdCutoffPct * 0.055 + (primeSharePct - 45) * 0.004)
  );
  const bookedCardsMonth = Math.round(policyClearedApps * modelApproveRate);
  const avgSpendPerCardYearInr = Math.round((165000 + primeSharePct * 2100) / 1000) * 1000;
  const avgEnrPerCardInr = Math.round(avgSpendPerCardYearInr * 0.28);
  const annualNewSpendCr = (bookedCardsMonth * 12 * avgSpendPerCardYearInr) / 1e7;
  const annualNewEnrCr = (bookedCardsMonth * 12 * avgEnrPerCardInr) / 1e7;
  const estVintagePd = Math.max(1.2, targetPdCutoffPct * 0.42 * (strictGeoAge ? 0.88 : 1.04));
  const estNetRoaPct = Math.max(1.1, 4.9 - estVintagePd * 0.45 + (primeSharePct - 40) * 0.02);
  const annualNetProfitCr = annualNewEnrCr * (estNetRoaPct / 100);

  return (
    <section className="space-y-4">
      <div className="bg-white border border-teal-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Part 4 · Underwriting Module → Model Creation Modules → Stacked HTML Output Reports
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Credit Card Data Science, AI &amp; Execution Reports
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('html_report')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'html_report'
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-cyan-50 hover:bg-cyan-100 text-teal-950 border-cyan-300'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>HTML Output Report Deck ({reportCount})</span>
          </button>
          {onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench('underwriting_woe_logreg')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-200 hover:bg-yellow-300 text-yellow-950 border border-yellow-400 whitespace-nowrap shrink-0"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Open Full Python Workbench</span>
            </button>
          )}
        </div>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_ml_scorecard_1795932268584.jpg"
        imageAlt="Data scientist and risk validator inspecting credit scorecard metrics and rising validation curves"
        title="FAQ: Regulated Financial ML Standards (SR 11-7 & ECOA)"
        scenes={ML_GUIDE_SCENES}
      />

      {/* Structured 3-Track Curriculum Navigation */}
      <div className="space-y-3">
        <div className="bg-white border border-teal-200 rounded-xl p-3 space-y-2.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
              Track 1 · Underwriting Foundation &amp; Sizing
            </span>
            <div className="flex flex-wrap gap-1 p-1 bg-teal-50 rounded-lg border border-teal-200">
              {UNDERWRITING_TRACK_TABS.map((t) => {
                const active = t.id === activeTab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-cyan-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
              Track 2 · Model Creation Modules (ML &amp; Frontier AI)
            </span>
            <div className="flex flex-wrap gap-1 p-1 bg-cyan-50/70 rounded-lg border border-cyan-200">
              {MODEL_CREATION_TABS.map((t) => {
                const active = t.id === activeTab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* TAB 1: Regulated ML Rules */}
        {activeTab === 'guidelines' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Worked Example: Point-in-Time (PIT) Snapshot vs. Target Leakage at Underwriting (T0 = Jan 31)"
              subtitle="Why SR 11-7 bans random CV and post-T0 features"
              headers={['Practice', 'Feature Used for Applicant Maya', 'Validation Result', 'Governance Verdict']}
              rows={[
                [
                  <strong key="c1" className="text-teal-800">Compliant PIT Feature</strong>,
                  'Bureau Utilization = 24% frozen on Jan 31 (before decision T0), tested on Oct–Dec OOT cohort',
                  <span key="v1" className="font-mono font-semibold text-slate-900">OOT AUC 0.78 · KS 42%</span>,
                  <span key="g1" className="font-semibold text-teal-700">PASS — Reproducible in production</span>,
                ],
                [
                  <strong key="c2" className="text-rose-700">Leaked / Random CV</strong>,
                  'Includes Feb 15 statement late-fee flag or random 5-fold CV mixing Q4 macro into Q1 train',
                  <span key="v2" className="font-mono font-semibold text-slate-900">Fake CV AUC 0.91 → Live 0.64</span>,
                  <span key="g2" className="font-semibold text-rose-700">FAIL — Future leakage &amp; vintage collapse</span>,
                ],
              ]}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white border border-teal-200 rounded-xl p-3.5 space-y-1.5 shadow-xs">
                <div className="font-display font-bold text-teal-800">1. Data Prep Rules</div>
                <p className="text-slate-600"><strong>Point-in-Time (PIT):</strong> Zero future leakage past T0.</p>
                <p className="text-slate-600"><strong>Thin-File Bins:</strong> Keep missing bureau separate from $0.</p>
                <p className="text-slate-600"><strong>Reject Inference:</strong> Correct selection bias on declined apps.</p>
              </div>
              <div className="bg-white border border-teal-200 rounded-xl p-3.5 space-y-1.5 shadow-xs">
                <div className="font-display font-bold text-teal-800">2. Feature &amp; Model Rules</div>
                <p className="text-slate-600"><strong>WoE &amp; IV (&gt;0.3):</strong> Monotonic linear log-odds bins.</p>
                <p className="text-slate-600"><strong>ECOA / Reg B:</strong> Audit Disparate Impact (<span className="font-mono">AIR &ge; 0.80</span>).</p>
                <p className="text-slate-600"><strong>Explainability:</strong> Deterministic Reason Codes on declines.</p>
              </div>
              <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3.5 space-y-1.5 shadow-xs">
                <div className="font-display font-bold text-yellow-950">3. Run Live PyTorch Labs</div>
                <p className="text-slate-700">Jump straight to any model variant:</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button type="button" onClick={() => setActiveTab('underwriting')} className="px-2 py-1 bg-white border border-teal-300 text-teal-900 font-semibold rounded-md hover:bg-teal-50">
                    Underwriting
                  </button>
                  <button type="button" onClick={() => setActiveTab('collections')} className="px-2 py-1 bg-white border border-teal-300 text-teal-900 font-semibold rounded-md hover:bg-teal-50">
                    Collections
                  </button>
                  <button type="button" onClick={() => setActiveTab('fraud')} className="px-2 py-1 bg-white border border-teal-300 text-teal-900 font-semibold rounded-md hover:bg-teal-50">
                    Fraud
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white border border-teal-200 rounded-xl p-3.5 shadow-xs space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display font-bold text-slate-900">
                  4. Policy Safety-Net Layering (Pre-Score &amp; Post-Score Deterministic Guardrails)
                </span>
                <span className="text-[11px] font-medium text-teal-800">
                  Statistical ML ranks probability; Credit Policy prevents structural failure
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="bg-teal-50/60 border border-teal-200 rounded-lg p-2.5">
                  <div className="font-semibold text-teal-900">DTI / FOIR Hard Cap</div>
                  <div className="text-slate-600 mt-0.5">Overrides passing PD scores if total EMI exceeds 45%–50% net income.</div>
                </div>
                <div className="bg-teal-50/60 border border-teal-200 rounded-lg p-2.5">
                  <div className="font-semibold text-teal-900">Bureau Score Floor</div>
                  <div className="text-slate-600 mt-0.5">External FICO/CIBIL minimums &amp; 60+ DPD knockouts block sub-floor edge cases.</div>
                </div>
                <div className="bg-yellow-50/70 border border-yellow-300 rounded-lg p-2.5">
                  <div className="font-semibold text-yellow-950">Acq. Fraud Cut-Off</div>
                  <div className="text-slate-700 mt-0.5">Synthetic ID / Fraud Score &ge; 750 auto-declines even pristine bureau profiles.</div>
                </div>
                <div className="bg-cyan-50/70 border border-cyan-200 rounded-lg p-2.5">
                  <div className="font-semibold text-teal-900">Live Open-to-Buy (OTB)</div>
                  <div className="text-slate-600 mt-0.5">Auth, CLI &amp; Shadow OTL verify positive OTB headroom before releasing funds.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Underwriting Module (Broken into 4 Easy-Learning Parts) */}
        {activeTab === 'underwriting' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <span className="text-xs text-slate-700">
                <strong className="text-slate-900">Underwriting Learning Path:</strong>{' '}
                Holistic Policy → Statistical &amp; PyTorch Model → Customer Segment Usage → Volume &amp; P&amp;L Sizing
              </span>
              <div className="inline-flex flex-wrap p-0.5 bg-teal-50 rounded-lg border border-teal-200 gap-0.5">
                {[
                  { id: 'policy' as UwSubPart, label: '1. Holistic Policy' },
                  { id: 'model' as UwSubPart, label: '2. Model & Code Lab' },
                  { id: 'segments' as UwSubPart, label: '3. Customer Segment Usage' },
                  { id: 'sizing' as UwSubPart, label: '4. Volume & Impact Sizing' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setUwPart(sub.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                      uwPart === sub.id ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-teal-950'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {uwPart === 'policy' && (
              <div className="space-y-3">
                <WorkedExampleTable
                  title="Part 1: Holistic Underwriting Policy Guardrails (Applied Before & After Scoring)"
                  subtitle="Age, Location/Geo, KYC/Fraud, Income/DTI, Bureau Floor & OTB Concentration"
                  headers={['Policy Gate', 'Deterministic Threshold', 'Why ML Alone Cannot Replace It', 'Python Config Enforcement']}
                  rows={[
                    [
                      <strong key="gp1" className="text-teal-800">1. Age Eligibility</strong>,
                      <span key="gt1" className="font-mono tabular-nums">21–68 yrs (75 FD/Wealth)</span>,
                      'Honors legal contract capacity & aligns credit tenure with active earning horizon.',
                      <code key="gc1" className="font-mono text-teal-900">min_age / max_age</code>,
                    ],
                    [
                      <strong key="gp2" className="text-teal-800">2. Location &amp; Geo-Grid</strong>,
                      'Serviceable PIN/ZIP · No OFAC/High-Fraud Clusters',
                      'Blocks unserviceable recovery zones, sanctioned jurisdictions & state rate/KYC conflicts.',
                      <code key="gc2" className="font-mono text-teal-900">restricted_geo_zones</code>,
                    ],
                    [
                      <strong key="gp3" className="text-rose-700">3. KYC &amp; Fraud Cut-Off</strong>,
                      <span key="gt3" className="font-mono tabular-nums">Acq Fraud &lt; 750 · 90d Cooling-Off</span>,
                      'Stops synthetic bust-outs & device farms that carry clean synthetic bureau profiles.',
                      <code key="gc3" className="font-mono text-teal-900">max_fraud_score</code>,
                    ],
                    [
                      <strong key="gp4" className="text-teal-800">4. Bureau Floor &amp; DTI</strong>,
                      <span key="gt4" className="font-mono tabular-nums">CIBIL &ge; 640/700 · DTI &le; 50%</span>,
                      'Prevents high-probability score passes from overloading cash flow or active 60+ DPD users.',
                      <code key="gc4" className="font-mono text-teal-900">min_cibil_floor / max_dti_cap</code>,
                    ],
                  ]}
                />
                <div className="bg-yellow-50/70 border border-yellow-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Next Step:</strong> Switch to <strong>2. Model &amp; Code Lab</strong> to see how <code className="font-mono">apply_policy_safety_nets()</code> enforces these exact Age, Geo, Fraud, Bureau &amp; DTI knockouts around PyTorch <code className="font-mono">CreditScoreNet</code>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setUwPart('model')}
                    className="px-3 py-1 rounded-md bg-teal-700 hover:bg-teal-600 text-white font-semibold whitespace-nowrap"
                  >
                    Go to Model &amp; Code Lab →
                  </button>
                </div>
              </div>
            )}

            {uwPart === 'model' && (
              <div className="space-y-3">
                <WorkedExampleTable
                  title="Part 2: Underwriting PD Model + PDO Calibration (Base=600 @ 20:1, PDO=+40)"
                  subtitle="WoE LogReg Challenger + Configurable PyTorch CreditScoreNet"
                  headers={['Applicant', 'Holistic Policy Inputs', 'PD & Calibrated PDO Score', 'Final Decision', 'Reason Code / Policy Output']}
                  rows={[
                    [
                      <strong key="u1" className="text-teal-800">Applicant A (Prime)</strong>,
                      <span key="p1" className="font-mono tabular-nums">Age 34 · Metro · CIBIL 785 · DTI 28% · Frd 190</span>,
                      <span key="d1" className="font-mono font-bold text-teal-800 tabular-nums">1.8% PD · PDO 658</span>,
                      <strong key="a1" className="text-teal-800">Approve (₹3.5L Line)</strong>,
                      'Clears PDO cutoff & passes Age, Geo, Fraud, Bureau & DTI policy gates.',
                    ],
                    [
                      <strong key="u2" className="text-rose-700">Applicant B (Score Decline)</strong>,
                      <span key="p2" className="font-mono tabular-nums">Age 29 · Metro · CIBIL 610 · Util 84% · PAY_0=2</span>,
                      <span key="d2" className="font-mono font-bold text-rose-700 tabular-nums">19.4% PD · PDO 509</span>,
                      <strong key="a2" className="text-rose-700">Decline (Bureau / PDO)</strong>,
                      'ECOA Codes: 1) High utilization (84%), 2) Recent DPD, 3) Below Bureau floor.',
                    ],
                    [
                      <strong key="u3" className="text-yellow-900">Applicant C (Policy Knockout)</strong>,
                      <span key="p3" className="font-mono tabular-nums">Age 31 · HIGH_FRAUD_CLUSTER · CIBIL 755 · Frd 810</span>,
                      <span key="d3" className="font-mono font-bold text-teal-800 tabular-nums">2.2% PD · PDO 646</span>,
                      <strong key="a3" className="text-rose-700">Policy Decline (Passed Score)</strong>,
                      'PDO 646 passes ML score, but Geo Cluster & Fraud 810 >= 750 trigger hard knockout.',
                    ],
                  ]}
                />
                <PythonLab
                  title={PYTHON_LABS.underwriting_woe_logreg.title}
                  subtitle={PYTHON_LABS.underwriting_woe_logreg.subtitle}
                  initialCode={PYTHON_LABS.underwriting_woe_logreg.code}
                  packages={PYTHON_LABS.underwriting_woe_logreg.packages}
                  scriptId="underwriting_woe_logreg"
                  reportCategory="Underwriting"
                  heightClass="h-64"
                />
              </div>
            )}

            {uwPart === 'segments' && (
              <WorkedExampleTable
                title="Part 3: Underwriting Model & Policy Usage by Customer Segment"
                subtitle="One scoring framework—calibrated cutoffs, line multipliers & Shadow OTL per segment"
                headers={['Customer Segment', 'Data & Model Routing', 'PDO Cutoff & Policy Overrides', 'Initial Line & Shadow OTL', 'Target Unit Economics']}
                rows={[
                  [
                    <strong key="seg1" className="text-teal-800">1. Super-Prime / Affluent</strong>,
                    'Thick Bureau (770+) + Income/Wealth docs',
                    <span key="sp1" className="font-mono tabular-nums">PDO &ge; 680 · Age 23–70 · DTI &le; 45%</span>,
                    '3.5x–4.5x Monthly Income + +30% Shadow OTL',
                    'Interchange, Travel FX & Co-brand anchor (+4.8% RoA).',
                  ],
                  [
                    <strong key="seg2" className="text-cyan-900">2. Salaried Core Prime</strong>,
                    'Bureau (700–769) + Employer/e-KYC',
                    <span key="sp2" className="font-mono tabular-nums">PDO &ge; 620 · Age 21–68 · DTI &le; 50%</span>,
                    '2.2x–3.0x Income + +12% Shadow OTL + 6m CLI path',
                    'Balanced Transactor + Healthy SmartEMI revolve (+3.9% RoA).',
                  ],
                  [
                    <strong key="seg3" className="text-yellow-900">3. New-to-Credit / Thin-File / Gig</strong>,
                    'Open Banking AA / CFPB 1033 Cash-Flow (OpenBankNet)',
                    <span key="sp3" className="font-mono tabular-nums">Cash-Flow PDO &ge; 600 · EOM Buf &ge; 1.2x EMI · 0 NSF</span>,
                    '₹35K–₹90K Starter Line (or 85% FD-Secured in restricted geos)',
                    'Expands approvals +20% without lifting 12m charge-offs.',
                  ],
                  [
                    <strong key="seg4" className="text-rose-700">4. Near-Prime / Edge</strong>,
                    'Bureau (640–699) + Strict Fraud & Velocity gate',
                    <span key="sp4" className="font-mono tabular-nums">PDO 586–619 · DTI &le; 42% · &le;2 Inq/6m</span>,
                    '1.0x–1.5x Low-and-Grow Line · 0% Shadow OTL',
                    'Strict EAD containment; graduate to Prime after 12m clean pay.',
                  ],
                ]}
              />
            )}

            {uwPart === 'sizing' && (
              <div className="space-y-3">
                <div className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start shadow-xs">
                  <div className="lg:col-span-5 space-y-3 text-xs">
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Part 4: Through-the-Door Volume &amp; P&amp;L Impact Sizer
                      </h3>
                      <p className="text-slate-600 mt-0.5">
                        Size how holistic policy filters and PD cutoffs translate application traffic into booked cards, annualized spend, ENR, and net profit.
                      </p>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-700">Monthly Applications Through-the-Door</span>
                        <span className="font-mono font-bold text-teal-900 tabular-nums">{totalApps.toLocaleString()}</span>
                      </div>
                      <input type="range" min={25} max={500} step={25} value={monthlyAppsK} onChange={(e) => setMonthlyAppsK(Number(e.target.value))} className="w-full accent-teal-600" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-700">Prime / Super-Prime Applicant Mix</span>
                        <span className="font-mono font-bold text-teal-900 tabular-nums">{primeSharePct}%</span>
                      </div>
                      <input type="range" min={25} max={75} step={5} value={primeSharePct} onChange={(e) => setPrimeSharePct(Number(e.target.value))} className="w-full accent-teal-600" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-slate-700">Underwriting 12m PD Approval Cutoff</span>
                        <span className="font-mono font-bold text-teal-900 tabular-nums">&le; {targetPdCutoffPct.toFixed(1)}%</span>
                      </div>
                      <input type="range" min={3.0} max={8.5} step={0.5} value={targetPdCutoffPct} onChange={(e) => setTargetPdCutoffPct(Number(e.target.value))} className="w-full accent-teal-600" />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => setStrictGeoAge(!strictGeoAge)}
                        className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          strictGeoAge
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-cyan-50 text-teal-900 border-cyan-200'
                        }`}
                      >
                        {strictGeoAge
                          ? 'Holistic Policy: Strict Age (21–68) + Serviceable Geo Grid'
                          : 'Relaxed Age/Geo Policy (Higher Volume, Higher Loss)'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-cyan-50/70 border border-cyan-200 rounded-xl p-3">
                      <div className="text-[11px] font-semibold text-teal-800">Policy-Cleared Funnel</div>
                      <div className="font-mono text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                        {policyClearedApps.toLocaleString()} / mo
                      </div>
                      <div className="text-[11px] text-slate-600 tabular-nums">
                        {(ageGeoPassRate * fraudDtiBureauPassRate * 100).toFixed(1)}% pass Age, Geo, Fraud, DTI &amp; Bureau
                      </div>
                    </div>
                    <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3">
                      <div className="text-[11px] font-semibold text-teal-800">Booked Cards / Year</div>
                      <div className="font-mono text-xl font-extrabold text-teal-900 mt-1 tabular-nums">
                        {(bookedCardsMonth * 12).toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-600 tabular-nums">
                        {bookedCardsMonth.toLocaleString()} / mo ({(modelApproveRate * 100).toFixed(1)}% model approve)
                      </div>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                      <div className="text-[11px] font-semibold text-yellow-900">Annual Spend Sizing</div>
                      <div className="font-mono text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                        ₹{annualNewSpendCr.toFixed(0)} Cr
                      </div>
                      <div className="text-[11px] text-slate-700 tabular-nums">
                        Avg ₹{(avgSpendPerCardYearInr / 1000).toFixed(0)}k / card / yr
                      </div>
                    </div>
                    <div className="bg-cyan-50/70 border border-cyan-200 rounded-xl p-3">
                      <div className="text-[11px] font-semibold text-teal-800">Ending Receivables (ENR)</div>
                      <div className="font-mono text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                        ₹{annualNewEnrCr.toFixed(0)} Cr
                      </div>
                      <div className="text-[11px] text-slate-600">28% annualized revolve/EMI</div>
                    </div>
                    <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3">
                      <div className="text-[11px] font-semibold text-rose-800">Vintage 12m Bad Rate</div>
                      <div className="font-mono text-xl font-extrabold text-rose-700 mt-1 tabular-nums">
                        {estVintagePd.toFixed(2)}%
                      </div>
                      <div className="text-[11px] text-slate-600">After policy safety nets</div>
                    </div>
                    <div className="bg-teal-700 text-white rounded-xl p-3">
                      <div className="text-[11px] font-semibold text-yellow-200">Net Pre-Tax Vintage Profit</div>
                      <div className="font-mono text-xl font-extrabold mt-1 tabular-nums">
                        ₹{annualNetProfitCr.toFixed(1)} Cr/yr
                      </div>
                      <div className="text-[11px] text-cyan-100 tabular-nums">
                        {estNetRoaPct.toFixed(2)}% Portfolio RoA
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Portfolio ECL & CCF */}
        {activeTab === 'ecl' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Worked Example: IFRS 9 / CECL Reserve Cliff on a $10,000 Credit Line (LGD = 76%)"
              subtitle="How Significant Increase in Credit Risk (SICR) & CCF multiply reserves"
              headers={['Account State', 'Balance & Undrawn', 'Empirical CCF → EAD', 'PD Horizon', 'Required ECL Reserve']}
              rows={[
                [
                  <strong key="s1" className="text-teal-800">Stage 1 (Current)</strong>,
                  <span key="b1" className="font-mono tabular-nums">$1,500 Bal · $8,500 Undrawn</span>,
                  <span key="e1" className="font-mono tabular-nums">CCF 63% → EAD $6,855</span>,
                  <span key="pd1" className="font-mono tabular-nums">12-Month PD = 1.2%</span>,
                  <strong key="r1" className="font-mono text-teal-800 tabular-nums">$62.52 (0.9% of Bal)</strong>,
                ],
                [
                  <strong key="s2" className="text-rose-700">Stage 2 (30 DPD + SICR)</strong>,
                  <span key="b2" className="font-mono tabular-nums">$6,500 Bal · $3,500 Undrawn</span>,
                  <span key="e2" className="font-mono tabular-nums">CCF 45% → EAD $8,075</span>,
                  <span key="pd2" className="font-mono tabular-nums">Lifetime PD = 28.0%</span>,
                  <strong key="r2" className="font-mono text-rose-700 tabular-nums">$1,718.36 (28x Jump!)</strong>,
                ],
              ]}
            />

            <div className="bg-white border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <span className="text-xs text-slate-700">
                <strong className="text-slate-900">ECL = PD × LGD × (Bal + CCF × Undrawn):</strong> Base vs. Stress
              </span>
              <div className="inline-flex p-0.5 bg-teal-50 rounded-lg border border-teal-200">
                <button
                  type="button"
                  onClick={() => setEclSubView('python')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    eclSubView === 'python' ? 'bg-teal-700 text-white' : 'text-slate-700'
                  }`}
                >
                  Live Python Lab
                </button>
                <button
                  type="button"
                  onClick={() => setEclSubView('simulator')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    eclSubView === 'simulator' ? 'bg-teal-700 text-white' : 'text-slate-700'
                  }`}
                >
                  CCF &amp; Stage Slider
                </button>
              </div>
            </div>

            {eclSubView === 'python' ? (
              <PythonLab
                title={PYTHON_LABS.portfolio_ecl_ccf.title}
                subtitle={PYTHON_LABS.portfolio_ecl_ccf.subtitle}
                initialCode={PYTHON_LABS.portfolio_ecl_ccf.code}
                packages={PYTHON_LABS.portfolio_ecl_ccf.packages}
                scriptId="portfolio_ecl_ccf"
                reportCategory="Lifecycle ML"
                heightClass="h-64"
              />
            ) : (
              <div className="bg-white border border-teal-200 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center shadow-xs">
                <div className="lg:col-span-7 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-600">Balance</span>
                      <span className="font-mono font-bold tabular-nums">${calcBalance.toLocaleString()}</span>
                    </div>
                    <input type="range" min={200} max={calcLimit} step={200} value={calcBalance} onChange={(e) => setCalcBalance(Number(e.target.value))} className="w-full accent-teal-600" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-600">Credit Limit</span>
                      <span className="font-mono font-bold tabular-nums">${calcLimit.toLocaleString()}</span>
                    </div>
                    <input type="range" min={2000} max={25000} step={500} value={calcLimit} onChange={(e) => { const lim = Number(e.target.value); setCalcLimit(lim); if (calcBalance > lim) setCalcBalance(lim); }} className="w-full accent-teal-600" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-600">12-Mo PD</span>
                      <span className="font-mono font-bold tabular-nums">{calcPd12m.toFixed(1)}%</span>
                    </div>
                    <input type="range" min={0.5} max={25} step={0.5} value={calcPd12m} onChange={(e) => setCalcPd12m(Number(e.target.value))} className="w-full accent-teal-600" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-600">Workout LGD</span>
                      <span className="font-mono font-bold tabular-nums">{calcLgd}%</span>
                    </div>
                    <input type="range" min={55} max={90} step={1} value={calcLgd} onChange={(e) => setCalcLgd(Number(e.target.value))} className="w-full accent-teal-600" />
                  </div>
                  <div className="col-span-2">
                    <button
                      type="button"
                      onClick={() => setCalcStage2(!calcStage2)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                        calcStage2 ? 'bg-rose-600 text-white border-rose-600' : 'bg-teal-50 text-teal-900 border-teal-300'
                      }`}
                    >
                      {calcStage2 ? 'Stage 2 Active (Lifetime PD Cliff)' : 'Stage 1 (12m PD) — Click to Trigger SICR'}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-cyan-50/50 border border-teal-200 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between"><span>Undrawn Limit</span><span className="font-mono font-bold">${undrawn.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>Empirical CCF</span><span className="font-mono font-bold text-teal-800">{(estCcf * 100).toFixed(1)}%</span></div>
                  <div className="flex justify-between"><span>EAD</span><span className="font-mono font-bold">${ead.toFixed(0)}</span></div>
                  <div className="pt-2 border-t border-teal-200 flex justify-between text-sm">
                    <span className="font-bold">ECL Reserve</span>
                    <span className="font-mono font-bold text-rose-700">${eclDollars.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Collections Variants (Auto-Cure, Cure, Recovery & Portfolio Sale Criteria) */}
        {activeTab === 'collections' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Collections Strategy Variants: Auto-Cure · Active Cure · Recovery · Portfolio Sale Criteria"
              subtitle="How survival/cure models route 1–180+ DPD cohorts and evaluate forward-flow debt sales"
              headers={['Model Variant', 'Delinquency & Risk Signal', 'Survival / Recovery Model Output', 'Treatment & Portfolio Sale Rule']}
              rows={[
                [
                  <strong key="v1" className="text-teal-800">Auto-Cure (1–29 DPD)</strong>,
                  'First slip, CIBIL > 680, prior UPI autopay',
                  <span key="m1" className="font-mono tabular-nums">P(Self-Cure 30d) = 79% · Uplift +3%</span>,
                  'Automated ₹12 / $0.20 SMS/UPI link; zero dialing cost.',
                ],
                [
                  <strong key="v2" className="text-cyan-900">Active Cure (30–59 DPD)</strong>,
                  '₹85k bal · PAY_0=2 · prior 30-DPD',
                  <span key="m2" className="font-mono tabular-nums">Base Cure 46% → +15% with Agent Call</span>,
                  <strong key="d2" className="text-teal-800">Voice Agent + SmartEMI (+₹9.7k Net NPV)</strong>,
                ],
                [
                  <strong key="v3" className="text-yellow-900">Recovery &amp; Workout (60–150 DPD)</strong>,
                  'Chronic distress, broken Promise-to-Pay',
                  <span key="m3" className="font-mono tabular-nums">P(Full Cure) &lt; 18% · Est. Recovery 42%</span>,
                  'Offer 65% lump-sum settlement or 24m Hardship Plan before 180-DPD CO.',
                ],
                [
                  <strong key="v4" className="text-rose-700">Portfolio Sale (180+ DPD Post-CO)</strong>,
                  'Charged-off tail, stale RPC, legal cost > 35%',
                  <span key="m4" className="font-mono tabular-nums">Internal Net PV = 7.5¢/$ vs Buyer Bid 11.5¢/$</span>,
                  <strong key="d4" className="text-rose-700">SELL via Forward-Flow Debt Agreement (+4¢/$ uplift)</strong>,
                ],
              ]}
            />
            <PythonLab
              title={PYTHON_LABS.collections_survival.title}
              subtitle={PYTHON_LABS.collections_survival.subtitle}
              initialCode={PYTHON_LABS.collections_survival.code}
              packages={PYTHON_LABS.collections_survival.packages}
              scriptId="collections_survival"
              reportCategory="Lifecycle ML"
              heightClass="h-72"
            />
          </div>
        )}

        {/* TAB 5: Fraud */}
        {activeTab === 'fraud' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Worked Example: Sub-50ms Authorization Scoring + Open-to-Buy (OTB) & Proprietary Fraud Gates"
              subtitle="PyTorch FraudAutoencoder + FraudMLP paired with live OTB sufficiency & score cut-offs"
              headers={['Authorization Event', 'Real-Time Features & OTB', 'Fraud Score & Anomaly', 'Action', 'Unit P&L / Policy Outcome']}
              rows={[
                [
                  <strong key="f1" className="text-teal-800">Txn #1: Airline ($480)</strong>,
                  'Device biometric · Home city · Live OTB $4,200 (OK)',
                  <span key="fs1" className="font-mono tabular-nums">Score 140 · Anomaly 0.12 · PD 0.3%</span>,
                  <strong key="fa1" className="text-teal-800">Approve Instantly</strong>,
                  'Earns ~$10 interchange; avoids $18 false-decline attrition cost.',
                ],
                [
                  <strong key="f2" className="text-rose-700">Txn #2: Electronics CNP ($1,150)</strong>,
                  '2:14 AM · Emulator · 1,400 km jump · Live OTB $3,800',
                  <span key="fs2" className="font-mono tabular-nums">Score 910 (&ge;850) · Anomaly 0.94</span>,
                  <strong key="fa2" className="text-rose-700">Hard Decline (Fraud Gate)</strong>,
                  'Exceeds 850 proprietary fraud cutoff; prevents full chargeback loss.',
                ],
                [
                  <strong key="f3" className="text-yellow-900">Txn #3: Retail ($1,950)</strong>,
                  'Known device · 82% Util · Live OTB $1,200 (0% Shadow)',
                  <span key="fs3" className="font-mono tabular-nums">Score 180 · Anomaly 0.14 (Clean)</span>,
                  <strong key="fa3" className="text-rose-700">Decline (Insufficient OTB)</strong>,
                  'Genuine swipe blocked by OTB safety net; in-app UPI/ACH paydown frees limit.',
                ],
              ]}
            />
            <PythonLab
              title={PYTHON_LABS.fraud_realtime_anomaly.title}
              subtitle={PYTHON_LABS.fraud_realtime_anomaly.subtitle}
              initialCode={PYTHON_LABS.fraud_realtime_anomaly.code}
              packages={PYTHON_LABS.fraud_realtime_anomaly.packages}
              scriptId="fraud_realtime_anomaly"
              reportCategory="Lifecycle ML"
              heightClass="h-72"
            />
          </div>
        )}

        {/* TAB 6: SoW, Churn & CLV */}
        {activeTab === 'sow_clv' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Worked Example: Share of Wallet (SoW) Opportunity Gap & 60-Month CLV Strategy"
              subtitle="Multi-Task PyTorch Network predicts Churn + Spend Share simultaneously"
              headers={['Cardholder Segment', 'Wallet & Engagement', '12m Churn Prob', '60m Discounted CLV', 'Portfolio Playbook']}
              rows={[
                [
                  <strong key="sow1" className="text-teal-800">Core Franchise (Protect)</strong>,
                  <span key="sw1" className="font-mono tabular-nums">₹18L income · 62% SoW · 6 categories</span>,
                  <span key="sc1" className="font-mono text-teal-800 tabular-nums">7.0% Churn</span>,
                  <strong key="sv1" className="font-mono text-teal-800 tabular-nums">₹68,000 NPV</strong>,
                  'UPI Autopay + travel perks to preserve card primacy.',
                ],
                [
                  <strong key="sow2" className="text-yellow-900">High Wallet Gap / At-Risk</strong>,
                  <span key="sw2" className="font-mono tabular-nums">₹22L income · 14% SoW · ₹5.8L Gap</span>,
                  <span key="sc2" className="font-mono text-rose-700 tabular-nums">28.0% Churn</span>,
                  <strong key="sv2" className="font-mono text-yellow-900 tabular-nums">₹18K → ₹52K upside</strong>,
                  'Trigger 5% grocery/dining spend-stimulation bonus.',
                ],
              ]}
            />
            <PythonLab
              title={PYTHON_LABS.sow_churn_clv.title}
              subtitle={PYTHON_LABS.sow_churn_clv.subtitle}
              initialCode={PYTHON_LABS.sow_churn_clv.code}
              packages={PYTHON_LABS.sow_churn_clv.packages}
              scriptId="sow_churn_clv"
              reportCategory="Lifecycle ML"
              heightClass="h-72"
            />
          </div>
        )}

        {/* TAB 7: Line Assignment, Shadow OTL & Dual / K-Means Customer Segmentation */}
        {activeTab === 'line_segmentation' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <span className="text-xs text-slate-700">
                <strong className="text-slate-900">Select Exercise:</strong> Supervised PyTorch Line &amp; Shadow OTL vs. Unsupervised K-Means Cluster Naming
              </span>
              <div className="inline-flex p-0.5 bg-teal-50 rounded-lg border border-teal-200">
                <button
                  type="button"
                  onClick={() => setLineSegSubView('pytorch')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    lineSegSubView === 'pytorch' ? 'bg-teal-700 text-white' : 'text-slate-700'
                  }`}
                >
                  1. PyTorch Line &amp; Shadow OTL
                </button>
                <button
                  type="button"
                  onClick={() => setLineSegSubView('kmeans')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    lineSegSubView === 'kmeans' ? 'bg-teal-700 text-white' : 'text-slate-700'
                  }`}
                >
                  2. K-Means Cluster Naming
                </button>
              </div>
            </div>

            {lineSegSubView === 'pytorch' ? (
              <>
                <WorkedExampleTable
                  title="Worked Example: Printed Line + Shadow Over-the-Line (OTL) & Dual Segmentation"
                  subtitle="PyTorch LineAndShadowNet + Profitability (RAM) × Spend Profile Offer & Variant Engine"
                  headers={['Cardholder Profile', 'Printed Line + Shadow OTL', 'Profitability Segment', 'Spend Profile → Card Variant', 'Offer Value Cap']}
                  rows={[
                    [
                      <strong key="ls1" className="text-teal-800">Rohan (CIBIL 790 · Pay 100%)</strong>,
                      <span key="lsl1" className="font-mono tabular-nums">₹3.5L Printed + 30% Shadow → ₹4.55L OTL</span>,
                      <span key="lsp1" className="font-semibold text-teal-800">High-Spend Transactor (+₹26k RAM)</span>,
                      'Travel & FX → Miles / Metal Zero-FX Variant',
                      <strong key="lso1" className="font-mono text-teal-800 tabular-nums">Up to ₹12,000/yr + Lounge</strong>,
                    ],
                    [
                      <strong key="ls2" className="text-yellow-900">Priya (CIBIL 725 · Pay 55%)</strong>,
                      <span key="lsl2" className="font-mono tabular-nums">₹1.8L Printed + 12% Shadow → ₹2.02L OTL</span>,
                      <span key="lsp2" className="font-semibold text-cyan-900">Healthy Revolver (+₹18k RAM)</span>,
                      'Big-Ticket EMI → Flexi-EMI & Loan-on-Card',
                      <strong key="lso2" className="font-mono text-yellow-900 tabular-nums">₹3,200/yr + 14% SmartEMI</strong>,
                    ],
                    [
                      <strong key="ls3" className="text-rose-700">Kabir (CIBIL 640 · Util 86%)</strong>,
                      <span key="lsl3" className="font-mono tabular-nums">₹65K Printed + 0% Shadow (Hard Cap)</span>,
                      <span key="lsp3" className="font-semibold text-rose-700">Stressed Revolver (-₹4.2k RAM)</span>,
                      'Hold / No Upgrade → Hardship Restructure',
                      <strong key="lso3" className="font-mono text-rose-700 tabular-nums">₹0 Promo · CLD Watch</strong>,
                    ],
                  ]}
                />
                <PythonLab
                  title={PYTHON_LABS.line_shadow_segmentation.title}
                  subtitle={PYTHON_LABS.line_shadow_segmentation.subtitle}
                  initialCode={PYTHON_LABS.line_shadow_segmentation.code}
                  packages={PYTHON_LABS.line_shadow_segmentation.packages}
                  scriptId="line_shadow_segmentation"
                  reportCategory="Lifecycle ML"
                  heightClass="h-72"
                />
              </>
            ) : (
              <>
                <WorkedExampleTable
                  title="Worked Example: Unsupervised K-Means Centroid Profiling & Segment Naming (k = 4)"
                  subtitle="StandardScaler + KMeans + Silhouette Validation → Automated Banking Persona Assignment"
                  headers={['K-Means Cluster Centroid', 'Avg Monthly Spend & Util', 'Dominant Affinity', 'Assigned Segment Name', 'Variant & Offer Budget']}
                  rows={[
                    [
                      <strong key="k1" className="text-teal-800">Cluster A (Low Util · Full Pay)</strong>,
                      <span key="ku1" className="font-mono tabular-nums">₹75K/mo · 14% Util · 96% Pay/Bill</span>,
                      '48% Travel & International FX',
                      <strong key="kn1" className="text-teal-800">Affluent Travel Transactors</strong>,
                      'Metal Zero-FX Miles · ₹12,000/yr + Lounge',
                    ],
                    [
                      <strong key="k2" className="text-cyan-900">Cluster B (High Frequency)</strong>,
                      <span key="ku2" className="font-mono tabular-nums">₹24K/mo · 28% Util · 85% Pay/Bill</span>,
                      '64% UPI & Everyday Grocery',
                      <strong key="kn2" className="text-cyan-900">Everyday UPI &amp; Essentials</strong>,
                      'RuPay UPI 5% Cashback · ₹2,400/yr Grocery Boost',
                    ],
                    [
                      <strong key="k3" className="text-yellow-900">Cluster C (Mid-Util · EMI)</strong>,
                      <span key="ku3" className="font-mono tabular-nums">₹44K/mo · 50% Util · 52% Pay/Bill</span>,
                      '48% Electronics / Planned EMI',
                      <strong key="kn3" className="text-yellow-900">Healthy EMI &amp; Retail Revolvers</strong>,
                      'Flexi-EMI / Loan-on-Card · ₹4,500/yr + 14% SmartEMI',
                    ],
                    [
                      <strong key="k4" className="text-rose-700">Cluster D (Max Util · Min Due)</strong>,
                      <span key="ku4" className="font-mono tabular-nums">₹31K/mo · 84% Util · 18% Pay/Bill</span>,
                      'High Util + Cash/EMI Strain',
                      <strong key="kn4" className="text-rose-700">Stressed High-Util Revolvers</strong>,
                      'CLD Watch / Hardship EMI · ₹0 Promo (0% Shadow)',
                    ],
                  ]}
                />
                <PythonLab
                  title={PYTHON_LABS.kmeans_segmentation.title}
                  subtitle={PYTHON_LABS.kmeans_segmentation.subtitle}
                  initialCode={PYTHON_LABS.kmeans_segmentation.code}
                  packages={PYTHON_LABS.kmeans_segmentation.packages}
                  scriptId="kmeans_segmentation"
                  reportCategory="Lifecycle ML"
                  heightClass="h-72"
                />
              </>
            )}
          </div>
        )}

        {/* TAB 8: Monitoring & Checklist */}
        {activeTab === 'monitoring_checklist' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Worked Example: SR 11-7 Quarterly Drift Trigger (Development Baseline vs. Q4 Macro Shift)"
              subtitle="Green (<0.10) · Amber (0.10–0.25) · Red (>0.25 Recalibrate)"
              headers={['Cohort', 'Tail Score Share', 'Score PSI / Util CSI', 'KS Separation', 'Governance Action']}
              rows={[
                [
                  <strong key="m1" className="text-slate-900">Dev Baseline (OOT0)</strong>,
                  <span key="ms1" className="font-mono tabular-nums">10.0% in high-risk tail</span>,
                  <span key="mp1" className="font-mono tabular-nums">PSI 0.00 · CSI 0.00</span>,
                  <span key="mk1" className="font-mono text-teal-800 tabular-nums">KS = 44.2%</span>,
                  'Baseline production deployment approved.',
                ],
                [
                  <strong key="m2" className="text-rose-700">Q4 Production (Inflation Shift)</strong>,
                  <span key="ms2" className="font-mono tabular-nums">21.5% in high-risk tail</span>,
                  <span key="mp2" className="font-mono font-bold text-rose-700 tabular-nums">PSI 0.31 · CSI 0.28</span>,
                  <span key="mk2" className="font-mono text-rose-700 tabular-nums">KS = 33.4% (-10.8pp)</span>,
                  <strong key="ma2" className="text-rose-700">RED TRIGGER — Recalibrate intercept &amp; cutoffs</strong>,
                ],
              ]}
            />

            <div className="bg-white border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <span className="text-xs text-slate-700">
                <strong className="text-slate-900">SR 11-7 Validation:</strong> Monitor PSI/CSI drift quarterly and verify all 9 compliance gates.
              </span>
              <div className="inline-flex p-0.5 bg-teal-50 rounded-lg border border-teal-200">
                <button
                  type="button"
                  onClick={() => setMonSubView('python')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    monSubView === 'python' ? 'bg-teal-700 text-white' : 'text-slate-700'
                  }`}
                >
                  PSI / CSI Python Lab
                </button>
                <button
                  type="button"
                  onClick={() => setMonSubView('checklist')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    monSubView === 'checklist' ? 'bg-teal-700 text-white' : 'text-slate-700'
                  }`}
                >
                  Audit Checklist ({completedCount}/{REGULATORY_CHECKLIST.length})
                </button>
              </div>
            </div>

            {monSubView === 'python' ? (
              <PythonLab
                title={PYTHON_LABS.monitoring_psi_drift.title}
                subtitle={PYTHON_LABS.monitoring_psi_drift.subtitle}
                initialCode={PYTHON_LABS.monitoring_psi_drift.code}
                packages={PYTHON_LABS.monitoring_psi_drift.packages}
                scriptId="monitoring_psi_drift"
                reportCategory="Governance"
                heightClass="h-64"
              />
            ) : (
              <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
                <div className="px-4 py-2.5 border-b border-teal-200 bg-teal-50/70 flex items-center justify-between">
                  <span className="font-display text-xs font-bold text-slate-900">
                    Regulatory Validation Checklist ({completedCount} / {REGULATORY_CHECKLIST.length} Verified)
                  </span>
                  <button
                    type="button"
                    onClick={handleExportChecklist}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export MD</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-teal-100">
                  {REGULATORY_CHECKLIST.map((item) => {
                    const checked = !!checkedIds[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCheck(item.id)}
                        className={`text-left p-3 flex items-start gap-2.5 bg-white hover:bg-teal-50/40 ${
                          checked ? 'bg-teal-50/30' : ''
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {checked ? <CheckSquare className="w-4 h-4 text-teal-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold text-teal-800">{item.pillar} · {item.criticality}</div>
                          <div className={`text-xs font-medium ${checked ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                            {item.requirement}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: Disputes & CE 3.0 Model Creation */}
        {activeTab === 'disputes' && (
          <div className="space-y-3">
            <WorkedExampleTable
              title="Model Creation 07: Dispute Representment Win Model & RDR vs. Fight EV"
              subtitle="Visa Compelling Evidence 3.0 RepresentmentWinNet + PDO Win Score"
              headers={['Dispute Ticket', 'CE 3.0 Telemetry Signals', 'Model Output', 'EV Decision']}
              rows={[
                [
                  <strong key="dp1" className="text-teal-800">$285 E-Com Friendly Fraud</strong>,
                  '2 prior settled txns >= 120d on matching Device & IP',
                  <span key="dm1" className="font-mono tabular-nums">P(Win) = 78% · PDO Win 648</span>,
                  <strong key="dd1" className="text-teal-800">FIGHT Representment (+$172 Net EV)</strong>,
                ],
                [
                  <strong key="dp2" className="text-rose-700">$24 Low-Ticket CNP</strong>,
                  'No matching prior history; network fee $15',
                  <span key="dm2" className="font-mono tabular-nums">P(Win) = 32% · PDO Win 542</span>,
                  <strong key="dd2" className="text-rose-700">AUTO-WRITE-OFF / RDR (Saves $15 fee)</strong>,
                ],
              ]}
            />
            <PythonLab
              title={PYTHON_LABS.dispute_chargeback_roi.title}
              subtitle={PYTHON_LABS.dispute_chargeback_roi.subtitle}
              initialCode={PYTHON_LABS.dispute_chargeback_roi.code}
              packages={PYTHON_LABS.dispute_chargeback_roi.packages}
              scriptId="dispute_chargeback_roi"
              reportCategory="Lifecycle ML"
              heightClass="h-72"
            />
          </div>
        )}

        {/* TAB: Frontier AI Model Creation Suite */}
        {activeTab === 'frontier_ai' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <span className="text-xs text-slate-700">
                <strong className="text-slate-900">Frontier AI Model Creation Modules:</strong>{' '}
                Run deep sequence, graph, LLM guardrail, and Open Banking pipelines—all outputs stack into the HTML Report Deck.
              </span>
              <div className="inline-flex flex-wrap p-0.5 bg-teal-50 rounded-lg border border-teal-200 gap-0.5">
                {[
                  { id: 'tabformer' as FrontierAiSub, label: '1. TabFormer Sequence' },
                  { id: 'graphsage' as FrontierAiSub, label: '2. GraphSAGE Mule Rings' },
                  { id: 'llm' as FrontierAiSub, label: '3. Guardrailed LLM' },
                  { id: 'open_banking' as FrontierAiSub, label: '4. Open Banking / UPI' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setFrontierSub(sub.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                      frontierSub === sub.id ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-teal-950'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {frontierSub === 'tabformer' && (
              <PythonLab
                title={PYTHON_LABS.tabformer_sequence.title}
                subtitle={PYTHON_LABS.tabformer_sequence.subtitle}
                initialCode={PYTHON_LABS.tabformer_sequence.code}
                packages={PYTHON_LABS.tabformer_sequence.packages}
                scriptId="tabformer_sequence"
                reportCategory="Frontier AI"
                heightClass="h-72"
              />
            )}
            {frontierSub === 'graphsage' && (
              <PythonLab
                title={PYTHON_LABS.graphsage_fraud_ring.title}
                subtitle={PYTHON_LABS.graphsage_fraud_ring.subtitle}
                initialCode={PYTHON_LABS.graphsage_fraud_ring.code}
                packages={PYTHON_LABS.graphsage_fraud_ring.packages}
                scriptId="graphsage_fraud_ring"
                reportCategory="Frontier AI"
                heightClass="h-72"
              />
            )}
            {frontierSub === 'llm' && (
              <PythonLab
                title={PYTHON_LABS.llm_compliant_comms.title}
                subtitle={PYTHON_LABS.llm_compliant_comms.subtitle}
                initialCode={PYTHON_LABS.llm_compliant_comms.code}
                packages={PYTHON_LABS.llm_compliant_comms.packages}
                scriptId="llm_compliant_comms"
                reportCategory="Frontier AI"
                heightClass="h-72"
              />
            )}
            {frontierSub === 'open_banking' && (
              <PythonLab
                title={PYTHON_LABS.open_banking_upi_credit.title}
                subtitle={PYTHON_LABS.open_banking_upi_credit.subtitle}
                initialCode={PYTHON_LABS.open_banking_upi_credit.code}
                packages={PYTHON_LABS.open_banking_upi_credit.packages}
                scriptId="open_banking_upi_credit"
                reportCategory="Frontier AI"
                heightClass="h-72"
              />
            )}
          </div>
        )}

        {/* TAB: Separate HTML-Based Output Report Module */}
        {activeTab === 'html_report' && (
          <HtmlReportModule
            onOpenWorkbench={
              onOpenWorkbench
                ? (labId) => onOpenWorkbench(labId ?? 'underwriting_woe_logreg')
                : undefined
            }
          />
        )}
      </div>
    </section>
  );
};
