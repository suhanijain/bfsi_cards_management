import React, { useState } from 'react';
import { QrCode, Landmark, Terminal } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { PythonLab } from '../PythonLab';
import { PYTHON_LABS } from '../../data/pythonLabs';

type A2aTab = 'upi_defense' | 'open_banking' | 'python_lab';

interface A2aOpenBankingProps {
  onOpenWorkbench?: (labId: string) => void;
}

const A2A_SCENES: ComicScene[] = [
  {
    id: 'upi-credit',
    label: '1. Defending Zero-MDR A2A',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Strategy Lead',
        side: 'left',
        line: 'Account-to-account rails such as UPI, Pix, and FedNow carry near-zero merchant MDR. Can banks prevent them from eroding credit card interchange on daily spend?',
      },
      {
        speaker: 'Rohan',
        role: 'Payments Architect',
        side: 'right',
        line: 'Debit-linked A2A captures small-ticket cash, yet consumers still value a 45-day working-capital float and rewards. RuPay Credit-on-UPI embeds a revolving credit line directly inside the QR flow—capturing MDR above ₹2,000 alongside SmartEMI and revolve NII.',
      },
    ],
    takeaway: 'Credit-on-UPI turns zero-MDR QR habits into revolving credit origination & merchant-fee capture.',
  },
  {
    id: 'aa-underwriting',
    label: '2. Open Banking Cash-Flow',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Strategy Lead',
        side: 'left',
        line: 'How can an issuer responsibly underwrite early-career salaried or gig applicants who have thin CIBIL or FICO credit files?',
      },
      {
        speaker: 'Rohan',
        role: 'Payments Architect',
        side: 'right',
        line: 'Consented Open Banking via CFPB Section 1033 in the US or India’s Account Aggregator framework. Verifying payroll deposit regularity, rent streaks, and end-of-month checking buffers lifts approvals by 18%–25% at equivalent charge-off rates.',
      },
    ],
    takeaway: 'Account Aggregator / CFPB 1033 cash-flow signals replace thin-file guesswork with live liquidity proof.',
  },
];

const A2A_VS_CREDIT_ROWS = [
  {
    rail: '1. Instant A2A / Debit UPI / Pix / FedNow',
    mdr: '0.00% – 0.15% (Regulated / Zero-MDR)',
    creditFloat: 'None (Immediate debit from checking)',
    unitEconomics: 'Customer retention anchor only; zero direct payment revenue on micro-tickets.',
    issuerDefense: 'Bundle checking + card autopay; capture primary salary account to cross-sell cards & loans.',
  },
  {
    rail: '2. RuPay Credit-on-UPI (Hybrid QR + Credit)',
    mdr: '0% <= ₹2,000 (small merchant) · 1.1%–2.0% > ₹2,000',
    creditFloat: 'Up to 45–50 day interest-free cycle + Revolve / EMI',
    unitEconomics: '2x–3x transaction frequency lift vs. physical card; monetizes via SmartEMI + >₹2k MDR + revolve NII.',
    issuerDefense: 'Pre-approve instant virtual UPI credit lines; enforce tight reward caps on sub-₹2,000 zero-MDR QR scans.',
  },
  {
    rail: '3. Open-Loop Card Plastic / Token (Visa / MC)',
    mdr: '1.60% – 2.30% (US / Global Uncapped) · 0.30% EU',
    creditFloat: 'Full revolving line + Shadow OTL buffer',
    unitEconomics: 'Highest yield on travel, e-commerce CNP, FX markup, and co-brand ecosystems.',
    issuerDefense: 'Defend big-ticket & cross-border wallet via dispute protection (chargebacks) & lounge/miles perks.',
  },
];

const OPEN_BANKING_FEATURES = [
  {
    feature: 'Payroll Deposit Regularity (6m)',
    source: 'CFPB 1033 / India Account Aggregator (AA)',
    signalMeaning: 'Verifies recurring salary / gig inflow stability independent of static employer HR letters.',
    pdImpact: 'Cuts thin-file 12m PD by 35%–45% vs. bureau-only scorecards.',
  },
  {
    feature: 'End-of-Month Cash Buffer Ratio',
    source: 'Checking / Savings EOD Balances ÷ Monthly Expenses',
    signalMeaning: 'Measures true liquidity cushion right before card statement due dates.',
    pdImpact: 'Strongest predictor of full-pay Transactor stability vs. early revolve distress.',
  },
  {
    feature: 'Rent & Utility On-Time Streak',
    source: 'Recurring ACH / UPI Mandate Debits',
    signalMeaning: 'Demonstrates 12–24 months of disciplined payment behavior absent from traditional bureau tradelines.',
    pdImpact: 'Expands prime card approvals by +18% to +25% for Gen-Z & new-to-credit cohorts.',
  },
  {
    feature: 'NSF / Overdraft & Bounced Mandate Count',
    source: 'Bank Account Return / Inward Bounce Flags',
    signalMeaning: 'Real-time early-warning indicator of cash crunch months before 30-DPD bureau reporting.',
    pdImpact: 'Triggers immediate Shadow Line suppression & proactive CLI hold before loss roll.',
  },
];

