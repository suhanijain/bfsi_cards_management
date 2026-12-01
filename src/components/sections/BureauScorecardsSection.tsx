import React, { useState } from 'react';
import { ShieldCheck, Sliders, ArrowUpRight } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import type { DsTab } from './DataScienceLabSection';

interface BureauScorecardsProps {
  onOpenDataScience?: (tab: DsTab) => void;
  onOpenWorkbench?: (labId?: string) => void;
}

const BUREAU_FAQ_SCENES: ComicScene[] = [
  {
    id: 'faq-big2',
    label: 'FAQ 1: Top 2 Factors',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'Why does a bureau score drop sharply after one high-balance month even when the statement is paid in full on the due date?',
      },
      {
        speaker: 'Rohan',
        role: 'Credit Advisor',
        side: 'right',
        line: 'Payment History (35%–41%) and Utilization (20%–30%) drive ~65% of the score. Issuers report balances on statement closing date before the due date—keeping statement-close utilization below 10%–30% preserves score stability.',
      },
    ],
    takeaway: 'On-time payments + low statement-close utilization control ~65% of your bureau score.',
  },
  {
    id: 'faq-bureaus',
    label: 'FAQ 2: Experian vs TU vs FICO',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'Why do Experian, TransUnion, and FICO return different scores from the same underlying card tradelines?',
      },
      {
        speaker: 'Rohan',
        role: 'Credit Advisor',
        side: 'right',
        line: 'Classic FICO 8 evaluates a static monthly snapshot, whereas TransUnion CreditVision and FICO 10T score 24-month trended payoff momentum—and Experian Boost incorporates utility and rent cashflows for thin-file applicants.',
      },
    ],
    takeaway: 'Trended 24m payoff data & Experian Boost cashflows expand approvals beyond classic static FICO.',
  },
];

interface BureauRow {
  bureau: string;
  flagshipModels: string;
  scoreRange: string;
  minHistory: string;
  keyDifferentiator: string;
  cardUnderwritingRole: string;
}

const BUREAU_OVERVIEW: BureauRow[] = [
  {
    bureau: 'FICO (Fair Isaac)',
    flagshipModels: 'FICO Score 8, 9, Bankcard 8/9, 10T',
    scoreRange: '300 – 850 (Bankcard: 250–900)',
    minHistory: '6+ months & 1 tradeline reported in last 6m',
    keyDifferentiator: 'Static snapshot weights (8/9); FICO 10T adds 24-month trended balance trajectory (paying down vs rising debt).',
    cardUnderwritingRole: 'Primary cutoff used by ~90% of top US card issuers (Prime cutoff typically 670+; Super-Prime 740+).',
  },
  {
    bureau: 'Experian',
    flagshipModels: 'Experian FICO + VantageScore 4.0 + Experian Boost',
    scoreRange: '300 – 850',
    minHistory: '1+ month (via VS) or instant with Boost',
    keyDifferentiator: 'Consumer-permissioned Experian Boost injects on-time utility, telecom, rent, and streaming cashflows directly into the file.',
    cardUnderwritingRole: 'Expands approval rates for Gen-Z / thin-file applicants without diluting prime delinquency controls.',
  },
  {
    bureau: 'TransUnion',
    flagshipModels: 'CreditVision · VantageScore 4.0 · CIBIL (India)',
    scoreRange: '300 – 850 (CIBIL: 300–900)',
    minHistory: '1+ month (VS) / 6m (CIBIL)',
    keyDifferentiator: 'Pioneered 24–36 month trended attributes (Aggregate Excess Payment Ratio) separating Transactors from Revolvers.',
    cardUnderwritingRole: 'Powers line-assignment, balance-transfer pricing, and early-warning portfolio refresh models globally.',
  },
  {
    bureau: 'VantageScore (Joint Bureau)',
    flagshipModels: 'VantageScore 3.0 & 4.0 (Experian · TU · Equifax)',
    scoreRange: '300 – 850',
    minHistory: '1 month history (scores ~33M more adults)',
    keyDifferentiator: 'Uses machine learning + trended bureau data across all three bureaus with identical weighting calibration.',
    cardUnderwritingRole: 'Widely adopted by fintech challengers, pre-qualification soft-pull engines, and near-prime card issuers.',
  },
];

interface FactorWeightRow {
  factor: string;
  ficoWeight: string;
  vantage4Weight: string;
  experianNuance: string;
  transunionNuance: string;
  cardholderAction: string;
}

