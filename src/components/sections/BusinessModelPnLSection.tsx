import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { BUSINESS_MODEL_CANVAS, ISSUER_BENCHMARKS } from '../../data/creditCardContent';

type PnLView = 'pnl-sim' | 'proforma' | 'benchmarks' | 'canvas';
type ProformaSplit = 'blended' | 'transactor' | 'revolver' | 'loan';

export interface BusinessModelPnLProps {
  onOpenDataScience?: (tab: 'ecl') => void;
  onOpenWorkbench?: (labId: string) => void;
}

const PNL_FAQ_SCENES: ComicScene[] = [
  {
    id: 'contra-rev',
    label: '1. Rewards as Contra-Revenue',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Finance Analyst',
        side: 'left',
        line: 'When an issuer pays 1.5% cashback out of 2.1% swipe fees, are rewards accounted for as an operating expense?',
      },
      {
        speaker: 'Tariq',
        role: 'Card CFO Advisor',
        side: 'right',
        line: 'No. Rewards net directly against interchange as contra-revenue, leaving Net Interchange at ~0.6% of Spend. Core lending margin follows: Revolve Interest + Loan Interest - Cost of Funds - Expected Credit Losses.',
      },
    ],
    takeaway: 'Rewards net off Interchange; Lending Margin = Revolve Interest + Loan Interest - Cost of Funds - Expected Credit Losses.',
  },
  {
    id: 'proforma-mix',
    label: '2. 5-Year Proforma & Loans on Card',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Finance Analyst',
        side: 'left',
        line: 'Why do modern banks aggressively cross-sell fixed EMIs and Loans-on-Card inside a 5-year credit card proforma?',
      },
      {
        speaker: 'Tariq',
        role: 'Card CFO Advisor',
        side: 'right',
        line: 'Year 1 exhibits an acquisition CAC and CECL reserve J-curve dip. From Year 2 onward, Loans-on-Card add predictable ~14% fixed APR yield with zero ongoing rewards cost, stabilizing portfolio RoA.',
      },
    ],
    takeaway: 'Blending Spend-on-Card (Transactor + Revolver) with Loans-on-Card lifts 5-year cohort NPV.',
  },
];