export const A2aOpenBankingSection: React.FC<A2aOpenBankingProps> = ({
  onOpenWorkbench,
}) => {
  const [tab, setTab] = useState<A2aTab>('upi_defense');

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 5.4 · Real-Time A2A / UPI Credit Defense &amp; Open Banking Cash-Flow Underwriting
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Credit-on-UPI Economics &amp; Account Aggregator / CFPB 1033 Scoring
          </h2>
        </div>
        {onOpenWorkbench && (
          <button
            type="button"
            onClick={() => onOpenWorkbench('open_banking_upi_credit')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-200 hover:bg-yellow-300 text-yellow-950 border border-yellow-400 whitespace-nowrap shrink-0"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Open Lab 13 in Workbench</span>
          </button>
        )}
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/open_banking_upi_credit_1795947187742.jpg"
        imageAlt="Shopper scanning a Credit-on-UPI QR code while consented Open Banking payroll data flows into an automated risk approval screen"
        title="FAQ: Credit-on-UPI Defense & Open Banking Underwriting"
        scenes={A2A_SCENES}
      />

      <div className="space-y-3">
        <div className="inline-flex flex-wrap p-1 bg-teal-50 rounded-xl border border-teal-200 gap-1">
          <button
            type="button"
            onClick={() => setTab('upi_defense')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'upi_defense' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>1. Credit-on-UPI vs. Zero-MDR A2A Rails</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('open_banking')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'open_banking' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>2. CFPB 1033 &amp; Account Aggregator Signals</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('python_lab')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'python_lab' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>3. Live Open Banking PDO Scorecard Lab</span>
          </button>
        </div>

        {tab === 'upi_defense' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Rail Comparison: Zero-MDR Instant A2A vs. Credit-on-UPI vs. Open-Loop Card Plastic
              </h3>
              <span className="text-xs font-medium text-teal-900">
                Capturing Everyday QR Frequency While Protecting RoA
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Payment Rail</th>
                    <th className="py-2.5 px-3.5">Merchant MDR / Interchange</th>
                    <th className="py-2.5 px-3.5">Credit Float &amp; EMI</th>
                    <th className="py-2.5 px-3.5">Unit Economics</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Issuer Defense Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {A2A_VS_CREDIT_ROWS.map((row) => (
                    <tr key={row.rail} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[185px]">{row.rail}</td>
                      <td className="py-2.5 px-3.5 align-top font-mono text-[11px] text-teal-900 max-w-[175px]">{row.mdr}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-[170px]">{row.creditFloat}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.unitEconomics}</td>
                      <td className="py-2.5 px-3.5 align-top bg-yellow-50/35 text-slate-900 font-medium leading-snug max-w-xs">{row.issuerDefense}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'open_banking' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Open Banking Cash-Flow Underwriting Signals (CFPB Section 1033 &amp; India Account Aggregator)
              </h3>
              <span className="text-xs font-medium text-yellow-950">
                Thin-File Approval Lift (+18%–25%) at Equal Loss Rates
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Cash-Flow Feature</th>
                    <th className="py-2.5 px-3.5">Open Banking API Source</th>
                    <th className="py-2.5 px-3.5">Underwriting Signal</th>
                    <th className="py-2.5 px-3.5 bg-teal-50/70 text-teal-950">PD &amp; Approval Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {OPEN_BANKING_FEATURES.map((row) => (
                    <tr key={row.feature} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[185px]">{row.feature}</td>
                      <td className="py-2.5 px-3.5 align-top font-mono text-[11px] text-teal-900 max-w-[185px]">{row.source}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.signalMeaning}</td>
                      <td className="py-2.5 px-3.5 align-top bg-teal-50/35 text-slate-900 font-medium leading-snug max-w-xs">{row.pdImpact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2.5 border-t border-teal-200 bg-yellow-50/75 text-xs text-slate-800">
              <strong className="text-teal-950">Model Policy Safety Nets (OpenBankNet + PDO &ge; 600):</strong> Even if the combined cash-flow score passes cutoff, policy hard gates require (1) &ge;3 consecutive months of verified salary/payroll credits, (2) End-of-Month liquidity buffer &ge; 1.2&times; projected monthly EMI, (3) fewer than 2 NSF/ECS inward bounces in trailing 6 months, and (4) NPCI Credit-on-UPI daily velocity and cooling-off caps.
            </div>
          </div>
        )}

        {tab === 'python_lab' && (
          <PythonLab
            title={PYTHON_LABS.open_banking_upi_credit.title}
            subtitle={PYTHON_LABS.open_banking_upi_credit.subtitle}
            initialCode={PYTHON_LABS.open_banking_upi_credit.code}
            packages={PYTHON_LABS.open_banking_upi_credit.packages}
            heightClass="h-72"
          />
        )}
      </div>
    </section>
  );
};
