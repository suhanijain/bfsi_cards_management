import React, { useState } from 'react';
import { Scale, Sliders, Terminal } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { PythonLab } from '../PythonLab';
import { PYTHON_LABS } from '../../data/pythonLabs';

type DisputeTab = 'ce3_matrix' | 'roi_sim' | 'python_lab';

interface DisputesChargebacksProps {
  onOpenWorkbench?: (labId: string) => void;
}

const DISPUTE_SCENES: ComicScene[] = [
  {
    id: 'friendly-fraud',
    label: '1. Friendly Fraud vs True Fraud',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Disputes Lead',
        side: 'left',
        line: 'Why are over 40% of retail card chargebacks initiated by the genuine cardholder rather than third-party card theft?',
      },
      {
        speaker: 'Vikram',
        role: 'Payments Counsel',
        side: 'right',
        line: 'First-party misuse ("friendly fraud") stems from unrecognized billing descriptors, household subscriptions, or bypassing merchant return workflows. Visa Compelling Evidence 3.0 allows merchants and acquirers to shift liability back when at least two prior undisputed settled transactions match the same device and IP.',
      },
    ],
    takeaway: 'Visa CE 3.0 shifts liability back onto friendly-fraud filers when 2+ historical device/IP links match.',
  },
  {
    id: 'rdr-roi',
    label: '2. Pre-Dispute RDR & ROI',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Disputes Lead',
        side: 'left',
        line: 'Should an issuer or merchant contest every $25 friendly-fraud claim through network representment?',
      },
      {
        speaker: 'Vikram',
        role: 'Payments Counsel',
        side: 'right',
        line: 'No. Manual representment incurs $18–$30 in operational and arbitration costs. Below the breakeven ticket threshold, automated Verifi RDR or Ethoca pre-dispute alerts resolve the claim for $5–$10 while protecting Visa VAMP dispute ratios.',
      },
    ],
    takeaway: 'Use automated RDR / Ethoca alerts on sub-breakeven tickets and CE 3.0 representment above breakeven.',
  },
];

const DISPUTE_STRATEGIES = [
  {
    category: '1. True 3rd-Party Unauthorized Fraud',
    signal: 'New unrecognized device, 800+ km geo-jump, stolen PAN/credential stuffing.',
    mechanism: 'Standard Reason Code 10.4; network liability sits with issuer (if 3DS/EMV present) or merchant (non-3DS CNP).',
    playbook: 'Accept rapid liability settlement; feed confirmed fraud label back into FraudMLP / GraphSAGE within 24h.',
  },
  {
    category: '2. First-Party Misuse ("Friendly Fraud")',
    signal: 'Matches cardholder home IP, device fingerprint, shipping address & prior subscription history.',
    mechanism: 'Visa Compelling Evidence 3.0 (CE 3.0): requires 2+ undisputed historical txns >= 120 days old sharing >= 2 core elements (Device ID, IP, Login ID, Address).',
    playbook: 'Auto-assemble CE 3.0 evidence pack for representment; block repeat friendly-fraud abusers from instant provisional credit.',
  },
  {
    category: '3. Pre-Dispute Deflection (Verifi RDR / Ethoca)',
    signal: 'Cardholder calls issuer support ("I don’t recognize this $32 billing descriptor").',
    mechanism: 'Real-time alert pings merchant before formal chargeback is filed; merchant pushes receipt detail or triggers instant auto-refund.',
    playbook: 'Auto-deflect tickets below representment breakeven (~$35–$55) to avoid chargeback fees & Visa VAMP ratio penalties.',
  },
  {
    category: '4. Merchant Quality / Goods Not Received (RC 13.x)',
    signal: 'Tracking shows unshipped parcel, cancelled event, or defective merchandise.',
    mechanism: 'Cardholder wins unless merchant proves signed delivery / service consumption before dispute window.',
    playbook: 'Issuer enforces provisional credit clawback discipline only if merchant delivers clear signed proof of receipt.',
  },
];

