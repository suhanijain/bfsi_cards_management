import React, { useState } from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { LIFECYCLE_STAGES } from '../../data/creditCardContent';
import type { DsTab } from './DataScienceLabSection';

export interface LifecycleKpisProps {
  onOpenDataScience?: (tab: DsTab) => void;
  onOpenWorkbench?: (labId: string) => void;
}

const LIFECYCLE_SCENES: ComicScene[] = [
  {
    id: 'first90',
    label: '1. First 90 Days',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'New Cardholder',
        side: 'left',
        line: 'Why do issuers offer a welcome bonus if I spend $1,000 in the first 90 days—isn’t that expensive?',
      },
      {
        speaker: 'Nadia',
        role: 'Portfolio Lead',
        side: 'right',
        line: 'Those first 90 days establish top-of-wallet payment primacy. Once recurring bills and mobile tap wallets link to our card, multi-year CLV repays CAC 4x over.',
      },
    ],
    takeaway: 'First-90-Day activation & "Member Since" tenure convert sign-up promos into multi-year CLV.',
  },
  {
    id: 'tension',
    label: '2. Risk vs. Efficiency',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Junior Analyst',
        side: 'left',
        line: 'Why do Underwriting, Fraud, Portfolio Management, and Collections track completely different KPIs?',
      },
      {
        speaker: 'Nadia',
        role: 'Portfolio Lead',
        side: 'right',
        line: 'Every department balances Risk Control (low NCO, low fraud bps) against Operational Efficiency (sub-second approvals, low false declines, low cost-to-collect, smart debt sale cut-offs).',
      },
    ],
    takeaway: 'Card governance optimizes Risk Control and Operational Efficiency together across all 7 stages.',
  },
  {
    id: 'segmentation',
    label: '3. Profitability & Spend Segments',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Product Strategist',
        side: 'left',
        line: 'Should we give a ₹10,000 travel voucher to every customer who spends heavily on flights?',
      },
      {
        speaker: 'Nadia',
        role: 'Portfolio Lead',
        side: 'right',
        line: 'No—you must cross two lenses. Spend Profile indicates which card variant and offer category fits best (Miles vs. Cashback vs. EMI), while Profitability (Net RAM) sets the sustainable offer budget.',
      },
    ],
    takeaway: 'Spend Profile selects Card Variant & Offer Type; Profitability (RAM) governs Offer Value Budget.',
  },
];

const COLLECTIONS_VARIANTS = [
  {
    variant: '1. Auto-Cure (1–29 DPD)',
    profile: 'First-time payment slip · High cure score (>75% self-cure)',
    strategy: 'Zero agent dialing; automated SMS, WhatsApp/UPI Pay Link & autopay enrollment ($0.20 cost).',
    exitOrSale: 'Do not place with agencies or sell; preserves customer goodwill & avoids unnecessary servicing expense.',
  },
  {
    variant: '2. Active Cure (30–59 DPD)',
    profile: 'Repeat delinquent / medium-high balance ($2,000–$12,000)',
    strategy: 'Uplift-ranked outbound voice agent + SmartEMI fee/interest restructuring if incremental NPV > call cost.',
    exitOrSale: 'Escalate non-responsive high-balance accounts into specialized mid-stage loss mitigation.',
  },
  {
    variant: '3. Hardship & Recovery (60–150 DPD)',
    profile: 'Sustained distress / unemployment shock · Low self-cure (<20%)',
    strategy: 'Structured 12–36m reduced-APR workout plans or 55%–75% lump-sum settlement discount before 180-DPD charge-off.',
    exitOrSale: 'Contingency third-party agency placement on broken Promises-to-Pay (15%–25% contingency fee).',
  },
  {
    variant: '4. Post-CO Portfolio Sale (180+ DPD)',
    profile: 'Charged-off warehouse balances · Residual recovery PV < 12¢/dollar',
    strategy: 'Benchmark internal discounted cash recovery vs. Forward-Flow wholesale debt buyer bid (typically 8¢–14¢/dollar).',
    exitOrSale: 'Execute Forward-Flow Sale if: Stale >180d CO, Cost-to-Collect >35%, or Buyer Bid > Net Internal Recovery PV.',
  },
];

