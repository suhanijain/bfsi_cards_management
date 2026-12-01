import React, { useState } from 'react';
import { Landmark, Sliders, ShieldCheck } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';

type TreasuryTab = 'abs_waterfall' | 'ftp_lcr' | 'simulator';

const TREASURY_SCENES: ComicScene[] = [
  {
    id: 'abs-trust',
    label: '1. ABS Master Trust Triggers',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Treasury Analyst',
        side: 'left',
        line: 'Why do large card issuers securitize receivables through Credit Card Master Trusts, and what triggers Early Amortization?',
      },
      {
        speaker: 'Rohan',
        role: 'Asset-Liability Head',
        side: 'right',
        line: 'ABS Master Trusts fund card receivables through AAA-rated bonds at tighter spreads than unsecured debt. If rolling 3-month Excess Spread (Yield minus Coupon, Servicing, and NCOs) drops below 0%–4.5%, Early Amortization traps principal collections to repay bondholders first.',
      },
    ],
    takeaway: 'Excess Spread acts as the first-loss cushion protecting AAA ABS bondholders and funding stability.',
  },
  {
    id: 'lcr-ftp',
    label: '2. Undrawn LCR & FTP Cost',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Treasury Analyst',
        side: 'left',
        line: 'Does granting a $20,000 credit limit to a cardholder who spends $500 per month impose a direct funding cost on Treasury?',
      },
      {
        speaker: 'Rohan',
        role: 'Asset-Liability Head',
        side: 'right',
        line: 'Yes. Under Basel III LCR, committed undrawn retail credit lines carry a 5%–10% 30-day outflow assumption (10%–40% for SME and corporate lines), requiring Treasury to hold High-Quality Liquid Assets (HQLA) and charge FTP liquidity drag.',
      },
    ],
    takeaway: 'Idle undrawn credit lines consume HQLA liquidity under Basel LCR and inflate FTP funding cost.',
  },
];

const ABS_WATERFALL_ROWS = [
  {
    layer: '1. Gross Portfolio Finance & Fee Yield',
    mechanics: 'APR finance charges + annual/late fees + interchange allocation assigned into Master Trust receivables pool.',
    typicalLevel: '17.5% – 22.0% annualized',
    riskNote: 'Must absorb funding coupons, servicing, and charge-offs before any residual cash returns to the bank.',
  },
  {
    layer: '2. Investor Bond Coupon (AAA / AA / BBB Tranches)',
    mechanics: 'Senior AAA (~75%–82% of trust) priced at SOFR + 45–85 bps; subordinated AA/BBB tranches provide credit enhancement.',
    typicalLevel: '4.4% – 5.8% weighted COF',
    riskNote: 'Floating-rate ABS bonds expose excess spread during rapid rate hikes unless APR reprices smoothly.',
  },
  {
    layer: '3. Servicing Fee & Seller’s Interest',
    mechanics: 'Issuer retains ~2.0% servicing fee and holds >= 4%–7% unsecuritized Seller’s Interest to absorb payment/return dilution.',
    typicalLevel: '2.0% fee · >= 5% Seller Share',
    riskNote: 'If holiday spend spikes shrink Seller’s Interest below covenant floor, issuer must inject new receivables.',
  },
  {
    layer: '4. Trust Charge-Off Absorption & Excess Spread',
    mechanics: 'Excess Spread = Trust Yield - Investor Coupon - Servicing Fee - Trust NCOs (3-month rolling average).',
    typicalLevel: '6.5% – 10.5% healthy buffer',
    riskNote: 'Early Amortization triggers if 3m Excess Spread <= 0% (or trapping reserve activates below 4.5%).',
  },
];

const FTP_LCR_ROWS = [
  {
    pillar: 'Matched-Maturity Funds Transfer Pricing (FTP)',
    benchmark: '18–24m behavioral duration swap curve + term liquidity spread',
    impactOnPnl: 'Charges Card P&L true marginal funding cost (~4.5%–6.2%) rather than cheap overnight deposit rates.',
    actionLever: 'Adjust promotional 0% Balance Transfer & SmartEMI hurdles immediately when swap curves shift >= 50 bps.',
  },
  {
    pillar: 'Basel III LCR Outflow Haircuts (Undrawn Lines)',
    benchmark: '5%–10% Retail committed undrawn · 10%–40% SME / Corporate undrawn',
    impactOnPnl: 'Every ₹1 Lakh / $10k of idle printed credit limit forces Treasury to hold HQLA yielding below wholesale COF.',
    actionLever: 'Use Shadow Lines (+10–35%) for seasonal over-the-line bursts and run periodic CLD on dormant high-line accounts.',
  },
  {
    pillar: 'Transactor Float vs. Revolver Funding Mix',
    benchmark: '20–45 day interest-free grace period (Transactors) vs. 9–14m revolve tail',
    impactOnPnl: 'Transactor receivables still require short-term working capital funding during the grace window even with zero NII.',
    actionLever: 'Price annual fees, FX markups, and interchange floors so Transactor segments clear FTP cost + rewards.',
  },
];

