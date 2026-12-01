import React, { useState } from 'react';
import { Network, ArrowRight } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';

const NETWORK_FAQ_SCENES: ComicScene[] = [
  {
    id: 'faq-split',
    label: 'FAQ 1: Who Gets the Fee?',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Analyst',
        side: 'left',
        line: 'When a merchant pays 2.35% on a $100 Visa swipe, does Visa actually keep all $2.35?',
      },
      {
        speaker: 'Tariq',
        role: 'Payments Strategist',
        side: 'right',
        line: 'Not at all. The issuing bank keeps ~$1.85 interchange, the acquirer and processor retain ~$0.35, and Visa collects a ~15¢ network assessment fee with zero credit loss exposure.',
      },
    ],
    takeaway: 'Visa & Mastercard operate asset-light payment network switches (~60% operating margins) while issuing banks assume credit risk.',
  },
  {
    id: 'faq-closed',
    label: 'FAQ 2: Closed-Loop Edge',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Analyst',
        side: 'left',
        line: 'Then why is American Express called a 3-party Closed Loop, and how does that help them?',
      },
      {
        speaker: 'Tariq',
        role: 'Payments Strategist',
        side: 'right',
        line: 'Amex operates simultaneously as issuer, payment network, and merchant acquirer. It retains the full ~2.40% merchant discount revenue and captures dual-sided cardholder and merchant telemetry.',
      },
    ],
    takeaway: 'Closed-Loop networks retain 100% of merchant discount revenue plus unified end-to-end transaction telemetry.',
  },
];

interface NetworkRow {
  provider: string;
  loopArchitecture: string;
  revenueEngine: string;
  marginAndRisk: string;
  dataGranularity: string;
  strategicTradeoff: string;
}

const NETWORK_COMPARISON: NetworkRow[] = [
  {
    provider: 'Visa / Mastercard',
    loopArchitecture: '4-Party Open Loop (Issuer + Acquirer + Network + Merchant)',
    revenueEngine: 'Network assessment & cross-border switch fees (~0.13%–0.18% of GDV); issuers retain interchange',
    marginAndRisk: '~58%–67% operating margins · $0 credit/NCO balance sheet exposure',
    dataGranularity: 'Authorization & MCC level; relies on partner banks for full customer KYC/income context',
    strategicTradeoff: 'Universal global acceptance (~130M+ locations), without direct control over issuer underwriting or rewards',
  },
  {
    provider: 'American Express',
    loopArchitecture: '3-Party Closed Loop (Unified Issuing + Network + Acquiring)',
    revenueEngine: 'Full Merchant Discount Rate (~2.35%+ avg) + Cardmember annual fees + selective NII',
    marginAndRisk: '~18%–22% ROE on owned receivables · Carries full credit loss & capital risk',
    dataGranularity: 'Unified dual-sided telemetry: captures both cardholder demographics and merchant SKU/travel details',
    strategicTradeoff: 'Higher fee yield funds premium lounges/rewards with low NCOs (~2.1%), balanced against narrower SME acceptance',
  },
  {
    provider: 'Discover (Joining Capital One)',
    loopArchitecture: '3-Party Closed Loop + Pulse Debit / Diners Club',
    revenueEngine: 'Discount revenue + prime/near-prime revolving NII (~75%+ revolver ANR)',
    marginAndRisk: 'High net yield (~11.5%) offset by higher NCOs (~3.8%–4.8%)',
    dataGranularity: 'Integrated issuer + network rails enable seamless merchant cash-back offers',
    strategicTradeoff: 'Vertical integration allows issuers to route volume onto proprietary rails, mitigating Durbin caps and external network fees',
  },
  {
    provider: 'RuPay / Domestic Rails',
    loopArchitecture: 'Domestic Open-Loop + UPI QR Interoperability (India)',
    revenueEngine: 'Low domestic switch fees + Credit-on-UPI MDR on tickets >INR 2,000',
    marginAndRisk: 'Regulated domestic switch pricing; issuing banks retain credit risk',
    dataGranularity: 'Captures high-frequency micro-ticket merchant QR flows',
    strategicTradeoff: 'Expansive domestic QR reach (50M+ merchants), requiring international co-badge alliances for global travel',
  },
];

