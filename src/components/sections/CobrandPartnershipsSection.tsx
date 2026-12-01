import React, { useState } from 'react';
import { Handshake, Sliders } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';

const COBRAND_FAQ_SCENES: ComicScene[] = [
  {
    id: 'faq-winwin',
    label: 'FAQ 1: Why Both Win',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Card Strategist',
        side: 'left',
        line: 'If an airline or Amazon gets zero-fee checkout inside its own stores, how does the bank issuer make money on a co-brand card?',
      },
      {
        speaker: 'Elena',
        role: 'Airline Partner Lead',
        side: 'right',
        line: '65%–75% of co-brand volume occurs outside our airline—at groceries, fuel, and dining. The bank keeps full interchange and interest there, while we sell billions in miles wholesale and strengthen loyalty.',
      },
    ],
    takeaway: 'Partners subsidize in-store checkout; Banks earn full economics on 70% "out-of-store" halo spend.',
  },
  {
    id: 'faq-deals',
    label: 'FAQ 2: Exclusive vs Split',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Card Strategist',
        side: 'left',
        line: 'Why do large programs like Costco–Citi or Delta–Amex sign 7–10 year exclusive contracts instead of partnering with multiple banks?',
      },
      {
        speaker: 'Elena',
        role: 'Airline Partner Lead',
        side: 'right',
        line: 'Exclusivity unlocks sizable upfront signing bounties and guaranteed annual miles purchases, though it creates migration cliff risk when a contract ends—as seen when Costco transitioned from Amex to Citi.',
      },
    ],
    takeaway: 'Multi-year exclusives maximize upfront guarantees; split-issuer deals preserve competitive leverage.',
  },
];

interface CobrandCategoryRow {
  segment: string;
  flagshipExamples: string;
  ticketAndFrequency: string;
  rewardAndFeeStructure: string;
  bankProfitDriver: string;
  partnerBenefit: string;
}

const COBRAND_CATEGORIES: CobrandCategoryRow[] = [
  {
    segment: 'Large-Ticket & Big-Box / Retail',
    flagshipExamples: 'Costco Anywhere (Citi) · Amazon Prime (Chase) · Apple Card · HDFC Tata Neu',
    ticketAndFrequency: '$150 – $2,500+ basket size; high single-ticket financing or bulk warehouse spend',
    rewardAndFeeStructure: '$0 annual fee (or bundled with Prime/Costco membership) + 2%–5% in-store rewards or 0% promo EMI',
    bankProfitDriver: 'Scale aggregate receivables + "out-of-store" halo spend where bank keeps full interchange & NII',
    partnerBenefit: 'Lower effective checkout MDR inside own stores + 20%–35% higher annual member basket spend',
  },
  {
    segment: 'Recurring & Everyday Ecosystems',
    flagshipExamples: 'Swiggy HDFC · Airtel Axis · Starbucks / Uber · Verizon Visa · Target Circle',
    ticketAndFrequency: '15–30 swipes/month ($8–$65 average ticket); automated subscription & daily habit anchor',
    rewardAndFeeStructure: 'Accelerated 3%–10% on daily categories (food delivery, telecom, groceries, transit) in-app',
    bankProfitDriver: 'Top-of-wallet primacy displaces debit/checking share and builds multi-year CLV',
    partnerBenefit: 'Captive app reload/loyalty engagement + merchant-funded targeted offers that lift visit frequency',
  },
  {
    segment: 'Exquisite / Ultra-Premium & Travel',
    flagshipExamples: 'Delta SkyMiles Reserve (Amex) · United Club (Chase) · Marriott Bonvoy · Axis Atlas / Vistara',
    ticketAndFrequency: 'High-ticket travel & dining ($60,000+ annual spend/cardholder); ultra-low delinquency (<1.8% NCO)',
    rewardAndFeeStructure: '$450 – $695+ annual fees; elite airline/hotel status, companion certificates, and airport lounge access',
    bankProfitDriver: 'High non-interest fee income + rich 2.2%+ travel/corporate interchange + high points pre-purchase volume',
    partnerBenefit: 'Multi-billion dollar high-margin cashflow selling miles/seats (e.g., Delta earns ~$7B+/yr from Amex)',
  },
];