export const TreasuryAbsSection: React.FC = () => {
  const [tab, setTab] = useState<TreasuryTab>('abs_waterfall');
  const [trustYield, setTrustYield] = useState<number>(19.5);
  const [absCoupon, setAbsCoupon] = useState<number>(5.1);
  const [trustNco, setTrustNco] = useState<number>(3.6);
  const [undrawnMult, setUndrawnMult] = useState<number>(2.5);

  const servicingFee = 2.0;
  const excessSpread = trustYield - absCoupon - servicingFee - trustNco;
  const lcrHedgeBps = Math.round(undrawnMult * 0.08 * 45); // 8% retail LCR haircut * ~45 bps HQLA carry drag
  const trapStatus =
    excessSpread <= 0
      ? 'EARLY AMORTIZATION TRIGGER'
      : excessSpread < 4.5
      ? 'CASH TRAP / SPREAD RESERVE WARNING'
      : 'HEALTHY EXCESS SPREAD';

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 2.3 · Treasury, Funds Transfer Pricing &amp; ABS Master Trusts
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Treasury, Cost of Funds Sensitivity &amp; ABS Securitization
        </h2>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/treasury_abs_securitization_1795948209963.jpg"
        imageAlt="Treasury executives reviewing card receivables flowing into an ABS Master Trust vault and liquidity blocks"
        title="FAQ: ABS Master Trust Triggers & Basel LCR Undrawn Haircuts"
        scenes={TREASURY_SCENES}
      />

      {/* Tabs directly above controlled views */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap p-1 bg-teal-50 rounded-xl border border-teal-200 gap-1">
          <button
            type="button"
            onClick={() => setTab('abs_waterfall')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'abs_waterfall' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>1. ABS Master Trust &amp; Excess Spread</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('ftp_lcr')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'ftp_lcr' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>2. FTP, COF &amp; Basel LCR Haircuts</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('simulator')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'simulator' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>3. Excess Spread &amp; LCR Simulator</span>
          </button>
        </div>

        {tab === 'abs_waterfall' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Credit Card Master Trust (ABS) Cash-Flow Waterfall &amp; Excess Spread Triggers
              </h3>
              <span className="text-xs font-medium text-teal-900">
                Excess Spread = Trust Yield - Coupon - 2% Servicing - Trust NCOs
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Waterfall Tier</th>
                    <th className="py-2.5 px-3.5">Trust Mechanics &amp; Structure</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Benchmark Level</th>
                    <th className="py-2.5 px-3.5">Covenant &amp; Stress Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {ABS_WATERFALL_ROWS.map((row) => (
                    <tr key={row.layer} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[190px]">{row.layer}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.mechanics}</td>
                      <td className="py-2.5 px-3.5 align-top bg-yellow-50/35 font-mono font-semibold text-teal-900 whitespace-nowrap">{row.typicalLevel}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.riskNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'ftp_lcr' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Funds Transfer Pricing (FTP), Cost-of-Funds Sensitivity &amp; Basel LCR Undrawn Haircuts
              </h3>
              <span className="text-xs font-medium text-yellow-950">
                How Treasury Liquidity Rules Shape Credit Line &amp; Promo Pricing
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Treasury Mechanism</th>
                    <th className="py-2.5 px-3.5">Regulatory / FTP Benchmark</th>
                    <th className="py-2.5 px-3.5">P&amp;L &amp; Capital Impact</th>
                    <th className="py-2.5 px-3.5 bg-teal-50/70 text-teal-950">Portfolio Action Lever</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {FTP_LCR_ROWS.map((row) => (
                    <tr key={row.pillar} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[195px]">{row.pillar}</td>
                      <td className="py-2.5 px-3.5 align-top font-mono text-[11px] text-teal-900 max-w-[205px]">{row.benchmark}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.impactOnPnl}</td>
                      <td className="py-2.5 px-3.5 align-top bg-teal-50/35 text-slate-900 font-medium leading-snug max-w-xs">{row.actionLever}</td>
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
                ABS Master Trust Excess Spread &amp; Basel LCR Carry Calculator
              </h3>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Trust Gross Yield (Finance + Fees)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{trustYield.toFixed(1)}%</span>
                </div>
                <input type="range" min={13} max={25} step={0.5} value={trustYield} onChange={(e) => setTrustYield(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">ABS Investor Coupon / FTP Cost of Funds</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{absCoupon.toFixed(1)}%</span>
                </div>
                <input type="range" min={2.5} max={8.5} step={0.2} value={absCoupon} onChange={(e) => setAbsCoupon(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Annualized Trust Net Charge-Off (NCO)</span>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">{trustNco.toFixed(1)}%</span>
                </div>
                <input type="range" min={1.5} max={9.5} step={0.3} value={trustNco} onChange={(e) => setTrustNco(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Undrawn Credit Line Multiple (vs Drawn Bal)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">{undrawnMult.toFixed(1)}x</span>
                </div>
                <input type="range" min={0.5} max={4.5} step={0.5} value={undrawnMult} onChange={(e) => setUndrawnMult(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-800">ABS Excess Spread</div>
                <div className={`font-mono text-2xl font-extrabold mt-1 tabular-nums ${excessSpread >= 4.5 ? 'text-teal-800' : 'text-rose-700'}`}>
                  {excessSpread.toFixed(2)}%
                </div>
                <div className="text-[11px] text-slate-600">After 2.0% Servicing Fee</div>
              </div>
              <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-yellow-900">Basel LCR Carry Drag</div>
                <div className="font-mono text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  {lcrHedgeBps} bps
                </div>
                <div className="text-[11px] text-slate-600">8% Undrawn HQLA Cost</div>
              </div>
              <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-900">Trust Covenant Status</div>
                <div className={`font-display text-xs font-extrabold mt-2 ${excessSpread >= 4.5 ? 'text-teal-800' : 'text-rose-700'}`}>
                  {trapStatus}
                </div>
                <div className="text-[11px] text-slate-600 mt-1">Trap Floor: 4.5%</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