const PROFITABILITY_SEGMENTS = [
  {
    id: 'transactor_prime',
    segment: '1. Prime High-Spend Transactors',
    signal: '100% Pay-in-Full · $3.5k–$15k/mo spend · <0.8% NCO',
    netRam: '+₹24k – ₹65k / yr ($450–$1,100 RAM)',
    offerBudget: 'High (15%–22% of Annual RAM)',
    variantAndAction: 'Invite/Metal Travel & Wealth variants; +25–35% Shadow OTL buffer; concierge & milestone fee waivers.',
  },
  {
    id: 'revolver',
    segment: '2. Disciplined / Healthy Revolvers',
    signal: '25%–55% utilization · Pay > 2x min due · Zero 30+ DPD',
    netRam: '+₹14k – ₹32k / yr (Strong NII + MDR)',
    offerBudget: 'Moderate (12%–18% of RAM)',
    variantAndAction: 'Core Cashback or Flexi-EMI variants; targeted 14%–16% SmartEMI balance offers; +10–15% Shadow OTL.',
  },
  {
    id: 'dormant',
    segment: '3. Low-Spend / Dormant Opportunity',
    signal: '<$150/mo spend · Unrecovered CAC · High external wallet gap',
    netRam: '-₹800 to +₹2,500 / yr',
    offerBudget: 'Capped Micro-Nudge (₹300–₹1,200)',
    variantAndAction: 'Zero-fee / RuPay UPI entry variants; activation sprints (₹500 cashback on 3 utility/grocery autopays).',
  },
  {
    id: 'stressed',
    segment: '4. Stressed / Chronic Revolvers',
    signal: '>80% utilization · Min-due only · Falling bureau score',
    netRam: 'Negative RAM (-₹4k+ after ECL)',
    offerBudget: '₹0 Promotional Spend',
    variantAndAction: 'Hold upgrades; 0% Shadow Buffer + proactive CLD; route to closed-end Loan-on-Card or Hardship Plan.',
  },
  {
    id: 'arbitrage',
    segment: '5. Promo Churners / Arbitrageurs',
    signal: 'Spikes only during 5x welcome bonus or 0% BT · Month-11 attrition',
    netRam: 'Negative Year-1 CLV',
    offerBudget: 'Gated by Spend Milestones',
    variantAndAction: 'Enforce annual fee spend hurdles, reward clawbacks, and exclude from unconditioned retention fee waivers.',
  },
];

const SPEND_PROFILE_SEGMENTS = [
  {
    id: 'travel',
    profile: '1. Affluent Travel & Cross-Border (T&E)',
    mccMix: 'Airlines · Hotels · International POS · Duty-Free (High ticket)',
    revenueEngine: 'High interchange + 1.5%–3.5% FX markup + travel portal spread',
    cardVariant: 'Airline Co-Brand / Metal Points-Transfer Variant',
    offerDesign: '5x–10x portal miles, zero-FX tier, lounge passes, +30% Shadow OTL for overseas hospital/hotel holds.',
  },
  {
    id: 'grocery',
    profile: '2. Everyday Essentials & Commute (UPI / Grocery)',
    mccMix: 'Supermarkets · Fuel · Utilities · Metro/QR (25–40 txns/mo)',
    revenueEngine: 'Recurring habit anchor + co-funded merchant rebates + low attrition',
    cardVariant: 'RuPay Credit-on-UPI / Flat Cashback Variant',
    offerDesign: '3%–5% capped grocery/fuel cashback + 1% surcharge waiver + automated monthly utility bill-pay rewards.',
  },
  {
    id: 'ecomm',
    profile: '3. Digital E-Commerce, Dining & Subscriptions',
    mccMix: 'Marketplaces · Food Delivery · OTT/SaaS · Apparel (Online CNP)',
    revenueEngine: 'Partner marketplace co-marketing subsidies + high card-on-file stickiness',
    cardVariant: 'Virtual Numberless / Partner Co-Brand Variant',
    offerDesign: 'Instant 10% partner checkout discounts during sale festivals + rotating CVV security for recurring SaaS.',
  },
  {
    id: 'emi',
    profile: '4. Big-Ticket Planned & EMI Seekers',
    mccMix: 'Electronics · Healthcare · Education · Furniture ($500–$3k bursts)',
    revenueEngine: 'Processing fees + 13%–18% closed-end SmartEMI / Loan-on-Card yield',
    cardVariant: 'Flexi-EMI / Pre-Approved Loan-on-Card Variant',
    offerDesign: 'Instant post-swipe "Convert to 6/12m EMI" push + merchant-subvented 0% APR + temporary Shadow OTL unlock.',
  },
  {
    id: 'sme',
    profile: '5. SME / Business T&E & Vendor Spend',
    mccMix: 'Cloud SaaS · Logistics · GST/Tax · Inventory (High monthly velocity)',
    revenueEngine: 'Commercial interchange (2.1%–2.6%) + float + multi-employee cards',
    cardVariant: 'Corporate / Commercial Business Variant',
    offerDesign: 'Tiered quarterly volume rebates, ERP/GST invoice export, high Printed + Shadow Line for vendor spikes.',
  },
];