export const DisputesChargebacksSection: React.FC<DisputesChargebacksProps> = ({
  onOpenWorkbench,
}) => {
  const [tab, setTab] = useState<DisputeTab>('ce3_matrix');
  const [ticketUsd, setTicketUsd] = useState<number>(110);
  const [winRatePct, setWinRatePct] = useState<number>(58);
  const [opsCostUsd, setOpsCostUsd] = useState<number>(24);
  const [rdrFeeUsd, setRdrFeeUsd] = useState<number>(9);

  const expectedRepEv = ticketUsd * (winRatePct / 100) - opsCostUsd;
  const rdrDeflectNet = -rdrFeeUsd; // avoids full chargeback admin fee (~$15-$25) + keeps VAMP ratio clean
  const breakevenTicket = Math.round(opsCostUsd / Math.max(0.05, winRatePct / 100));
  const optimalRoute =
    expectedRepEv > 12
      ? 'Fight via Visa CE 3.0 Representment'
      : ticketUsd <= breakevenTicket
      ? 'Deflect via Pre-Dispute RDR / Ethoca Alert'
      : 'Manual Review / Selective Write-Off';

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 3.4 · Dispute &amp; Chargeback Economics (Friendly Fraud &amp; Visa CE 3.0)
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            First-Party Dispute Defense, Pre-Dispute Alerts &amp; Representment ROI
          </h2>
        </div>
        {onOpenWorkbench && (
          <button
            type="button"
            onClick={() => onOpenWorkbench('dispute_chargeback_roi')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-200 hover:bg-yellow-300 text-yellow-950 border border-yellow-400 whitespace-nowrap shrink-0"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Open Lab 12 in Workbench</span>
          </button>
        )}
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/disputes_ce3_chargeback_1795948210702.jpg"
        imageAlt="Fraud analyst and payments lead reviewing verified device, shipping confirmation, and Visa CE 3.0 compliance on a dashboard"
        title="FAQ: Visa CE 3.0 Friendly Fraud Defense & Pre-Dispute RDR"
        scenes={DISPUTE_SCENES}
      />

      <div className="space-y-3">
        <div className="inline-flex flex-wrap p-1 bg-teal-50 rounded-xl border border-teal-200 gap-1">
          <button
            type="button"
            onClick={() => setTab('ce3_matrix')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'ce3_matrix' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>1. Friendly Fraud, CE 3.0 &amp; Pre-Dispute Alerts</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('roi_sim')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'roi_sim' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>2. Representment ROI &amp; Breakeven Calculator</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('python_lab')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'python_lab' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>3. Live Python Representment ROI Lab</span>
          </button>
        </div>

        {tab === 'ce3_matrix' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Dispute Taxonomy: First-Party Friendly Fraud vs. Pre-Dispute Deflection (Verifi / Ethoca)
              </h3>
              <span className="text-xs font-medium text-teal-900">
                Visa CE 3.0 · RDR / Ethoca Alerts · Representment Triage
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Dispute Category</th>
                    <th className="py-2.5 px-3.5">Key Diagnostic Signal</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Network Rule / CE 3.0 Mechanism</th>
                    <th className="py-2.5 px-3.5">Optimal Operations Playbook</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {DISPUTE_STRATEGIES.map((row) => (
                    <tr key={row.category} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[195px]">{row.category}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.signal}</td>
                      <td className="py-2.5 px-3.5 align-top bg-yellow-50/35 text-teal-900 font-medium leading-snug max-w-xs">{row.mechanism}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.playbook}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 border-t border-teal-200 bg-yellow-50/75 text-xs text-slate-800">
              <strong className="text-teal-950">Model Policy Safety Nets (RepresentmentWinNet):</strong> Even when the win model scores above PDO 515, policy rules enforce (1) Net Expected Value hurdle &gt; $12 / ₹300, (2) strict Visa CE 3.0 match (&ge;2 settled undisputed txns &ge;120 days old on same Device/IP), (3) serial first-party abuse velocity cap (&ge;3 claims in 12m blocks auto-credit), and (4) statutory Reg E / Reg Z provisional credit SLA clocks.
            </div>
          </div>
        )}

        {tab === 'roi_sim' && (
          <div className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center shadow-xs">
            <div className="lg:col-span-6 space-y-3 text-xs">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Representment Expected Value vs. Pre-Dispute RDR Breakeven
              </h3>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Disputed Transaction Amount</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">${ticketUsd}</span>
                </div>
                <input type="range" min={15} max={500} step={5} value={ticketUsd} onChange={(e) => setTicketUsd(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Predicted Representment Win Rate (w/ CE 3.0)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{winRatePct}%</span>
                </div>
                <input type="range" min={20} max={85} step={2} value={winRatePct} onChange={(e) => setWinRatePct(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Ops + Arbitration Cost per Representment</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">${opsCostUsd}</span>
                </div>
                <input type="range" min={10} max={45} step={1} value={opsCostUsd} onChange={(e) => setOpsCostUsd(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Pre-Dispute Alert Fee (Verifi RDR / Ethoca)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">${rdrFeeUsd}</span>
                </div>
                <input type="range" min={4} max={20} step={1} value={rdrFeeUsd} onChange={(e) => setRdrFeeUsd(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-800">Representment Net EV</div>
                <div className={`font-mono text-2xl font-extrabold mt-1 tabular-nums ${expectedRepEv >= 0 ? 'text-teal-800' : 'text-rose-700'}`}>
                  {expectedRepEv >= 0 ? '+' : ''}${expectedRepEv.toFixed(1)}
                </div>
                <div className="text-[11px] text-slate-600">Breakeven: ${breakevenTicket}</div>
              </div>
              <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-yellow-900">RDR Alert Net Fee</div>
                <div className="font-mono text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  ${Math.abs(rdrDeflectNet)}
                </div>
                <div className="text-[11px] text-slate-600">Protects VAMP ratio</div>
              </div>
              <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-900">Optimal Routing</div>
                <div className="font-display text-xs font-extrabold text-teal-900 mt-2 leading-snug">
                  {optimalRoute}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'python_lab' && (
          <PythonLab
            title={PYTHON_LABS.dispute_chargeback_roi.title}
            subtitle={PYTHON_LABS.dispute_chargeback_roi.subtitle}
            initialCode={PYTHON_LABS.dispute_chargeback_roi.code}
            packages={PYTHON_LABS.dispute_chargeback_roi.packages}
            heightClass="h-72"
          />
        )}
      </div>
    </section>
  );
};
