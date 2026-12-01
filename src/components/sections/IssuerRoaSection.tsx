import React from 'react';
import { TrendingUp, Layers, Repeat, Sliders } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { LENDING_COMPARISON } from '../../data/creditCardContent';

const ROA_FAQ_SCENES: ComicScene[] = [
  {
    id: 'faq-roa',
    label: 'FAQ 1: 4x Higher RoA',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Analyst',
        side: 'left',
        line: 'Mortgages and auto loans have huge balances—why do credit cards generate 3.2%–5.4% RoA while mortgages earn ~1%?',
      },
      {
        speaker: 'Tariq',
        role: 'Portfolio Strategist',
        side: 'right',
        line: 'Mortgages earn thin spreads and touch customers once a month. Cards combine ~2.1% interchange on everyday spend with ~21% APR spreads on revolvers, generating roughly 4x higher return per dollar of asset.',
      },
    ],
    takeaway: 'Dual revenue (interchange + APR spread) powers credit cards to top-of-bank RoA.',
  },
  {
    id: 'faq-control',
    label: 'FAQ 2: Dynamic Lines',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Analyst',
        side: 'left',
        line: 'Cards have higher 3%–4.5% credit losses than mortgages—doesn’t that wipe out profits in a downturn?',
      },
      {
        speaker: 'Tariq',
        role: 'Portfolio Strategist',
        side: 'right',
        line: 'Unlike a locked 30-year mortgage, credit cards are open-ended lines. Issuers monitor 25+ monthly swipes and dynamically trim undrawn limits or adjust APRs as risk rises.',
      },
    ],
    takeaway: 'High-frequency swipe telemetry lets banks manage credit limits dynamically.',
  },
];

export const IssuerRoaSection: React.FC = () => {
  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 1.2 · Cross-Product Lending Profitability
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Issuer RoA Engine: Why Credit Cards Lead Bank Lending
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100/90 border border-yellow-300 rounded-lg text-xs font-semibold text-teal-950 shrink-0">
          <TrendingUp className="w-3.5 h-3.5 text-teal-700" />
          <span className="tabular-nums">3.2%–5.4% Card RoA vs. ~1.0% Mortgage</span>
        </div>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_issuer_economics_1795932268633.jpg"
        imageAlt="Analysts discussing dual-sided interchange and APR revenue engines"
        title="FAQ: Why Banks Prioritize Credit Card Unit Economics"
        scenes={ROA_FAQ_SCENES}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="bg-white border border-cyan-200 rounded-xl p-3.5 flex items-start gap-2.5 shadow-xs">
          <Layers className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-display font-bold text-slate-900">Dual-Sided Revenue</div>
            <p className="text-slate-600 mt-0.5 leading-snug">
              Earns merchant interchange (~1.8%–2.3%) on transactors plus high APR spreads on revolvers.
            </p>
          </div>
        </div>
        <div className="bg-white border border-cyan-200 rounded-xl p-3.5 flex items-start gap-2.5 shadow-xs">
          <Repeat className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-display font-bold text-slate-900">25x Daily Engagement</div>
            <p className="text-slate-600 mt-0.5 leading-snug">
              15–35 monthly swipes create behavioral risk signals and cross-sell primacy vs. 1 mortgage bill/month.
            </p>
          </div>
        </div>
        <div className="bg-white border border-cyan-200 rounded-xl p-3.5 flex items-start gap-2.5 shadow-xs">
          <Sliders className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-display font-bold text-slate-900">Dynamic Line Control</div>
            <p className="text-slate-600 mt-0.5 leading-snug">
              Unlike closed-end loans, issuers can reprice APRs or trim undrawn credit lines as distress builds.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Consumer Lending Portfolios: Unit Economics &amp; RoA Benchmark Table
          </h2>
          <span className="text-xs text-teal-900 font-medium">All 5 asset classes compared row-by-row</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                <th className="py-2.5 px-3.5">Lending Product</th>
                <th className="py-2.5 px-3.5 w-44">Est. Pre-Tax RoA</th>
                <th className="py-2.5 px-3.5">Gross Yield</th>
                <th className="py-2.5 px-3.5">Loss (NCO)</th>
                <th className="py-2.5 px-3.5">Engagement</th>
                <th className="py-2.5 px-3.5">Capital Load</th>
                <th className="py-2.5 px-3.5">Strategic Differentiator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyan-100">
              {LENDING_COMPARISON.map((row, idx) => {
                const isCard = idx === 0;
                const pct = Math.min(100, Math.round((row.roaMid / 4.6) * 100));
                return (
                  <tr
                    key={row.product}
                    className={isCard ? 'bg-yellow-50/75 hover:bg-yellow-100/60' : 'hover:bg-cyan-50/35'}
                  >
                    <td className="py-3 px-3.5 align-top">
                      <div className="font-display font-bold text-slate-900">{row.product}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{row.collateral}</div>
                    </td>
                    <td className="py-3 px-3.5 align-top">
                      <div className="font-mono font-bold text-slate-900 tabular-nums mb-1">
                        {row.roaRange}
                      </div>
                      <div className="w-full h-1.5 bg-cyan-100 rounded-full overflow-hidden border border-cyan-200">
                        <div
                          className={`h-full ${isCard ? 'bg-teal-600' : 'bg-cyan-500'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3.5 align-top font-mono font-semibold text-slate-900 tabular-nums">
                      {row.grossYield}
                    </td>
                    <td className="py-3 px-3.5 align-top font-mono font-semibold text-rose-700 tabular-nums">
                      {row.ncoRate}
                    </td>
                    <td className="py-3 px-3.5 align-top font-mono text-slate-800">
                      {row.engagementFreq}
                    </td>
                    <td className="py-3 px-3.5 align-top text-slate-700">
                      {row.capitalIntensity}
                    </td>
                    <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                      {row.differentiator}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