const FACTOR_WEIGHTS: FactorWeightRow[] = [
  {
    factor: 'Payment History (Delinquencies)',
    ficoWeight: '35%',
    vantage4Weight: '41%',
    experianNuance: 'Boost adds positive utility/phone payments (misses ignored on Boost)',
    transunionNuance: 'Weights recent 30/60/90 DPD severity & recovery velocity',
    cardholderAction: 'Set autopay for at least Minimum Due; one 30-DPD drops prime scores 60–100 pts.',
  },
  {
    factor: 'Credit Utilization & Balances',
    ficoWeight: '30% (Amounts Owed)',
    vantage4Weight: '20% Util + 6% Balances + 2% Avail.',
    experianNuance: 'Tracks both per-card and aggregate utilization at statement close',
    transunionNuance: 'CreditVision tracks 24m Aggregate Excess Payment (Transactor vs Revolver)',
    cardholderAction: 'Keep statement utilization below 10%–30%; pay early before statement close.',
  },
  {
    factor: 'Length / Depth of Credit History',
    ficoWeight: '15%',
    vantage4Weight: '20% (Depth of Credit)',
    experianNuance: 'Measures Average Age of Accounts (AAoA) & oldest open card',
    transunionNuance: 'Combines account tenure with seasoned revolving vs installment depth',
    cardholderAction: 'Never close your oldest no-annual-fee credit card—keep it active with a small charge.',
  },
  {
    factor: 'Credit Mix (Revolving + Installment)',
    ficoWeight: '10%',
    vantage4Weight: 'Bundled inside 20% Depth',
    experianNuance: 'Rewards managing both revolving cards & fixed installment loans',
    transunionNuance: 'Differentiates retail store cards vs prime bankcards vs auto/mortgage',
    cardholderAction: 'Only add diverse credit organically; never take a loan solely for mix points.',
  },
  {
    factor: 'New Credit & Hard Inquiries',
    ficoWeight: '10%',
    vantage4Weight: '11% (Recent Credit)',
    experianNuance: 'Hard pulls impact score ~12 months (remain visible 24 months)',
    transunionNuance: 'Velocity flags multiple recent card openings (e.g., feeds Chase 5/24)',
    cardholderAction: 'Use soft-pull pre-qualification tools first; space out applications by 3–6 months.',
  },
];