const CLOSED_VS_OPEN_ROWS = [
  {
    dimension: 'Merchant Relationship Ownership',
    openLoop: 'Merchant Acquirer (Stripe, Adyen, Razorpay, Fiserv) contracts merchant & sets MDR pricing.',
    closedLoop: 'Proprietary network (Amex / Discover) contracts directly with merchants or aggregator PSPs.',
  },
  {
    dimension: 'Allocation of $2.40 MDR on a $100 Swipe',
    openLoop: '~$1.85 Issuer Interchange + ~$0.15 Network Assessment + ~$0.40 Acquirer/Processor.',
    closedLoop: '~$2.40 stays 100% inside the Closed-Loop P&L (zero external network assessment or acquirer split).',
  },
  {
    dimension: 'Balance Sheet & Capital Intensity',
    openLoop: 'Asset-light payment network switch: Visa/MC hold zero cardholder receivables and zero ECL reserves.',
    closedLoop: 'Balance-sheet lender: funds receivables via deposits/debt and maintains Basel CET1 capital.',
  },
  {
    dimension: 'Data Visibility & Offer Targeting',
    openLoop: 'Issuer observes cardholder spend; Acquirer observes checkout SKUs—split ledger visibility.',
    closedLoop: 'Unified closed-loop ledger matches merchant SKU telemetry directly to cardholder profiles in real time.',
  },
];

