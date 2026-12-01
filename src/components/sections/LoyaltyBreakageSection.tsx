import React, { useState } from 'react';
import { Award, Sliders, BookOpenCheck } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';

type LoyaltyTab = 'accounting' | 'devaluation' | 'simulator';

const LOYALTY_SCENES: ComicScene[] = [
  {
    id: 'asc606',
    label: '1. ASC 606 Deferred Liability',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Controller',
        side: 'left',
        line: 'When a cardmember earns 50,000 points during the year, can the issuer recognize full interchange and annual fee revenue upfront and expense rewards only upon redemption?',
      },
      {
        speaker: 'Rohan',
        role: 'Rewards Actuary',
        side: 'right',
        line: 'No. Under ASC 606 and IFRS 15, earned points constitute a distinct performance obligation. Issuers defer the Standalone Selling Price (SSP) into a balance-sheet Loyalty Liability and adjust quarterly for actuarially estimated Breakage.',
      },
    ],
    takeaway: 'ASC 606 defers point value into a balance-sheet reserve; Breakage estimates drive quarterly P&L.',
  },
  {
    id: 'breakage-risk',
    label: '2. Breakage & Devaluation Risk',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Controller',
        side: 'left',
        line: 'Why does a 1.5% shift in breakage—or an airline partner revising award charts—create material earnings volatility?',
      },
      {
        speaker: 'Rohan',
        role: 'Rewards Actuary',
        side: 'right',
        line: 'Multi-billion point pools remain on the balance sheet across cohorts. Frictionless digital redemptions lower breakage and increase reserve expense, whereas sharp co-brand point devaluations elevate high-spend transactor attrition and regulatory scrutiny.',
      },
    ],
    takeaway: 'Frictionless digital redemption lowers breakage; partner point resets require actuarial re-measurement.',
  },
];

const ASC606_MECHANICS = [
  {
    step: '1. Point Issuance & SSP Allocation',
    accountingRule: 'Carve out Standalone Selling Price (SSP) of awarded points from interchange / annual fee revenue at transaction date.',
    valuationInput: 'Gross Earn Rate (e.g., 1.5%–3.0%) × Weighted Redemption Cost per Point (0.8¢–1.4¢).',
    balanceSheetEffect: 'Credits Deferred Loyalty Liability; delays revenue/margin recognition until redemption or expiry.',
  },
  {
    step: '2. Actuarial Breakage Modeling',
    accountingRule: 'Estimate % of issued points that will expire unredeemed (or never reach minimum redemption thresholds).',
    valuationInput: 'Cohort survival curves across active vs. dormant segments (typically 8%–22% breakage; lower on cashback cards).',
    balanceSheetEffect: 'Recognize estimated breakage proportionally as cardholders redeem earned points—not all upfront.',
  },
  {
    step: '3. Redemption Mix & Weighted Cost',
    accountingRule: 'Track mix shifts across Statement Cashback (1.0¢), Travel Portal (1.25¢–1.5¢), Airline Transfer (1.1¢–1.4¢), and Gift Cards (0.85¢).',
    valuationInput: 'High-value transfer redemptions by engaged transactors carry much higher marginal Cost Per Point (CPP) than retail merchandise.',
    balanceSheetEffect: 'Upward mix shift toward travel/airline transfers forces a catch-up reserve charge on existing point balances.',
  },
];

const BREAKAGE_AND_DEVAL_RISKS = [
  {
    riskFactor: 'One-Click App Redemption Compression',
    mechanism: 'Pay-with-Points at Amazon/Swiggy or instant statement credit pushes breakage down from ~20% to <6%.',
    mitigation: 'Price card unit economics conservatively using <=8% breakage; offset via merchant-funded point redemptions.',
  },
  {
    riskFactor: 'Co-Brand Partner Point-Price Reset',
    mechanism: 'Airline/hotel partner raises wholesale mile price per point at renewal or restricts saver award seat inventory.',
    mitigation: 'Lock multi-year wholesale mile price caps & minimum award-seat SLAs inside co-brand contracts.',
  },
  {
    riskFactor: 'Point Devaluation Backlash & Regulatory Risk',
    mechanism: 'Unannounced reward-chart cuts trigger high-spend transactor attrition and CFPB / ASA fair-disclosure enforcement.',
    mitigation: 'Provide 60–90 day advance notice, grandfather milestone tiers, or pivot to dynamic cash-value portals.',
  },
  {
    riskFactor: 'Dormant Point Liability Hangover',
    mechanism: 'Inactive accounts accumulate unredeemed points indefinitely if program has "points never expire" policy.',
    mitigation: 'Run targeted low-cost point-burn campaigns (gift vouchers) or maintain actuarial dormant-cohort expiry tables.',
  },
];

