import React, { useState } from 'react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import {
  GLOBAL_ISSUERS,
  REGIONAL_ARCHETYPES,
  NEW_ENTRANTS,
  JARGON_TRANSLATOR,
} from '../../data/creditCardContent';

type CompTab = 'regional' | 'global' | 'entrants';

const REGION_SCENES: ComicScene[] = [
  {
    id: 'europe',
    label: '1. Europe Charge',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Traveler',
        side: 'left',
        line: 'Why are European credit cards less generous on cashback compared to US 2%–5% rewards cards?',
      },
      {
        speaker: 'Tariq',
        role: 'Global Strategist',
        side: 'right',
        line: 'EU law caps consumer credit interchange at 0.30%, so European issuers rely on charge cards (paid in full monthly), FX margins, and subscription tiers rather than high swipe cashback.',
      },
    ],
    takeaway: 'Europe’s 0.30% interchange cap favors Charge Cards & subscription perks over rewards subsidies.',
  },
  {
    id: 'gcc',
    label: '2. Middle East Amanah',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Traveler',
        side: 'left',
        line: 'How do Amanah / Islamic cards in the Middle East structure revolving balances where compound interest (Riba) is prohibited?',
      },
      {
        speaker: 'Tariq',
        role: 'Global Strategist',
        side: 'right',
        line: 'They replace compound interest with Shariah-compliant Ujrah (fixed monthly service fee) or Murabaha/Tawarruq trade contracts, paired with payroll deduction underwriting for low credit losses.',
      },
    ],
    takeaway: 'Middle East Amanah cards use fixed Ujrah / Murabaha structures instead of Riba interest.',
  },
  {
    id: 'india',
    label: '3. India Card-on-UPI',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Traveler',
        side: 'left',
        line: 'How did India enable credit card spending at small neighborhood merchants without POS card terminals?',
      },
      {
        speaker: 'Tariq',
        role: 'Global Strategist',
        side: 'right',
        line: 'Linking RuPay Credit Cards onto UPI opened more than 50 million QR merchants overnight—expanding small-ticket daily credit card frequency without POS hardware.',
      },
    ],
    takeaway: 'India’s Credit-on-UPI bridges revolving credit to 50M+ micro-merchant QR codes.',
  },
  {
    id: 'challengers',
    label: '4. Gen-Z Challengers',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Traveler',
        side: 'left',
        line: 'How are digital challengers such as Monzo Flex, Apple Card, and Petal winning younger cohorts from incumbent banks?',
      },
      {
        speaker: 'Tariq',
        role: 'Global Strategist',
        side: 'right',
        line: 'Instead of burying APR compounding in fine print, they surface exact monthly currency cost upfront and underwrite checking cash-flow via Open Banking.',
      },
    ],
    takeaway: 'Challengers replace APR jargon with flat-dollar fee previews and Open Banking cash-flow scoring.',
  },
];