export const NetworksClosedLoopSection: React.FC = () => {
  const [ticketAmt, setTicketAmt] = useState<number>(100);
  const [loopTab, setLoopTab] = useState<'table' | 'split'>('table');

  const openIssuerInterchange = ticketAmt * 0.0185;
  const openNetworkFee = ticketAmt * 0.0015;
  const openAcquirerFee = ticketAmt * 0.0035;
  const openMerchantNet = ticketAmt - (openIssuerInterchange + openNetworkFee + openAcquirerFee);

  const closedDiscountRev = ticketAmt * 0.024;
  const closedMerchantNet = ticketAmt - closedDiscountRev;

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 1.4 · Visa · Mastercard · American Express · Discover · RuPay
        </span>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Payment Networks &amp; Open-Loop vs. Closed-Loop Economics
        </h1>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_network_loops_1795937022430.jpg"
        imageAlt="Professionals examining connected merchant, bank, and card network nodes at a POS terminal"
        title="FAQ: Open-Loop Payment Networks vs. Closed-Loop Architecture"
        scenes={NETWORK_FAQ_SCENES}
      />

      {/* Tabs placed directly above the Networks tables / $1 split calculator they switch */}
      <div className="bg-white border border-cyan-200 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <span className="text-xs font-semibold text-teal-900 px-2">
          Select Network Analysis View:
        </span>
        <div className="inline-flex p-1 bg-cyan-50/80 rounded-xl border border-cyan-200 shrink-0">
          <button
            type="button"
            onClick={() => setLoopTab('table')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              loopTab === 'table' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Networks &amp; Loop Tables
          </button>
          <button
            type="button"
            onClick={() => setLoopTab('split')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              loopTab === 'split' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Swipe Fee Split Calculator
          </button>
        </div>
      </div>

      {loopTab === 'table' ? (
        <div className="space-y-4">
          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900">
                1. Global Payment Network Providers Comparison
              </h2>
              <span className="text-xs text-teal-900 font-medium">4-Party Open Loop vs. 3-Party Closed Loop</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Payment Network</th>
                    <th className="py-2.5 px-3.5">Loop Architecture</th>
                    <th className="py-2.5 px-3.5">Revenue Engine</th>
                    <th className="py-2.5 px-3.5">Margin &amp; Balance-Sheet Risk</th>
                    <th className="py-2.5 px-3.5">Strategic Tradeoff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {NETWORK_COMPARISON.map((row, idx) => (
                    <tr key={row.provider} className={idx === 1 ? 'bg-yellow-50/70 hover:bg-yellow-100/50' : 'hover:bg-cyan-50/35'}>
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">
                        {row.provider}
                      </td>
                      <td className="py-2.5 px-3.5 align-top font-semibold text-teal-900">
                        {row.loopArchitecture}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                        {row.revenueEngine}
                      </td>
                      <td className="py-2.5 px-3.5 align-top font-medium text-emerald-900 leading-snug max-w-[210px]">
                        {row.marginAndRisk}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-600 leading-snug max-w-xs">
                        {row.strategicTradeoff}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70">
              <h2 className="font-display text-sm font-bold text-slate-900">
                2. Open-Loop (4-Party) vs. Closed-Loop (3-Party) Structural Economics
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Economic Dimension</th>
                    <th className="py-2.5 px-3.5 text-teal-950 bg-teal-50/60">Open-Loop (Visa / Mastercard)</th>
                    <th className="py-2.5 px-3.5 text-yellow-950 bg-yellow-100/70">Closed-Loop (Amex / Discover)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {CLOSED_VS_OPEN_ROWS.map((r) => (
                    <tr key={r.dimension} className="hover:bg-cyan-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900">
                        {r.dimension}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug">
                        {r.openLoop}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-800 font-medium leading-snug">
                        {r.closedLoop}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-cyan-200 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cyan-100">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-teal-700" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Interactive Transaction Fee Split: Open-Loop vs. Closed-Loop
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-slate-600">Purchase Ticket:</span>
              <input
                type="range"
                min={20}
                max={1000}
                step={20}
                value={ticketAmt}
                onChange={(e) => setTicketAmt(Number(e.target.value))}
                className="w-36 accent-teal-600"
              />
              <span className="font-mono font-bold text-slate-900 tabular-nums">${ticketAmt}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="border border-cyan-200 bg-cyan-50/50 rounded-xl p-4 space-y-2.5">
              <div className="font-display text-sm font-bold text-teal-950">
                Open-Loop 4-Party Split (Visa / MC @ 2.35% MDR)
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-mono flex-wrap">
                <span>Cardholder</span> <ArrowRight className="w-3 h-3" /> <span>Issuer Bank</span>
                <ArrowRight className="w-3 h-3" /> <span>Payment Network</span> <ArrowRight className="w-3 h-3" /> <span>Acquirer</span>
              </div>
              <div className="space-y-1.5 pt-1 tabular-nums">
                <div className="flex justify-between"><span>Merchant Receives</span><strong className="font-mono">${openMerchantNet.toFixed(2)}</strong></div>
                <div className="flex justify-between text-teal-900"><span>Issuer Bank Interchange (~1.85%)</span><strong className="font-mono">${openIssuerInterchange.toFixed(2)}</strong></div>
                <div className="flex justify-between text-slate-700"><span>Network Assessment (~0.15%)</span><strong className="font-mono">${openNetworkFee.toFixed(2)}</strong></div>
                <div className="flex justify-between text-slate-700"><span>Acquirer / Processor (~0.35%)</span><strong className="font-mono">${openAcquirerFee.toFixed(2)}</strong></div>
              </div>
            </div>

            <div className="border border-yellow-300 bg-yellow-50/70 rounded-xl p-4 space-y-2.5">
              <div className="font-display text-sm font-bold text-teal-950">
                Closed-Loop 3-Party Split (Amex @ 2.40% Discount Rate)
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-mono flex-wrap">
                <span>Cardholder</span> <ArrowRight className="w-3 h-3" /> <span>Proprietary Closed-Loop Issuer &amp; Acquirer</span>
              </div>
              <div className="space-y-1.5 pt-1 tabular-nums">
                <div className="flex justify-between"><span>Merchant Receives</span><strong className="font-mono">${closedMerchantNet.toFixed(2)}</strong></div>
                <div className="flex justify-between text-teal-900"><span>100% Retained Discount Revenue (~2.40%)</span><strong className="font-mono">${closedDiscountRev.toFixed(2)}</strong></div>
                <div className="flex justify-between text-slate-500"><span>External Network Assessment</span><span className="font-mono">$0.00</span></div>
                <div className="flex justify-between text-slate-500"><span>External Acquirer Split</span><span className="font-mono">$0.00</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