export const BureauScorecardsSection: React.FC<BureauScorecardsProps> = ({
  onOpenDataScience,
  onOpenWorkbench,
}) => {
  const [utilPct, setUtilPct] = useState<number>(18);
  const [hasLate30, setHasLate30] = useState<boolean>(false);
  const [avgAgeYrs, setAvgAgeYrs] = useState<number>(4.5);
  const [inquiries12m, setInquiries12m] = useState<number>(1);
  const [boostActive, setBoostActive] = useState<boolean>(true);

  const baseScore = 715;
  const utilAdj = utilPct <= 10 ? 28 : utilPct <= 30 ? 8 : utilPct <= 50 ? -24 : -68;
  const lateAdjFico = hasLate30 ? -78 : 16;
  const lateAdjVs = hasLate30 ? -90 : 20;
  const ageAdj = Math.round((avgAgeYrs - 3) * 6.5);
  const inqAdj = -inquiries12m * 7;
  const boostAdj = boostActive ? 11 : 0;

  const estFico = Math.min(850, Math.max(480, baseScore + utilAdj + lateAdjFico + ageAdj + inqAdj));
  const estVs4 = Math.min(850, Math.max(480, baseScore + Math.round(utilAdj * 0.85) + lateAdjVs + Math.round(ageAdj * 1.15) + inqAdj + boostAdj));

  const getTier = (score: number) =>
    score >= 740
      ? { label: 'Super-Prime', cls: 'text-emerald-700' }
      : score >= 670
        ? { label: 'Prime', cls: 'text-teal-700' }
        : score >= 580
          ? { label: 'Near-Prime', cls: 'text-yellow-900' }
          : { label: 'Subprime / Secured', cls: 'text-rose-700' };

  const ficoTier = getTier(estFico);
  const vsTier = getTier(estVs4);

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 3.3 · FICO · Experian · TransUnion · VantageScore
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Bureau Scorecards &amp; Factor Weight Contributions
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100/90 border border-yellow-300 rounded-lg text-xs font-semibold text-teal-950 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
            <span>Payment History + Utilization = 61%–65% of Score</span>
          </div>
          {onOpenDataScience && (
            <button
              type="button"
              onClick={() => onOpenDataScience('underwriting')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-600 shrink-0"
            >
              <span>Underwriting PD Lab</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench('underwriting_woe_logreg')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-cyan-300 text-teal-900 hover:bg-cyan-50 shrink-0"
            >
              <span>Workbench</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_bureau_scorecard_1795937023788.jpg"
        imageAlt="Credit advisor showing bureau scorecard gauge to a business professional"
        title="FAQ: How Experian, TransUnion & FICO Score Credit Portfolios"
        scenes={BUREAU_FAQ_SCENES}
      />

      <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-slate-900">
            1. Overview of Major Credit Bureau Scorecards
          </h2>
          <span className="text-xs text-teal-900 font-medium">FICO vs. Experian vs. TransUnion vs. VantageScore</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                <th className="py-2.5 px-3.5">Bureau / Model</th>
                <th className="py-2.5 px-3.5">Flagship Models</th>
                <th className="py-2.5 px-3.5">Range &amp; Min File</th>
                <th className="py-2.5 px-3.5">Key Methodology Edge</th>
                <th className="py-2.5 px-3.5">Role in Card Underwriting</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyan-100">
              {BUREAU_OVERVIEW.map((row, i) => (
                <tr key={row.bureau} className={i === 0 ? 'bg-yellow-50/70 hover:bg-yellow-100/50' : 'hover:bg-cyan-50/35'}>
                  <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">
                    {row.bureau}
                  </td>
                  <td className="py-2.5 px-3.5 align-top font-semibold text-teal-900">
                    {row.flagshipModels}
                  </td>
                  <td className="py-2.5 px-3.5 align-top">
                    <div className="font-mono font-semibold text-slate-900 tabular-nums">{row.scoreRange}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{row.minHistory}</div>
                  </td>
                  <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                    {row.keyDifferentiator}
                  </td>
                  <td className="py-2.5 px-3.5 align-top text-emerald-900 font-medium leading-snug max-w-xs">
                    {row.cardUnderwritingRole}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-slate-900">
            2. Factor Weightings &amp; Bureau-Specific Signals
          </h2>
          <span className="text-xs text-teal-900 font-medium">Exact FICO vs. VantageScore 4.0 weights + Experian/TU attributes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                <th className="py-2.5 px-3.5">Score Factor</th>
                <th className="py-2.5 px-3.5 text-teal-950 bg-teal-50/60">FICO Weight</th>
                <th className="py-2.5 px-3.5 text-yellow-950 bg-yellow-100/70">VantageScore 4.0</th>
                <th className="py-2.5 px-3.5">Experian Signal</th>
                <th className="py-2.5 px-3.5">TransUnion Signal</th>
                <th className="py-2.5 px-3.5">Actionable Cardholder Lever</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyan-100">
              {FACTOR_WEIGHTS.map((fw) => (
                <tr key={fw.factor} className="hover:bg-cyan-50/35">
                  <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900">
                    {fw.factor}
                  </td>
                  <td className="py-2.5 px-3.5 align-top font-mono font-bold text-teal-900 tabular-nums">
                    {fw.ficoWeight}
                  </td>
                  <td className="py-2.5 px-3.5 align-top font-mono font-bold text-yellow-950 tabular-nums">
                    {fw.vantage4Weight}
                  </td>
                  <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-[190px]">
                    {fw.experianNuance}
                  </td>
                  <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-[190px]">
                    {fw.transunionNuance}
                  </td>
                  <td className="py-2.5 px-3.5 align-top text-emerald-900 font-medium leading-snug max-w-[210px]">
                    {fw.cardholderAction}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-cyan-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center shadow-xs">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-700" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Interactive Bureau Score Sensitivity Lab
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">Utilization %</span>
                <span className="font-mono font-bold tabular-nums">{utilPct}%</span>
              </div>
              <input type="range" min={1} max={95} value={utilPct} onChange={(e) => setUtilPct(Number(e.target.value))} className="w-full accent-teal-600" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">Avg Account Age</span>
                <span className="font-mono font-bold tabular-nums">{avgAgeYrs.toFixed(1)} yrs</span>
              </div>
              <input type="range" min={0.5} max={12} step={0.5} value={avgAgeYrs} onChange={(e) => setAvgAgeYrs(Number(e.target.value))} className="w-full accent-teal-600" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-600">Inquiries (12m)</span>
                <span className="font-mono font-bold tabular-nums">{inquiries12m}</span>
              </div>
              <input type="range" min={0} max={8} step={1} value={inquiries12m} onChange={(e) => setInquiries12m(Number(e.target.value))} className="w-full accent-teal-600" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => setHasLate30(!hasLate30)}
              className={`px-3 py-1.5 font-semibold rounded-lg border transition-colors ${
                hasLate30 ? 'bg-rose-600 text-white border-rose-600' : 'bg-emerald-50 text-emerald-900 border-emerald-300'
              }`}
            >
              {hasLate30 ? '1x Recent 30-DPD Late Payment (Active)' : '100% On-Time Payments (Click to Simulate 30-DPD)'}
            </button>
            <button
              type="button"
              onClick={() => setBoostActive(!boostActive)}
              className={`px-3 py-1.5 font-semibold rounded-lg border transition-colors ${
                boostActive ? 'bg-teal-700 text-white border-teal-700' : 'bg-yellow-50 text-teal-950 border-yellow-300'
              }`}
            >
              {boostActive ? 'Experian Boost / Cashflow (+11 pts on VS)' : 'Enable Experian Boost'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
          <div className="bg-cyan-50/70 border border-cyan-200 rounded-xl p-3.5 text-center">
            <div className="text-[11px] font-semibold text-teal-800">Est. FICO Score 8</div>
            <div className="font-mono text-3xl font-extrabold text-slate-900 my-1 tabular-nums">{estFico}</div>
            <div className={`font-semibold ${ficoTier.cls}`}>{ficoTier.label}</div>
          </div>
          <div className="bg-yellow-50/80 border border-yellow-300 rounded-xl p-3.5 text-center">
            <div className="text-[11px] font-semibold text-yellow-950">Est. VantageScore 4.0</div>
            <div className="font-mono text-3xl font-extrabold text-slate-900 my-1 tabular-nums">{estVs4}</div>
            <div className={`font-semibold ${vsTier.cls}`}>{vsTier.label}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