export const CompetitiveLandscapeSection: React.FC = () => {
  const [tab, setTab] = useState<CompTab>('regional');

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 1.3 · Global Issuers · Regional Rules · Digital Challengers
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Competitive Landscape: Global Issuers &amp; Regional Economics
        </h2>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_global_regions_1795932267696.jpg"
        imageAlt="European cafe charge card, Middle Eastern gold card, and Indian street tea stall QR payment"
        title="FAQ: Global Issuers, Regional Rules & Digital Challengers"
        scenes={REGION_SCENES}
      />

      {/* Tabs placed directly above the comparison tables they control */}
      <div className="bg-white border border-cyan-200 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <span className="text-xs font-semibold text-teal-900 px-2">
          Market Breakdown View:
        </span>
        <div className="inline-flex flex-wrap gap-1 p-1 bg-cyan-50/80 rounded-xl border border-cyan-200 shrink-0">
          <button
            type="button"
            onClick={() => setTab('regional')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'regional' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Regional Models ({REGIONAL_ARCHETYPES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('global')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'global' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Global Issuers ({GLOBAL_ISSUERS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('entrants')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'entrants' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            New Entrants &amp; Jargon
          </button>
        </div>
      </div>

      {/* Regional Tabular Geography Matrix */}
      {tab === 'regional' && (
        <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-sm font-bold text-slate-900">
              Regional Card Archetypes Comparison Table
            </span>
            <span className="text-xs font-medium text-teal-900">
              Europe · Middle East · India · North America · Latin America
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                  <th className="py-2.5 px-3.5">Region</th>
                  <th className="py-2.5 px-3.5">Dominant Model</th>
                  <th className="py-2.5 px-3.5">Interchange Regime</th>
                  <th className="py-2.5 px-3.5">Regulatory &amp; Behavioral Nuance</th>
                  <th className="py-2.5 px-3.5">Core Profit Lever</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-100">
                {REGIONAL_ARCHETYPES.map((reg) => (
                  <tr key={reg.region} className="hover:bg-cyan-50/35">
                    <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">
                      {reg.region}
                    </td>
                    <td className="py-3 px-3.5 align-top font-semibold text-teal-900">
                      {reg.dominantModel}
                    </td>
                    <td className="py-3 px-3.5 align-top font-mono text-[11px] text-slate-700">
                      {reg.interchangeRegime}
                    </td>
                    <td className="py-3 px-3.5 align-top text-slate-600 leading-snug max-w-xs">
                      {reg.regulatoryNuance}
                    </td>
                    <td className="py-3 px-3.5 align-top text-emerald-900 font-medium leading-snug max-w-xs">
                      {reg.keyEconomics}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Global Issuers — Clean Tabular Matrix */}
      {tab === 'global' && (
        <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Global Card Issuers: Side-by-Side Comparison Table
              </h3>
              <p className="text-xs text-slate-600">
                Business model, flagship portfolios, yield vs. NCO profile, differentiation, and consumer fit.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                  <th className="py-2.5 px-3.5">Issuer &amp; Model</th>
                  <th className="py-2.5 px-3.5">Flagship Products</th>
                  <th className="py-2.5 px-3.5">Yield / NCO</th>
                  <th className="py-2.5 px-3.5">Specialty &amp; Competitive Edge</th>
                  <th className="py-2.5 px-3.5">Best Consumer Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-100">
                {GLOBAL_ISSUERS.map((g) => (
                  <tr key={g.issuer} className="hover:bg-cyan-50/35">
                    <td className="py-3 px-3.5 align-top">
                      <div className="font-display font-bold text-slate-900">{g.issuer}</div>
                      <div className="text-[11px] font-medium text-teal-700 mt-0.5">{g.modelType}</div>
                    </td>
                    <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-[210px]">
                      {g.flagshipProducts}
                    </td>
                    <td className="py-3 px-3.5 align-top font-mono whitespace-nowrap tabular-nums">
                      <div className="font-bold text-teal-800">{g.netYieldProxy} Yield</div>
                      <div className="text-rose-700">{g.ncoProxy} NCO</div>
                    </td>
                    <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                      <span className="font-semibold text-slate-900">{g.specialization}.</span>{' '}
                      {g.differentiation}
                    </td>
                    <td className="py-3 px-3.5 align-top text-emerald-900 font-medium leading-snug max-w-[220px]">
                      {g.bestSegmentValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Entrants + Plain-English Jargon Tables */}
      {tab === 'entrants' && (
        <div className="space-y-4">
          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70">
              <h3 className="font-display text-sm font-bold text-slate-900">
                US &amp; UK Digital Challengers Comparison Table
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Challenger</th>
                    <th className="py-2.5 px-3.5">Transparency UX Innovation</th>
                    <th className="py-2.5 px-3.5">Underwriting / Data Edge</th>
                    <th className="py-2.5 px-3.5">Target Persona</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {NEW_ENTRANTS.map((e) => (
                    <tr key={e.name} className="hover:bg-cyan-50/35">
                      <td className="py-3 px-3.5 align-top whitespace-nowrap">
                        <div className="font-display font-bold text-slate-900">{e.name}</div>
                        <div className="text-[11px] font-mono text-teal-700">{e.market} · {e.backing}</div>
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                        {e.clarityInnovation}
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                        {e.underwritingEdge}
                      </td>
                      <td className="py-3 px-3.5 align-top text-emerald-900 font-medium leading-snug">
                        {e.targetPersona}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-yellow-50/75">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Fine-Print-to-Plain-English Translator Table
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5 text-rose-700 bg-rose-50/40">Legacy Bank Terminology</th>
                    <th className="py-2.5 px-3.5 text-teal-950 bg-teal-50/50">Plain-English UX Translation</th>
                    <th className="py-2.5 px-3.5">Behavioral Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {JARGON_TRANSLATOR.map((j, idx) => (
                    <tr key={idx} className="hover:bg-cyan-50/35">
                      <td className="py-2.5 px-3.5 align-top font-mono text-slate-700">{j.legacy}</td>
                      <td className="py-2.5 px-3.5 align-top font-semibold text-slate-900">{j.modern}</td>
                      <td className="py-2.5 px-3.5 align-top font-medium text-teal-800">{j.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