export const BusinessModelPnLSection: React.FC<BusinessModelPnLProps> = ({
  onOpenDataScience,
  onOpenWorkbench,
}) => {
  const [view, setView] = useState<PnLView>('proforma');

  // Single-year P&L Simulator state
  const [revolverShare, setRevolverShare] = useState<number>(54);
  const [delinquentShare, setDelinquentShare] = useState<number>(3.8);
  const [grossApr, setGrossApr] = useState<number>(21.5);
  const [costOfFunds, setCostOfFunds] = useState<number>(3.8);
  const [spendToAnrRatio, setSpendToAnrRatio] = useState<number>(2.4);
  const [interchangeRate, setInterchangeRate] = useState<number>(2.05);
  const [rewardsRate, setRewardsRate] = useState<number>(1.38);
  const [ncoRate, setNcoRate] = useState<number>(3.4);
  const [lateFeePct, setLateFeePct] = useState<number>(0.85);

  // 5-Year Proforma Cohort State ($100M booked vintage base; Loan-on-Card vs Spend Transactor/Revolver)
  const [proformaSplit, setProformaSplit] = useState<ProformaSplit>('blended');
  const [loanSharePct, setLoanSharePct] = useState<number>(22);
  const [revolverMixPct, setRevolverMixPct] = useState<number>(48);
  const transactorMixPct = Math.max(5, 100 - loanSharePct - revolverMixPct);

  const spendTransactorShare = Math.max(0, 100 - revolverShare - delinquentShare);
  const grossInterestIncome = (revolverShare / 100) * grossApr;
  const netInterestIncome = grossInterestIncome - costOfFunds;
  const grossInterchange = spendToAnrRatio * interchangeRate;
  const rewardsContra = spendToAnrRatio * rewardsRate;
  const netInterchange = grossInterchange - rewardsContra;
  const annualAndFxFees = 1.15;
  const totalNetRevenue = netInterestIncome + netInterchange + annualAndFxFees + lateFeePct;
  const opexAndFraud = 3.25;
  const preTaxRoa = totalNetRevenue - ncoRate - opexAndFraud;

  // Core lending spread components follow: Revolve Interest + Loan Interest - Cost of Funds - Expected Credit Losses
  const pnlLines = [
    { label: 'Revolve & Loan Interest Income', val: grossInterestIncome, type: 'rev' },
    { label: 'Cost of Funds (COF)', val: -costOfFunds, type: 'contra' },
    { label: 'Net Interest Income (NII)', val: netInterestIncome, type: 'sub' },
    { label: 'Gross Interchange / Discount', val: grossInterchange, type: 'rev' },
    { label: 'Rewards Cost (Contra-Revenue)', val: -rewardsContra, type: 'contra' },
    { label: 'Annual, FX & Insurance Fees', val: annualAndFxFees, type: 'rev' },
    { label: 'Late & Penalty Fees (High-Attrition)', val: lateFeePct, type: 'bad' },
    { label: 'Expected Credit Losses (NCO + ECL)', val: -ncoRate, type: 'loss' },
    { label: 'Opex, Servicing & Fraud', val: -opexAndFraud, type: 'opex' },
    { label: 'Pre-Tax RoA (% ANR)', val: preTaxRoa, type: 'net' },
  ];

  // Build 5-Year Proforma (in $ Millions for 100,000 booked cards, $280 blended CAC in Y1)
  const years = [1, 2, 3, 4, 5];
  const proformaRows = years.map((yr) => {
    const survivalFactor = yr === 1 ? 1.0 : Math.pow(0.925, yr - 1);
    const activeCardsK = 100 * survivalFactor;
    const balanceGrowth = yr === 1 ? 1.0 : yr === 2 ? 1.18 : yr === 3 ? 1.24 : yr === 4 ? 1.21 : 1.16;

    // Asset pools ($M)
    const transactorAnr = activeCardsK * 0.95 * (transactorMixPct / 100) * balanceGrowth;
    const revolverAnr = activeCardsK * 3.1 * (revolverMixPct / 100) * balanceGrowth;
    const loanOnCardAnr = activeCardsK * 2.6 * (loanSharePct / 100) * (yr === 1 ? 0.55 : yr === 2 ? 1.15 : 1.28);

    const transactorSpend = transactorAnr * 5.2;
    const revolverSpend = revolverAnr * 1.4;

    // Net Contribution per Component ($M)
    const transactorNetRev = transactorSpend * (0.0205 - 0.0138) + transactorAnr * 0.048 - transactorAnr * (0.008 + 0.028);
    const revolverNii = revolverAnr * (0.215 - 0.039);
    const revolverNetInterchange = revolverSpend * (0.0205 - 0.0132);
    const revolverNco = revolverAnr * (yr === 1 ? 0.026 : yr === 2 ? 0.048 : 0.041);
    const revolverNetRev = revolverNii + revolverNetInterchange - revolverNco - revolverAnr * 0.030;

    const loanNii = loanOnCardAnr * (0.145 - 0.039);
    const loanOrigFee = loanOnCardAnr * 0.015;
    const loanNco = loanOnCardAnr * (yr === 1 ? 0.016 : 0.026);
    const loanNetRev = loanNii + loanOrigFee - loanNco - loanOnCardAnr * 0.018;

    const cacAndReserveBuild = yr === 1 ? -19.5 : yr === 2 ? -2.2 : 0.0;

    const selectedAnr =
      proformaSplit === 'transactor' ? transactorAnr
      : proformaSplit === 'revolver' ? revolverAnr
      : proformaSplit === 'loan' ? loanOnCardAnr
      : transactorAnr + revolverAnr + loanOnCardAnr;

    const selectedPreCacProfit =
      proformaSplit === 'transactor' ? transactorNetRev
      : proformaSplit === 'revolver' ? revolverNetRev
      : proformaSplit === 'loan' ? loanNetRev
      : transactorNetRev + revolverNetRev + loanNetRev;

    const cacRatio =
      proformaSplit === 'transactor' ? transactorMixPct / 100
      : proformaSplit === 'revolver' ? revolverMixPct / 100
      : proformaSplit === 'loan' ? loanSharePct / 100
      : 1.0;

    const netPreTax = selectedPreCacProfit + cacAndReserveBuild * cacRatio;
    const roaPct = selectedAnr > 0 ? (netPreTax / selectedAnr) * 100 : 0;

    return {
      yr: `Year ${yr}`,
      activeCardsK,
      selectedAnr,
      transactorNetRev,
      revolverNetRev,
      loanNetRev,
      cacAndReserve: cacAndReserveBuild * cacRatio,
      netPreTax,
      roaPct,
    };
  });

  const cum5YrProfit = proformaRows.reduce((s, r) => s + r.netPreTax, 0);

  const loadPreset = (preset: 'chase' | 'amex' | 'citi') => {
    if (preset === 'chase') {
      setRevolverShare(52);
      setDelinquentShare(3.2);
      setGrossApr(21.2);
      setCostOfFunds(3.6);
      setSpendToAnrRatio(2.6);
      setInterchangeRate(2.05);
      setRewardsRate(1.42);
      setNcoRate(3.25);
      setLateFeePct(0.75);
    } else if (preset === 'amex') {
      setRevolverShare(34);
      setDelinquentShare(2.1);
      setGrossApr(21.0);
      setCostOfFunds(4.3);
      setSpendToAnrRatio(4.6);
      setInterchangeRate(2.38);
      setRewardsRate(1.35);
      setNcoRate(2.1);
      setLateFeePct(0.35);
    } else {
      setRevolverShare(61);
      setDelinquentShare(4.2);
      setGrossApr(22.4);
      setCostOfFunds(3.9);
      setSpendToAnrRatio(1.9);
      setInterchangeRate(1.95);
      setRewardsRate(1.28);
      setNcoRate(3.85);
      setLateFeePct(1.05);
    }
  };

  return (
    <section className="space-y-4">
      <div className="bg-white border border-teal-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 2.1 · Card P&amp;L Waterfall · 5-Year Proforma (Spend vs. Loans-on-Card) · Chase vs. Amex vs. Citi
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Credit Card Business Model, P&amp;L &amp; 5-Year Proforma
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenDataScience && (
            <button
              type="button"
              onClick={() => onOpenDataScience('ecl')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 whitespace-nowrap shrink-0"
            >
              <span>Data Science: ECL &amp; CCF</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench('portfolio_ecl_ccf')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-200 hover:bg-yellow-300 text-yellow-950 border border-yellow-400 whitespace-nowrap shrink-0"
            >
              <span>Run in Python Workbench</span>
            </button>
          )}
        </div>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_pnl_waterfall_1795937024245.jpg"
        imageAlt="Two finance professionals comparing credit card P&L waterfall blocks including interest spread, interchange, rewards contra-revenue, and charge-offs"
        title="FAQ: Card P&L Waterfall, Balance Sheet ANR & 5-Year Cohort Proforma"
        scenes={PNL_FAQ_SCENES}
      />

      {/* Tabs directly above the interactive panels they switch */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-teal-50 rounded-xl border border-teal-200">
          <button
            type="button"
            onClick={() => setView('proforma')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              view === 'proforma' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            1. 5-Year Proforma (Spend vs. Loans)
          </button>
          <button
            type="button"
            onClick={() => setView('pnl-sim')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              view === 'pnl-sim' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            2. Annual P&amp;L Waterfall Simulator
          </button>
          <button
            type="button"
            onClick={() => setView('benchmarks')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              view === 'benchmarks' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            3. Chase · Amex · Citi Table
          </button>
          <button
            type="button"
            onClick={() => setView('canvas')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              view === 'canvas' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            4. 9-Block Business Model Canvas
          </button>
        </div>

        {/* View 1: 5-Year Credit Card Proforma (Spend Transactor/Revolver + Loans-on-Card Split) */}
        {view === 'proforma' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div>
                  <div className="flex justify-between gap-3 mb-1">
                    <span className="text-slate-700 font-medium">Loans on Card ANR Share</span>
                    <span className="font-mono font-bold text-teal-800 tabular-nums">{loanSharePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={45}
                    step={2}
                    value={loanSharePct}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setLoanSharePct(v);
                      if (v + revolverMixPct > 95) setRevolverMixPct(95 - v);
                    }}
                    className="w-36 accent-teal-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between gap-3 mb-1">
                    <span className="text-slate-700 font-medium">Spend Revolver ANR Share</span>
                    <span className="font-mono font-bold text-teal-800 tabular-nums">{revolverMixPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={75}
                    step={5}
                    value={revolverMixPct}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setRevolverMixPct(Math.min(v, 95 - loanSharePct));
                    }}
                    className="w-36 accent-teal-600"
                  />
                </div>
                <div className="px-3 py-1.5 bg-yellow-50 border border-yellow-300 rounded-lg tabular-nums">
                  <div className="text-[10px] font-semibold text-yellow-900">Spend Transactor Share</div>
                  <div className="font-mono text-sm font-bold text-slate-900">{transactorMixPct}%</div>
                </div>
              </div>

              <div className="inline-flex flex-wrap gap-1 p-1 bg-teal-50 rounded-lg border border-teal-200">
                {[
                  { id: 'blended', label: 'Blended Cohort' },
                  { id: 'transactor', label: 'Spend: Transactor' },
                  { id: 'revolver', label: 'Spend: Revolver' },
                  { id: 'loan', label: 'Loans on Card (EMI)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProformaSplit(opt.id as ProformaSplit)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 ${
                      proformaSplit === opt.id ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-teal-950'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-slate-900">
                  5-Year Vintage Proforma (100K Booked Accounts · $M) — Active View: {proformaSplit.toUpperCase()}
                </span>
                <span className={`font-mono text-xs font-bold tabular-nums px-2.5 py-1 rounded-md ${cum5YrProfit >= 0 ? 'bg-yellow-200 text-yellow-950' : 'bg-rose-100 text-rose-800'}`}>
                  5-Yr Cumulative Net Pre-Tax: {cum5YrProfit >= 0 ? '+' : ''}${cum5YrProfit.toFixed(1)}M
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Cohort Year</th>
                      <th className="py-2.5 px-3.5 text-right">Active Accts</th>
                      <th className="py-2.5 px-3.5 text-right">Selected ANR ($M)</th>
                      <th className="py-2.5 px-3.5 text-right text-teal-900">Spend Transactor Net</th>
                      <th className="py-2.5 px-3.5 text-right text-cyan-900">Spend Revolver Net</th>
                      <th className="py-2.5 px-3.5 text-right text-yellow-900 bg-yellow-50/60">Loan-on-Card Net</th>
                      <th className="py-2.5 px-3.5 text-right">CAC &amp; Day-1 Reserve</th>
                      <th className="py-2.5 px-3.5 text-right">View Pre-Tax ($M)</th>
                      <th className="py-2.5 px-3.5 text-right">Cohort RoA (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100 tabular-nums font-mono">
                    {proformaRows.map((r) => (
                      <tr key={r.yr} className="hover:bg-teal-50/35">
                        <td className="py-2.5 px-3.5 font-display font-bold text-slate-900">{r.yr}</td>
                        <td className="py-2.5 px-3.5 text-right text-slate-700">{r.activeCardsK.toFixed(1)}k</td>
                        <td className="py-2.5 px-3.5 text-right font-semibold text-slate-900">${r.selectedAnr.toFixed(1)}M</td>
                        <td className="py-2.5 px-3.5 text-right text-teal-800">${r.transactorNetRev.toFixed(1)}M</td>
                        <td className="py-2.5 px-3.5 text-right text-cyan-900">${r.revolverNetRev.toFixed(1)}M</td>
                        <td className="py-2.5 px-3.5 text-right text-yellow-900 bg-yellow-50/40 font-semibold">${r.loanNetRev.toFixed(1)}M</td>
                        <td className="py-2.5 px-3.5 text-right text-rose-700">${r.cacAndReserve.toFixed(1)}M</td>
                        <td className={`py-2.5 px-3.5 text-right font-bold ${r.netPreTax >= 0 ? 'text-teal-800' : 'text-rose-700'}`}>
                          {r.netPreTax >= 0 ? '+' : ''}${r.netPreTax.toFixed(1)}M
                        </td>
                        <td className={`py-2.5 px-3.5 text-right font-bold ${r.roaPct >= 2 ? 'text-teal-800' : r.roaPct >= 0 ? 'text-yellow-900' : 'text-rose-700'}`}>
                          {r.roaPct >= 0 ? '+' : ''}{r.roaPct.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2 bg-yellow-50 border-t border-teal-200 text-[11px] text-slate-800">
                <strong>Lending Margin Formula:</strong>{' '}
                <span className="font-mono font-semibold text-teal-950">
                  Revolve Interest + Loan Interest &minus; Cost of Funds &minus; Expected Credit Losses
                </span>
                . Year 1 absorbs CAC + Day-1 CECL reserve builds (the J-curve); by Years 3–5, seasoned Revolvers and fixed-APR Loans-on-Card compound vintage RoA to ~3%–5%.
              </div>
            </div>
          </div>
        )}

        {/* View 2: Annualized P&L Waterfall & ANR Simulator */}
        {view === 'pnl-sim' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex-1 min-w-[260px]">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1">
                  <span>Balance Sheet ANR Split (Spend vs. Revolve vs. Delinquent)</span>
                  <span className="font-mono text-slate-900">100% ANR</span>
                </div>
                <div className="w-full h-5 rounded-md overflow-hidden flex border border-teal-200">
                  <div style={{ width: `${spendTransactorShare}%` }} className="bg-teal-500 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    {spendTransactorShare >= 14 ? `Spend ${spendTransactorShare.toFixed(0)}%` : ''}
                  </div>
                  <div style={{ width: `${revolverShare}%` }} className="bg-cyan-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    {revolverShare >= 14 ? `Revolve ${revolverShare.toFixed(0)}%` : ''}
                  </div>
                  <div style={{ width: `${delinquentShare}%` }} className="bg-rose-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    {delinquentShare >= 7 ? `${delinquentShare.toFixed(1)}%` : ''}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => loadPreset('chase')} className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100">
                  Chase
                </button>
                <button type="button" onClick={() => loadPreset('amex')} className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-cyan-300 bg-cyan-50 text-cyan-950 hover:bg-cyan-100">
                  Amex
                </button>
                <button type="button" onClick={() => loadPreset('citi')} className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-yellow-400 bg-yellow-100 text-yellow-950 hover:bg-yellow-200">
                  Citibank
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5 bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-2 shadow-xs">
                {[
                  { label: 'Revolver ANR %', val: revolverShare, set: setRevolverShare, min: 20, max: 75, step: 1, unit: '%' },
                  { label: 'Delinquent ANR %', val: delinquentShare, set: setDelinquentShare, min: 1, max: 12, step: 0.2, unit: '%' },
                  { label: 'Gross APR', val: grossApr, set: setGrossApr, min: 14, max: 28, step: 0.5, unit: '%' },
                  { label: 'Cost of Funds', val: costOfFunds, set: setCostOfFunds, min: 1, max: 6.5, step: 0.1, unit: '%' },
                  { label: 'Spend / ANR Ratio', val: spendToAnrRatio, set: setSpendToAnrRatio, min: 1.2, max: 5.5, step: 0.1, unit: 'x' },
                  { label: 'Gross Interchange', val: interchangeRate, set: setInterchangeRate, min: 0.3, max: 2.7, step: 0.05, unit: '%' },
                  { label: 'Rewards Contra-Rev', val: rewardsRate, set: setRewardsRate, min: 0.2, max: 2.2, step: 0.05, unit: '%' },
                  { label: 'Net Charge-Off (NCO)', val: ncoRate, set: setNcoRate, min: 1.0, max: 9.0, step: 0.1, unit: '%' },
                  { label: 'Late & Penalty Fees', val: lateFeePct, set: setLateFeePct, min: 0.0, max: 2.0, step: 0.05, unit: '%' },
                ].map((ctrl) => (
                  <div key={ctrl.label}>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-600">{ctrl.label}</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {ctrl.val.toFixed(ctrl.step < 1 ? 2 : 0)}{ctrl.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step}
                      value={ctrl.val}
                      onChange={(e) => ctrl.set(parseFloat(e.target.value))}
                      className="w-full accent-teal-600 h-1.5 cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div className="lg:col-span-7 bg-white border border-teal-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-xs">
                <div>
                  <div className="px-4 py-2.5 border-b border-teal-200 bg-teal-50/70 flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-slate-900">Annualized P&amp;L Waterfall (% ANR)</span>
                    <span className={`font-mono text-sm font-bold tabular-nums ${preTaxRoa >= 2.5 ? 'text-teal-800' : preTaxRoa >= 0 ? 'text-yellow-900' : 'text-rose-700'}`}>
                      Pre-Tax RoA: {preTaxRoa >= 0 ? '+' : ''}{preTaxRoa.toFixed(2)}%
                    </span>
                  </div>
                  <div className="divide-y divide-teal-100">
                    {pnlLines.map((line) => {
                      const isSummary = line.type === 'sub' || line.type === 'net';
                      const barPct = Math.min(100, Math.round((Math.abs(line.val) / 16) * 100));
                      const barColor =
                        line.type === 'rev' ? 'bg-teal-500'
                        : line.type === 'contra' || line.type === 'bad' ? 'bg-yellow-400'
                        : line.type === 'loss' || line.type === 'opex' ? 'bg-rose-500'
                        : line.val >= 0 ? 'bg-cyan-600' : 'bg-rose-700';
                      return (
                        <div key={line.label} className={`px-4 py-1.5 grid grid-cols-12 items-center gap-2 text-xs ${isSummary ? 'bg-cyan-50/50 font-semibold' : ''}`}>
                          <div className="col-span-6 text-slate-800">{line.label}</div>
                          <div className="col-span-4">
                            <div className="w-full h-1.5 bg-teal-100/70 rounded-full overflow-hidden">
                              <div className={`h-full ${barColor}`} style={{ width: `${barPct}%` }} />
                            </div>
                          </div>
                          <div className={`col-span-2 text-right font-mono tabular-nums ${line.val < 0 ? 'text-rose-700' : isSummary ? 'text-slate-900' : 'text-teal-800'}`}>
                            {line.val >= 0 ? '+' : ''}{line.val.toFixed(2)}%
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="px-4 py-2 bg-yellow-50 border-t border-teal-200 text-[11px] text-slate-800">
                  <strong>Analyst Tip:</strong> Rewards net directly against Interchange (contra-revenue). Drop Interchange to <span className="font-mono">0.30%</span> to test EU fee caps!
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View 3: Issuer Benchmarks Table */}
        {view === 'benchmarks' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-teal-50/70 text-slate-700">
                      <th className="py-2.5 px-3.5 font-semibold">Metric (% ANR or Spend)</th>
                      <th className="py-2.5 px-3.5 font-semibold text-right text-teal-800">Chase</th>
                      <th className="py-2.5 px-3.5 font-semibold text-right text-cyan-900">Amex</th>
                      <th className="py-2.5 px-3.5 font-semibold text-right text-yellow-900">Citibank</th>
                      <th className="py-2.5 px-3.5 font-semibold">Structural Driver</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {ISSUER_BENCHMARKS.map((r) => (
                      <tr key={r.metric} className="hover:bg-teal-50/35">
                        <td className="py-2 px-3.5 font-medium text-slate-900">{r.metric}</td>
                        <td className="py-2 px-3.5 font-mono text-right tabular-nums">{r.chase}</td>
                        <td className="py-2 px-3.5 font-mono text-right tabular-nums">{r.amex}</td>
                        <td className="py-2 px-3.5 font-mono text-right tabular-nums">{r.citi}</td>
                        <td className="py-2 px-3.5 text-slate-600">{r.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-yellow-50/90 border border-yellow-300 rounded-xl p-3.5">
                <div className="font-display font-bold text-yellow-950 mb-1">Revolvers: High NII + 4x Loss Multiplier</div>
                <p className="text-slate-700 leading-relaxed">
                  Generate ~80% of NII spread, yet Stage 1→Stage 2 migration multiplies ECL reserves 3.5x–4.5x via Lifetime PD + higher CCF drawdowns. Late fees trigger attrition.
                </p>
              </div>
              <div className="bg-teal-50/80 border border-teal-200 rounded-xl p-3.5">
                <div className="font-display font-bold text-teal-950 mb-1">High Spenders: Fee Moat + Low Loss</div>
                <p className="text-slate-700 leading-relaxed">
                  Thin ~50 bps net interchange after rewards, so annual fees ($250–$695) and &lt;1.5% NCO stability drive top-tier RoA and retail deposit cross-sell.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* View 4: Compact 9-Block BMC */}
        {view === 'canvas' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {BUSINESS_MODEL_CANVAS.map((b, idx) => (
              <div key={b.block} className="bg-white border border-teal-200 rounded-xl p-3.5 shadow-xs">
                <div className="text-[11px] font-mono text-teal-800 font-bold mb-1">
                  0{idx + 1}. {b.block}
                </div>
                <ul className="space-y-1 text-xs text-slate-600">
                  {b.items.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
