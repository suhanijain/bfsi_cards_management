import React, { useState } from 'react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { HISTORICAL_CHART_DATA, HISTORICAL_ERAS } from '../../data/creditCardContent';

type MetricKey = 'nco' | 'paymentRate' | 'revolverShare' | 'cnpShare';

const HISTORY_FAQ_SCENES: ComicScene[] = [
  {
    id: 'gfc-shock',
    label: '1. Why 2008 Changed Cards Forever',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Risk Analyst',
        side: 'left',
        line: 'Credit card losses hit 10.4% during the 2008 crisis—what kept issuers from repeating those hidden fee practices?',
      },
      {
        speaker: 'Nadia',
        role: 'Industry Historian',
        side: 'right',
        line: 'The 2009 CARD Act banned universal default and hair-trigger repricing. Issuers shifted away from penalty fee revenue toward rewards-led transactor loyalty and stress-tested loss reserves.',
      },
    ],
    takeaway: 'Post-2009 regulation capped punitive repricing, pivoting economics toward prime rewards & CECL buffers.',
  },
  {
    id: 'covid-paradox',
    label: '2. COVID Digital & Payment Paradox',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Risk Analyst',
        side: 'left',
        line: 'During COVID lockdowns, why did card charge-offs fall instead of spiking as they did in 2008?',
      },
      {
        speaker: 'Nadia',
        role: 'Industry Historian',
        side: 'right',
        line: 'Fiscal stimulus and lockdown savings pushed monthly payment rates to 44% and compressed NCOs to 1.9%, while card-not-present e-commerce volume surged past 62%.',
      },
    ],
    takeaway: 'COVID compressed losses temporarily via liquidity while permanently migrating spend to digital CNP.',
  },
];

const METRIC_META: Record<MetricKey, { label: string; color: string; summary: string }> = {
  nco: {
    label: 'NCO Rate (%)',
    color: '#E11D48',
    summary: 'Peaked at 10.4% in 2010 GFC; fell to 1.9% during 2021 COVID stimulus before normalizing.',
  },
  paymentRate: {
    label: 'Payment Rate (%)',
    color: '#0D9488',
    summary: 'Surged to 44% in 2021 as households paid down balances with fiscal stimulus.',
  },
  revolverShare: {
    label: 'Revolver ANR (%)',
    color: '#0284C7',
    summary: 'Trended down from ~71% pre-CARD Act toward 44%–54% as rewards transactors grew.',
  },
  cnpShare: {
    label: 'E-Commerce / CNP (%)',
    color: '#CA8A04',
    summary: 'Climbed from 11% (2006) to 62%+ post-COVID, shifting fraud risk to digital rails.',
  },
};

export const HistoricalEvolutionSection: React.FC = () => {
  const [activeEraId, setActiveEraId] = useState<string>('gfc');
  const [activeMetric, setActiveMetric] = useState<MetricKey>('nco');

  const activeEra = HISTORICAL_ERAS.find((e) => e.id === activeEraId) ?? HISTORICAL_ERAS[0];
  const metricInfo = METRIC_META[activeMetric];

  const width = 540;
  const height = 210;
  const padL = 38;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = HISTORICAL_CHART_DATA.map((d) => d[activeMetric]);
  const maxVal = Math.max(...vals, activeMetric === 'nco' ? 12 : 75);

  const points = HISTORICAL_CHART_DATA.map((d, idx) => {
    const x = padL + (idx / (HISTORICAL_CHART_DATA.length - 1)) * plotW;
    const y = padT + plotH - (d[activeMetric] / maxVal) * plotH;
    return { x, y, year: d.year, val: d[activeMetric] };
  });

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr = `${padL},${padT + plotH} ${polylineStr} ${padL + plotW},${padT + plotH}`;

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 2.2 · 2008 Crisis · E-Commerce Shift · COVID Digital Acceleration
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          How Credit Cards Evolved Over Time
        </h2>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_history_timeline_1795937024259.jpg"
        imageAlt="Two analysts reviewing historical credit card evolution milestones from the 2008 crisis to e-commerce and digital acceleration"
        title="FAQ: 2008 Financial Crisis, E-Commerce & COVID Liquidity Shift"
        scenes={HISTORY_FAQ_SCENES}
      />

      {/* Two-Zone Parallel Split: Left Chart + Right Era Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 bg-white border border-cyan-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {(Object.keys(METRIC_META) as MetricKey[]).map((key) => {
                const active = key === activeMetric;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveMetric(key)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-cyan-50/60 text-slate-700 border-cyan-200 hover:bg-cyan-100/70'
                    }`}
                  >
                    {METRIC_META[key].label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-600">{metricInfo.summary}</p>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[400px]">
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + plotH * (1 - frac);
                return (
                  <g key={frac}>
                    <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#CFFAFE" strokeDasharray="3 3" />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#475569" fontFamily="JetBrains Mono, monospace">
                      {Math.round(maxVal * frac)}%
                    </text>
                  </g>
                );
              })}
              <polygon points={areaStr} fill={metricInfo.color} fillOpacity="0.14" />
              <polyline fill="none" stroke={metricInfo.color} strokeWidth="2.5" points={polylineStr} />
              {points.map((p) => (
                <g key={p.year}>
                  <circle cx={p.x} cy={p.y} r="3.6" fill="#FFFFFF" stroke={metricInfo.color} strokeWidth="2.2" />
                  <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F172A" fontFamily="JetBrains Mono, monospace">
                    {p.val}%
                  </text>
                  <text x={p.x} y={height - 6} textAnchor="middle" fontSize="9.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                    {p.year}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-cyan-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {HISTORICAL_ERAS.map((era) => {
              const active = era.id === activeEraId;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setActiveEraId(era.id)}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-cyan-50/60 text-slate-700 border-cyan-200 hover:bg-cyan-100/70'
                  }`}
                >
                  <div className={`text-[10px] font-mono ${active ? 'text-yellow-200' : 'text-teal-700'}`}>
                    {era.period}
                  </div>
                  <div className="font-display text-xs font-bold leading-tight mt-0.5 line-clamp-1">
                    {era.title.split(':')[0].split('&')[0]}
                  </div>
                </button>
              );
            })}
          </div>

          <div>
            <div className="text-xs font-mono text-teal-700 font-semibold">{activeEra.period}</div>
            <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">{activeEra.title}</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="bg-cyan-50/40 border border-cyan-200 rounded-lg p-2.5">
              <div className="font-semibold text-teal-950 mb-0.5">Penetration Shift</div>
              <p className="text-slate-600 leading-snug">{activeEra.penetrationShift}</p>
            </div>
            <div className="bg-cyan-50/40 border border-cyan-200 rounded-lg p-2.5">
              <div className="font-semibold text-teal-950 mb-0.5">Business Model</div>
              <p className="text-slate-600 leading-snug">{activeEra.businessModelShift}</p>
            </div>
            <div className="bg-cyan-50/40 border border-cyan-200 rounded-lg p-2.5">
              <div className="font-semibold text-teal-950 mb-0.5">P&amp;L Impact</div>
              <p className="text-slate-600 leading-snug">{activeEra.pnlBalanceSheetImpact}</p>
            </div>
            <div className="bg-yellow-50/80 border border-yellow-300 rounded-lg p-2.5">
              <div className="font-semibold text-yellow-950 mb-0.5">Catalyst</div>
              <p className="text-slate-700 leading-snug">{activeEra.catalyst}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