const DUAL_VALUE_ROWS = [
  {
    lever: 'Customer Acquisition (CAC)',
    whatPartnerGets: 'Approval bounties of $75–$350+ per new funded account plus instant checkout conversion.',
    whatIssuerGets: 'Slashes paid-media CAC by 50%–70% via captive store traffic, airline apps, and checkout gates.',
  },
  {
    lever: 'In-Store vs. Out-of-Store Spend',
    whatPartnerGets: 'Subsidized/near-zero MDR on purchases inside partner stores + sticky loyalty lock-in.',
    whatIssuerGets: '65%–75% of co-brand volume happens OUTSIDE the partner (groceries, bills) at full interchange & APR spread.',
  },
  {
    lever: 'Loyalty Points Arbitrage',
    whatPartnerGets: 'Sells empty airline seats or hotel nights wholesale at ~0.9¢–1.2¢/pt upfront for guaranteed cash.',
    whatIssuerGets: 'Delivers 1.8¢–2.2¢ perceived travel value to cardholders at ~1.0¢ wholesale cost.',
  },
];

const DEAL_STRUCTURE_ROWS = [
  {
    dimension: 'Contract Horizon & Exclusivity',
    exclusiveDeal: '7–10 year sole-issuer exclusivity (e.g., Delta–Amex, Costco–Citi, United–Chase).',
    multiIssuerDeal: 'Non-exclusive or split-tier rights (e.g., Marriott split across Chase & Amex; multi-bank 1:1 transfers).',
  },
  {
    dimension: 'Upfront Economics & Guarantees',
    exclusiveDeal: 'Large upfront signing bonus + minimum annual points purchase & revenue-share floor.',
    multiIssuerDeal: 'Pay-as-you-go wholesale points pricing; lower fixed guarantee commitments.',
  },
  {
    dimension: 'Negotiating Leverage & Risk',
    exclusiveDeal: 'Merchant extracts tight MDR discounts; Issuer faces severe "cliff risk" at expiration (e.g., Costco Amex → Citi, Walmart CapOne → Synchrony).',
    multiIssuerDeal: 'Partner pits issuers against each other on redemption rates; avoids single-network rejection (Visa + Amex coverage).',
  },
];