const STAGE_TO_LAB: Record<string, { dsTab: DsTab; labId: string; label: string }> = {
  acquisition: { dsTab: 'underwriting', labId: 'underwriting_woe_logreg', label: 'Underwriting Scorecard Lab' },
  underwriting: { dsTab: 'underwriting', labId: 'underwriting_woe_logreg', label: 'Underwriting & Cut-Off Lab' },
  engagement: { dsTab: 'line_segmentation', labId: 'line_shadow_segmentation', label: 'Segmentation & Line Lab' },
  portfolio: { dsTab: 'ecl', labId: 'portfolio_ecl_ccf', label: 'Portfolio ECL & CCF Lab' },
  fraud: { dsTab: 'fraud', labId: 'fraud_realtime_anomaly', label: 'Real-Time Fraud Lab' },
  retention: { dsTab: 'sow_clv', labId: 'sow_churn_clv', label: 'Churn & 60m CLV Lab' },
  collections: { dsTab: 'collections', labId: 'collections_survival', label: 'Collections Survival Lab' },
};

export const LifecycleKpisSection: React.FC<LifecycleKpisProps> = ({
  onOpenDataScience,
  onOpenWorkbench,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>(LIFECYCLE_STAGES[6].id);
  const [viewMode, setViewMode] = useState<'story' | 'collections' | 'matrix' | 'segmentation'>('story');
  const [selProfit, setSelProfit] = useState<string>('transactor_prime');
  const [selSpend, setSelSpend] = useState<string>('travel');

  const activeStage =
    LIFECYCLE_STAGES.find((s) => s.id === selectedStageId) ?? LIFECYCLE_STAGES[0];
  const linkedLab = STAGE_TO_LAB[activeStage.id];

  const profitObj = PROFITABILITY_SEGMENTS.find((p) => p.id === selProfit) ?? PROFITABILITY_SEGMENTS[0];
  const spendObj = SPEND_PROFILE_SEGMENTS.find((s) => s.id === selSpend) ?? SPEND_PROFILE_SEGMENTS[0];
  const offerMatrixSummary =
    selProfit === 'stressed'
      ? {
          budget: '₹0 Promotional Budget',
          shadow: '0% Shadow Buffer (Hard Cap / CLD)',
          playbook: `Freeze ${spendObj.profile.split('. ')[1]} promo spend; migrate high-ticket balances into structured 18m Hardship EMI.`,
        }
      : selProfit === 'dormant'
      ? {
          budget: '₹500 – ₹1,200 Activation Cap',
          shadow: '+5% Micro-Buffer Only',
          playbook: `Target ${spendObj.profile.split('. ')[1]} with 3-txn activation milestone cashback instead of high fixed-fee upgrades.`,
        }
      : selProfit === 'revolver'
      ? {
          budget: '₹2,500 – ₹5,500/yr + EMI Rebate',
          shadow: '+10% to +15% Shadow OTL Buffer',
          playbook: `Pair ${spendObj.cardVariant} with instant post-swipe SmartEMI & ${spendObj.profile.split('. ')[1]} spend boosters.`,
        }
      : {
          budget: '₹8,000 – ₹18,000/yr Retention Cap',
          shadow: '+25% to +35% Shadow OTL Buffer',
          playbook: `Upgrade to ${spendObj.cardVariant} with full milestone fee waivers & priority ${spendObj.profile.split('. ')[1]} rewards.`,
        };

  return (
    <section className="space-y-4">
      <div className="bg-white border border-teal-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 3.1 · 7-Stage Customer Journey · Departmental KPIs &amp; Collections Variants
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Credit Card Lifecycle &amp; Departmental Governance
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {linkedLab && onOpenDataScience && (
            <button
              type="button"
              onClick={() => onOpenDataScience(linkedLab.dsTab)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 whitespace-nowrap shrink-0"
            >
              <span>DS Module: {linkedLab.label}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {linkedLab && onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench(linkedLab.labId)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-200 hover:bg-yellow-300 text-yellow-950 border border-yellow-400 whitespace-nowrap shrink-0"
            >
              <span>Run Python Lab</span>
            </button>
          )}
        </div>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_lifecycle_journey_1795932268991.jpg"
        imageAlt="Young traveler walking along a bright card journey from welcome envelope to airport tap and app analytics"
        title="FAQ: Onboarding Activation, Departmental KPIs & Dual Segmentation"
        scenes={LIFECYCLE_SCENES}
      />

      {/* Tabs directly above the interactive stage/table view */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap p-1 bg-teal-50 rounded-xl border border-teal-200">
          <button
            type="button"
            onClick={() => setViewMode('story')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              viewMode === 'story' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            1. 7-Stage Interactive Stepper
          </button>
          <button
            type="button"
            onClick={() => setViewMode('collections')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              viewMode === 'collections' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            2. Collections Variants &amp; Portfolio Sale
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              viewMode === 'matrix' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            3. All 7 Departments KPI Matrix
          </button>
          <button
            type="button"
            onClick={() => setViewMode('segmentation')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              viewMode === 'segmentation' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            4. Customer Segmentation (Profitability &amp; Spend)
          </button>
        </div>

        {viewMode === 'story' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {LIFECYCLE_STAGES.map((stage) => {
                const active = stage.id === selectedStageId;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setSelectedStageId(stage.id)}
                    className={`text-left p-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                        : 'bg-white text-slate-800 border-teal-200 hover:border-teal-400'
                    }`}
                  >
                    <div className={`text-[10px] font-mono font-bold ${active ? 'text-yellow-300' : 'text-teal-700'}`}>
                      {stage.order}
                    </div>
                    <div className="font-display text-xs font-semibold leading-tight mt-0.5">
                      {stage.name.split(' (')[0]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs shadow-xs">
              <div className="bg-cyan-50/50 border border-teal-200 rounded-xl p-3">
                <div className="font-display font-bold text-slate-900 mb-1.5">
                  {activeStage.order}. {activeStage.department}
                </div>
                <p className="text-slate-700 mb-2">{activeStage.objective}</p>
                <ul className="space-y-1 text-slate-700">
                  {activeStage.keyLevers.map((l) => (
                    <li key={l}>· {l}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-3">
                <div className="font-display font-bold text-rose-800 mb-2">Risk Control KPIs</div>
                <ul className="space-y-1.5 font-mono text-[11px] text-slate-800">
                  {activeStage.riskKpis.map((k) => (
                    <li key={k} className="bg-white border border-rose-100 rounded-lg px-2.5 py-1.5">{k}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-yellow-50/70 border border-yellow-300 rounded-xl p-3">
                <div className="font-display font-bold text-yellow-950 mb-2">Operational Efficiency KPIs</div>
                <ul className="space-y-1.5 font-mono text-[11px] text-slate-800">
                  {activeStage.efficiencyKpis.map((k) => (
                    <li key={k} className="bg-white border border-yellow-200 rounded-lg px-2.5 py-1.5">{k}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'collections' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-slate-900">
                Collections Model Variants: Auto-Cure · Active Cure · Recovery · Forward-Flow Portfolio Sale
              </span>
              {onOpenDataScience && (
                <button
                  type="button"
                  onClick={() => onOpenDataScience('collections')}
                  className="text-xs font-semibold text-teal-800 hover:underline"
                >
                  Open Collections Survival Python Lab →
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Collections Variant</th>
                    <th className="py-2.5 px-3.5">Account Profile &amp; Model Target</th>
                    <th className="py-2.5 px-3.5">Treatment &amp; Channel Strategy</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Escalation / Portfolio Sale Criteria</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {COLLECTIONS_VARIANTS.map((c) => (
                    <tr key={c.variant} className="hover:bg-teal-50/35">
                      <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">
                        {c.variant}
                      </td>
                      <td className="py-3 px-3.5 align-top text-teal-900 font-medium leading-snug max-w-xs">
                        {c.profile}
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-xs">
                        {c.strategy}
                      </td>
                      <td className="py-3 px-3.5 align-top bg-yellow-50/35 text-slate-900 leading-snug max-w-xs">
                        {c.exitOrSale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewMode === 'matrix' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-teal-50/70 text-slate-700">
                    <th className="py-2.5 px-3.5 font-semibold">Department &amp; Stage</th>
                    <th className="py-2.5 px-3.5 font-semibold">Primary Risk KPIs</th>
                    <th className="py-2.5 px-3.5 font-semibold">Operational Efficiency KPIs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {LIFECYCLE_STAGES.map((s) => (
                    <tr key={s.id} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top">
                        <span className="font-mono text-teal-700 font-bold mr-1.5">{s.order}</span>
                        <span className="font-semibold text-slate-900">{s.department}</span>
                        <div className="text-[11px] text-slate-500">{s.name}</div>
                      </td>
                      <td className="py-2.5 px-3.5 align-top font-mono text-[11px] text-rose-800">
                        {s.riskKpis.join(' · ')}
                      </td>
                      <td className="py-2.5 px-3.5 align-top font-mono text-[11px] text-teal-900">
                        {s.efficiencyKpis.join(' · ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewMode === 'segmentation' && (
          <div className="space-y-4">
            {/* Interactive Profitability x Spend Profile Variant & Offer Configurator */}
            <div className="bg-white border border-teal-200 rounded-xl p-4 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-teal-100">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-700" />
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Profitability × Spend Profile Offer Value &amp; Card Variant Matcher
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  {onOpenDataScience && (
                    <button
                      type="button"
                      onClick={() => onOpenDataScience('line_segmentation')}
                      className="text-xs font-semibold text-teal-800 hover:underline"
                    >
                      Open PyTorch Segmentation Lab →
                    </button>
                  )}
                  {onOpenWorkbench && (
                    <button
                      type="button"
                      onClick={() => onOpenWorkbench('line_shadow_segmentation')}
                      className="text-xs font-semibold text-yellow-900 hover:underline"
                    >
                      Run Lab 10 →
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs items-start">
                <div className="lg:col-span-6 space-y-2.5">
                  <div>
                    <div className="text-[11px] font-semibold text-teal-800 mb-1">
                      Step 1 · Select Profitability Segment (Governs Offer Budget):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'transactor_prime', label: 'High-Spend Transactor' },
                        { id: 'revolver', label: 'Healthy Revolver' },
                        { id: 'dormant', label: 'Low-Spend Dormant' },
                        { id: 'stressed', label: 'Stressed Revolver' },
                      ].map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelProfit(p.id)}
                          className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                            selProfit === p.id
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-cyan-50/60 text-slate-700 border-cyan-200 hover:border-teal-400'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-teal-800 mb-1">
                      Step 2 · Select Spend Profile (Governs Card Variant &amp; Category):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'travel', label: 'Travel & FX' },
                        { id: 'grocery', label: 'Grocery & UPI' },
                        { id: 'ecomm', label: 'E-Comm & Dining' },
                        { id: 'emi', label: 'Big-Ticket EMI' },
                        { id: 'sme', label: 'SME Vendor' },
                      ].map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setSelSpend(sp.id)}
                          className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                            selSpend === sp.id
                              ? 'bg-yellow-300 text-teal-950 border-yellow-400'
                              : 'bg-white text-slate-700 border-teal-200 hover:border-teal-400'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 bg-cyan-50/50 border border-teal-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display font-bold text-slate-900">
                      {selProfit === 'stressed' ? 'Hold / Restructure Card' : spendObj.cardVariant}
                    </span>
                    <span className="font-mono font-bold text-teal-900">
                      {offerMatrixSummary.budget}
                    </span>
                  </div>
                  <div className="text-[11px] text-teal-900 font-medium">
                    Shadow OTL Policy: <span className="font-mono">{offerMatrixSummary.shadow}</span> · Expected RAM: <span className="font-mono">{profitObj.netRam}</span>
                  </div>
                  <p className="text-slate-700 leading-snug bg-white border border-teal-100 rounded-lg p-2.5">
                    <strong className="text-slate-900">Recommended Playbook: </strong>
                    {offerMatrixSummary.playbook}
                  </p>
                </div>
              </div>
            </div>

            {/* Table 1: Profitability-Based Segmentation */}
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  A. Profitability-Based Customer Segmentation (Unit Economics → Offer Budget &amp; Line Policy)
                </h3>
                <span className="text-xs font-medium text-teal-900">
                  Drives Offer Value Caps, Retention Budgets &amp; Shadow Line Eligibility
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Profitability Segment</th>
                      <th className="py-2.5 px-3.5">Behavioral &amp; Balance Signal</th>
                      <th className="py-2.5 px-3.5">Net Annual RAM</th>
                      <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Offer Value Budget</th>
                      <th className="py-2.5 px-3.5">Variant Tier, Line &amp; Retention Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {PROFITABILITY_SEGMENTS.map((row) => (
                      <tr key={row.id} className="hover:bg-teal-50/35">
                        <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">{row.segment}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-[200px]">{row.signal}</td>
                        <td className="py-2.5 px-3.5 align-top font-mono font-semibold text-teal-900 whitespace-nowrap">{row.netRam}</td>
                        <td className="py-2.5 px-3.5 align-top bg-yellow-50/40 font-semibold text-slate-900 whitespace-nowrap">{row.offerBudget}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-xs">{row.variantAndAction}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Spend Profile-Based Segmentation */}
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  B. Spend Profile-Based Customer Segmentation (Category Affinity → Card Variants &amp; Offer Design)
                </h3>
                <span className="text-xs font-medium text-yellow-950">
                  Matches MCC Mix &amp; Ticket Size to the Highest-Converting Card Variant
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Spend Profile Segment</th>
                      <th className="py-2.5 px-3.5">Dominant MCC &amp; Ticket Mix</th>
                      <th className="py-2.5 px-3.5">Primary Issuer Revenue Driver</th>
                      <th className="py-2.5 px-3.5 bg-teal-50/70 text-teal-950">Best-Fit Card Variant</th>
                      <th className="py-2.5 px-3.5">Targeted Offer Value Design</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {SPEND_PROFILE_SEGMENTS.map((row) => (
                      <tr key={row.id} className="hover:bg-teal-50/35">
                        <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[185px]">{row.profile}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-[200px]">{row.mccMix}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-[200px]">{row.revenueEngine}</td>
                        <td className="py-2.5 px-3.5 align-top bg-teal-50/40 font-semibold text-teal-900 max-w-[185px]">{row.cardVariant}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-xs">{row.offerDesign}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