export const LoyaltyBreakageSection: React.FC = () => {
  const [tab, setTab] = useState<LoyaltyTab>('accounting');
  const [spendPoolM, setSpendPoolM] = useState<number>(10000); // $10B annual spend
  const [earnRatePct, setEarnRatePct] = useState<number>(1.8);
  const [breakagePct, setBreakagePct] = useState<number>(12);
  const [cppCents, setCppCents] = useState<number>(1.05);

  const grossPointsM = spendPoolM * (earnRatePct / 100) * 100; // in Million Points (at 1pt/$)
  const expectedRedeemRatio = 1 - breakagePct / 100;
  const loyaltyCostM = (grossPointsM * expectedRedeemRatio * (cppCents / 100));
  const netEarnBps = Math.round((loyaltyCostM / spendPoolM) * 10000);
  const onePctBreakageSwingM = grossPointsM * 0.01 * (cppCents / 100);

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 2.4 · Loyalty Liability &amp; Breakage Accounting (ASC 606 / IFRS 15)
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Rewards Reserves, Breakage Modeling &amp; Co-Brand Devaluation Risk
        </h2>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/loyalty_breakage_accounting_1795948041060.jpg"
        imageAlt="Finance analysts presenting a deferred rewards reserve scale and ASC 606 / IFRS 15 breakage rate projection chart"
        title="FAQ: ASC 606 Deferred Liability & Point Breakage"
        scenes={LOYALTY_SCENES}
      />

      <div className="space-y-3">
        <div className="inline-flex flex-wrap p-1 bg-teal-50 rounded-xl border border-teal-200 gap-1">
          <button
            type="button"
            onClick={() => setTab('accounting')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'accounting' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            <span>1. ASC 606 / IFRS 15 Reserve Accounting</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('devaluation')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'devaluation' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>2. Breakage &amp; Point Devaluation Risk</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('simulator')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'simulator' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>3. Loyalty Reserve &amp; Breakage Simulator</span>
          </button>
        </div>

        {tab === 'accounting' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                ASC 606 / IFRS 15 Deferred Loyalty Reserve Valuation Pipeline
              </h3>
              <span className="text-xs font-medium text-teal-900">
                Reserve = Outstanding Points × (1 - Breakage%) × Weighted Cost Per Point (CPP)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Accounting Stage</th>
                    <th className="py-2.5 px-3.5">ASC 606 / IFRS 15 Rule</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Actuarial Valuation Inputs</th>
                    <th className="py-2.5 px-3.5">Balance Sheet &amp; P&amp;L Effect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {ASC606_MECHANICS.map((row) => (
                    <tr key={row.step} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[185px]">{row.step}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.accountingRule}</td>
                      <td className="py-2.5 px-3.5 align-top bg-yellow-50/35 text-teal-900 font-medium leading-snug max-w-xs">{row.valuationInput}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.balanceSheetEffect}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'devaluation' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Breakage Compression, Co-Brand Point Resets &amp; Devaluation Risks
              </h3>
              <span className="text-xs font-medium text-yellow-950">
                Managing Actuarial Volatility &amp; Cardmember Trust
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Loyalty Risk Vector</th>
                    <th className="py-2.5 px-3.5">Economic &amp; Accounting Impact</th>
                    <th className="py-2.5 px-3.5 bg-teal-50/70 text-teal-950">Contractual &amp; Actuarial Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {BREAKAGE_AND_DEVAL_RISKS.map((row) => (
                    <tr key={row.riskFactor} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[200px]">{row.riskFactor}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-sm">{row.mechanism}</td>
                      <td className="py-2.5 px-3.5 align-top bg-teal-50/35 text-slate-900 font-medium leading-snug max-w-sm">{row.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'simulator' && (
          <div className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center shadow-xs">
            <div className="lg:col-span-6 space-y-3 text-xs">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Deferred Rewards Liability &amp; 1% Breakage Sensitivity Model
              </h3>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Annual Rewarded Card Spend</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">${(spendPoolM / 1000).toFixed(1)}B</span>
                </div>
                <input type="range" min={2000} max={30000} step={1000} value={spendPoolM} onChange={(e) => setSpendPoolM(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Headline Earn Rate (Points / $ Spend)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{earnRatePct.toFixed(1)}x</span>
                </div>
                <input type="range" min={1.0} max={3.2} step={0.1} value={earnRatePct} onChange={(e) => setEarnRatePct(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Actuarial Breakage Assumption</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{breakagePct}%</span>
                </div>
                <input type="range" min={3} max={30} step={1} value={breakagePct} onChange={(e) => setBreakagePct(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Weighted Cost Per Point (CPP)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{cppCents.toFixed(2)}¢</span>
                </div>
                <input type="range" min={0.65} max={1.55} step={0.05} value={cppCents} onChange={(e) => setCppCents(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-800">Annual Loyalty Reserve</div>
                <div className="font-mono text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  ${loyaltyCostM.toFixed(1)}M
                </div>
                <div className="text-[11px] text-slate-600">{Math.round(grossPointsM).toLocaleString()}M pts issued</div>
              </div>
              <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-yellow-900">Net Rewards Cost</div>
                <div className="font-mono text-2xl font-extrabold text-teal-900 mt-1 tabular-nums">
                  {netEarnBps} bps
                </div>
                <div className="text-[11px] text-slate-600">Net of {breakagePct}% breakage</div>
              </div>
              <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-900">1% Breakage Swing</div>
                <div className="font-mono text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
                  ±${onePctBreakageSwingM.toFixed(2)}M
                </div>
                <div className="text-[11px] text-slate-600">Pre-tax P&amp;L impact</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