export const CobrandPartnershipsSection: React.FC = () => {
  const [tab, setTab] = useState<'categories' | 'deals'>('categories');
  const [outOfStorePct, setOutOfStorePct] = useState<number>(70);
  const [annualSpend, setAnnualSpend] = useState<number>(14000);
  const [revolveRate, setRevolveRate] = useState<number>(35);
  const [bountyAmt, setBountyAmt] = useState<number>(140);

  const inStoreSpend = annualSpend * (1 - outOfStorePct / 100);
  const outStoreSpend = annualSpend * (outOfStorePct / 100);
  const issuerNetInterchange = outStoreSpend * 0.021 + inStoreSpend * 0.004;
  const issuerNii = (annualSpend * 0.25 * (revolveRate / 100)) * 0.145;
  const pointsCost = annualSpend * 0.0115;
  const creditLossAndOps = (annualSpend * 0.25 * (revolveRate / 100)) * 0.036 + 38 + bountyAmt / 4;
  const issuerNetProfit = issuerNetInterchange + issuerNii - pointsCost - creditLossAndOps;

  const partnerMargin = bountyAmt / 4 + annualSpend * 0.0095 + inStoreSpend * 0.012;

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 1.5 · Large-Ticket · Recurring · Exquisite Deals
        </span>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Co-Brand Partnerships &amp; Multi-Year Deal Economics
        </h1>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_cobrand_partner_1795937022612.jpg"
        imageAlt="Airline loyalty manager and bank card strategist shaking hands over a co-branded credit card"
        title="FAQ: Co-Brand Economics for Issuers and Merchant Partners"
        scenes={COBRAND_FAQ_SCENES}
      />

      {/* Tabs directly above the controlled tables & simulator */}
      <div className="bg-white border border-cyan-200 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <span className="text-xs font-semibold text-teal-900 px-2">
          Select Co-Brand Analysis View:
        </span>
        <div className="inline-flex p-1 bg-cyan-50/80 rounded-xl border border-cyan-200 shrink-0">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'categories' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Categories &amp; Dual Value
          </button>
          <button
            type="button"
            onClick={() => setTab('deals')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'deals' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Exclusive vs. Split Deals + Simulator
          </button>
        </div>
      </div>

      {tab === 'categories' ? (
        <div className="space-y-4">
          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900">
                1. Co-Brand Archetypes: Large-Ticket, Recurring &amp; Exquisite Deals
              </h2>
              <span className="text-xs text-teal-900 font-medium">How ticket size &amp; frequency shape card economics</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Co-Brand Category</th>
                    <th className="py-2.5 px-3.5">Major Examples</th>
                    <th className="py-2.5 px-3.5">Ticket &amp; Frequency</th>
                    <th className="py-2.5 px-3.5">Issuer Profit Engine</th>
                    <th className="py-2.5 px-3.5">Merchant Partner Gain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {COBRAND_CATEGORIES.map((c, i) => (
                    <tr key={c.segment} className={i === 2 ? 'bg-yellow-50/70 hover:bg-yellow-100/50' : 'hover:bg-cyan-50/35'}>
                      <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900">
                        {c.segment}
                      </td>
                      <td className="py-3 px-3.5 align-top font-semibold text-teal-900 max-w-[200px]">
                        {c.flagshipExamples}
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-[200px]">
                        <div>{c.ticketAndFrequency}</div>
                        <div className="text-[11px] text-slate-500 mt-1">{c.rewardAndFeeStructure}</div>
                      </td>
                      <td className="py-3 px-3.5 align-top text-emerald-900 font-medium leading-snug max-w-[210px]">
                        {c.bankProfitDriver}
                      </td>
                      <td className="py-3 px-3.5 align-top text-teal-950 font-medium leading-snug max-w-[210px]">
                        {c.partnerBenefit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex items-center gap-2">
              <Handshake className="w-4 h-4 text-teal-700" />
              <h2 className="font-display text-sm font-bold text-slate-900">
                2. Dual-Sided Win-Win: Why Co-Brands Work for Both Merchant &amp; Bank Issuer
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Economic Lever</th>
                    <th className="py-2.5 px-3.5 text-yellow-950 bg-yellow-100/70">What the Merchant Partner Gains</th>
                    <th className="py-2.5 px-3.5 text-teal-950 bg-teal-50/60">What the Bank Issuer Gains</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {DUAL_VALUE_ROWS.map((r) => (
                    <tr key={r.lever} className="hover:bg-cyan-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">
                        {r.lever}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug">
                        {r.whatPartnerGets}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-800 font-medium leading-snug">
                        {r.whatIssuerGets}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Deal Structures: Multi-Year Exclusive Contracts vs. Regular / Split-Issuer Deals
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Contract Dimension</th>
                    <th className="py-2.5 px-3.5 text-teal-950 bg-teal-50/60">Multi-Year Exclusive (7–10 Yr)</th>
                    <th className="py-2.5 px-3.5 text-yellow-950 bg-yellow-100/70">Non-Exclusive / Split-Issuer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-100">
                  {DEAL_STRUCTURE_ROWS.map((r) => (
                    <tr key={r.dimension} className="hover:bg-cyan-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900">
                        {r.dimension}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug">
                        {r.exclusiveDeal}
                      </td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug">
                        {r.multiIssuerDeal}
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
                  Co-Brand Unit Economics Simulator (Annualized Per Active Card)
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600">Out-of-Store %</span>
                    <span className="font-mono font-bold tabular-nums">{outOfStorePct}%</span>
                  </div>
                  <input type="range" min={20} max={85} step={5} value={outOfStorePct} onChange={(e) => setOutOfStorePct(Number(e.target.value))} className="w-full accent-teal-600" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600">Annual Spend</span>
                    <span className="font-mono font-bold tabular-nums">${(annualSpend / 1000).toFixed(0)}k</span>
                  </div>
                  <input type="range" min={4000} max={40000} step={2000} value={annualSpend} onChange={(e) => setAnnualSpend(Number(e.target.value))} className="w-full accent-teal-600" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600">Revolve Share</span>
                    <span className="font-mono font-bold tabular-nums">{revolveRate}%</span>
                  </div>
                  <input type="range" min={5} max={70} step={5} value={revolveRate} onChange={(e) => setRevolveRate(Number(e.target.value))} className="w-full accent-teal-600" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600">Sign Bounty</span>
                    <span className="font-mono font-bold tabular-nums">${bountyAmt}</span>
                  </div>
                  <input type="range" min={50} max={300} step={25} value={bountyAmt} onChange={(e) => setBountyAmt(Number(e.target.value))} className="w-full accent-teal-600" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <div className="bg-cyan-50/70 border border-cyan-200 rounded-xl p-3.5 text-center">
                <div className="text-[11px] font-semibold text-teal-800">Bank Issuer Pre-Tax Profit</div>
                <div className={`font-mono text-2xl font-extrabold my-1 tabular-nums ${issuerNetProfit >= 0 ? 'text-teal-800' : 'text-rose-700'}`}>
                  ${issuerNetProfit.toFixed(0)} / yr
                </div>
                <div className="text-[11px] text-slate-600">Driven by {outOfStorePct}% halo spend</div>
              </div>
              <div className="bg-yellow-50/80 border border-yellow-300 rounded-xl p-3.5 text-center">
                <div className="text-[11px] font-semibold text-yellow-950">Partner Annual Economics</div>
                <div className="font-mono text-2xl font-extrabold text-slate-900 my-1 tabular-nums">
                  +${partnerMargin.toFixed(0)} / yr
                </div>
                <div className="text-[11px] text-slate-600">Bounty + pts sales + MDR lift</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
