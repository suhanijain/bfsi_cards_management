import React, { useState } from 'react';
import { ShieldAlert, Sliders, ArrowRight } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import type { DsTab } from './DataScienceLabSection';

export interface CreditPolicyRiskProps {
  onOpenDataScience?: (tab: DsTab) => void;
  onOpenWorkbench?: (labId: string) => void;
}

const RISK_POLICY_SCENES: ComicScene[] = [
  {
    id: 'faq-cutoff',
    label: '1. Why Cut-Offs Vary by Decision',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Credit Analyst',
        side: 'left',
        line: 'Do banks use the exact same credit score cut-off for new card approvals, credit line increases, and loan-on-card cross-sells?',
      },
      {
        speaker: 'Rohan',
        role: 'Chief Credit Officer',
        side: 'right',
        line: 'Never. New underwriting guards against acquisition fraud and first-payment default, Portfolio CLI checks behavioral payment ratios plus CCF drawdown risk, and Upsell or Loan-on-Card checks post-EMI debt burden (FOIR) across existing tenure.',
      },
    ],
    takeaway: 'Every lifecycle gate pairs Credit Policy guardrails with stage-specific risk cut-offs.',
  },
  {
    id: 'faq-loss',
    label: '2. PD × LGD × EAD Architecture',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Credit Analyst',
        side: 'left',
        line: 'How do Bureau scores, Portfolio Behavioral models, and Loss Assessment (PD/LGD) connect inside Risk Management?',
      },
      {
        speaker: 'Rohan',
        role: 'Chief Credit Officer',
        side: 'right',
        line: 'Bureau scores anchor Day-1 underwriting, Portfolio behavioral models refresh risk monthly to catch hidden distress early, and PD × LGD × EAD translates those cut-offs into exact expected loss reserves.',
      },
    ],
    takeaway: 'Credit Policy filters eligibility; Risk Models rank PD/LGD; Cut-offs enforce Risk-Adjusted Margin > 0.',
  },
  {
    id: 'faq-shadow',
    label: '3. Line & Shadow Limit',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Credit Analyst',
        side: 'left',
        line: 'If a strong cardholder needs to swipe 25% above their credit limit for a hospital bill or international flight, why not just print a huge limit on Day 1?',
      },
      {
        speaker: 'Rohan',
        role: 'Chief Credit Officer',
        side: 'right',
        line: 'Printing oversized limits ties up Basel RWA and IFRS 9 undrawn CCF reserves every idle month. Instead, we pair a calibrated Printed Line with an internal Shadow Limit (+10% to +35%) so trustworthy cardholders clear temporary Over-the-Line spikes seamlessly.',
      },
    ],
    takeaway: 'Shadow Lines absorb legitimate over-the-line spikes without inflating idle undrawn CCF capital.',
  },
  {
    id: 'faq-safetynet',
    label: '4. Policy Safety Nets',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Credit Analyst',
        side: 'left',
        line: 'If an applicant passes our statistical PD scorecard with a 640 PDO score, can they still be declined or capped?',
      },
      {
        speaker: 'Rohan',
        role: 'Chief Credit Officer',
        side: 'right',
        line: 'Yes—every model sits inside deterministic Credit Policy safety nets. A 640 PDO score is still declined if DTI exceeds 50%, external bureau score is below floor, acquisition fraud score exceeds 750, or live Open-to-Buy (OTB) headroom is exhausted.',
      },
    ],
    takeaway: 'Hard policy gates (DTI, Bureau Floor, Fraud Cut-Off, and OTB) catch tail risks that statistical scores miss.',
  },
];

const POLICY_MATRIX = [
  {
    stage: 'Underwriting (New Originations)',
    creditPolicy: 'Age 21–68 yrs (75 wealth/FD), KYC/PAN/SSN match, serviceable geo/PIN grid (excl. sanctions & high-fraud clusters), min income & tenure, max DTI/FOIR <= 50%, <= 4 inquiries/6m, 0 active 60+ DPD.',
    riskModels: 'Dual Bureau (FICO / CIBIL) + Open Banking Cash-Flow Scorecard + Synthetic ID / Acquisition Fraud Filter.',
    cutoffCriteria: 'Approve if 12m PD <= 6.0% (Super-Prime <= 1.8% high line; Near-Prime 4%–6% starter line) and all age/location/DTI/fraud gates clear; Decline if RAM < 0.',
    lossAssessment: 'Expected Loss = 12m PD × Workout LGD (~74%) × (Expected Util + CCF × Undrawn Line); first-year CECL reserve front-loaded at booking.',
  },
  {
    stage: 'Portfolio Management (CLI / CLD)',
    creditPolicy: 'Minimum 6–9 months on book for CLI; age/residency validity check; automatic CLD or spend-freeze triggers on >= 2 cycles DPD, sanctions hit, or bureau drop >= 60 pts.',
    riskModels: 'Monthly Behavioral Score (B-Score), CreditVision 24m Excess Payment Trend, Shadow Limit Optimizer & Stress CCF model.',
    cutoffCriteria: 'CLI Eligible: B-Score >= 720, 0 DPD last 12m, Pay-to-Bill >= 45%, marginal NII lift > 2.2x marginal CCF-weighted ECL cost.',
    lossAssessment: 'Tracks Stage 1 -> Stage 2 SICR migration cliff where Lifetime PD (3x–4x 12m PD) and drawdown CCF determine incremental reserve hit.',
  },
  {
    stage: 'Upsell & Cross-Sell (Loans on Card / EMI)',
    creditPolicy: 'Serviceable active cardholder, age <= 68 at loan maturity, whitelist excludes recent 30+ DPD or over-limit accounts; caps aggregate installment EMI <= 55% verified income.',
    riskModels: 'Cross-Sell Response Propensity × Incremental Default Hazard × Cannibalization Score (avoiding cheap EMI replacing full-APR revolve).',
    cutoffCriteria: 'Pre-Approve SmartEMI / Loan-on-Card if tenure >= 9m, B-Score >= 700, 12m PD <= 3.5%, and fixed APR >= COF + EL + 4.5% hurdle.',
    lossAssessment: 'Amortizing closed-end structure lowers LGD (~64%–68%) and eliminates undrawn CCF escalation vs. open-end revolving lines.',
  },
];

const HOLISTIC_POLICY_PILLARS = [
  {
    pillar: '1. Age & Legal Capacity',
    rule: 'Primary: 21–68 yrs (salaried) · 23–70 yrs (self-employed) · 18+ add-on · up to 75 yrs secured FD / private wealth.',
    rationale: 'Ensures legal contract enforceability and keeps revolving/EMI tenure aligned with active earning horizon or pension/collateral coverage.',
  },
  {
    pillar: '2. Location & Geo-Serviceability',
    rule: 'Positive PIN/ZIP grid (KYC & collections reachability); hard block on OFAC/FATF/RBI sanctioned jurisdictions & high-fraud micro-clusters.',
    rationale: 'Prevents synthetic bust-out rings in unverified zones, honors state/country rate caps & data localization, and preserves physical recovery economics.',
  },
  {
    pillar: '3. Income, Employment & DTI / FOIR',
    rule: 'Verified income floor by tier; >= 6m job tenure (2 yr ITR self-employed); total post-line EMI obligations (DTI / FOIR) <= 45%–50%.',
    rationale: 'Guards against debt-stacking where bureau history looks clean today but residual cash flow cannot absorb new minimum payments.',
  },
  {
    pillar: '4. Bureau Floor & Credit Velocity',
    rule: 'FICO >= 660 / CIBIL >= 700 (or AA / FD lane for thin-file); <= 4 hard inquiries in 6m; zero active 60+ DPD, write-off, or internal negative list.',
    rationale: 'Eliminates acute credit distress, multi-lender loan-app velocity binges, and repeat internal defaulters regardless of ML score smoothing.',
  },
  {
    pillar: '5. KYC, AML & Acquisition Fraud Cut-Off',
    rule: 'e-KYC / Video-KYC PAN-SSN match, PEP/sanctions screening, device/emulator telemetry, and Acq. Fraud Score < 750 + 90-day cooling-off.',
    rationale: 'Stops first-party bust-outs, deepfake/synthetic identities, and compromised devices that often mimic prime bureau profiles.',
  },
  {
    pillar: '6. Exposure Caps & Live Open-to-Buy (OTB)',
    rule: 'Aggregate bank unsecured cap <= 4.5x net monthly income; restricted MCC blocks (unlicensed crypto/gambling); Printed + Shadow - Bal >= Txn.',
    rationale: 'Caps tail EAD loss concentration, enforces network/regulatory MCC bans, and prevents Day-1 concurrent line stacking.',
  },
];

const RISK_MODEL_SUITE = [
  {
    family: 'Bureau Acquisition Models',
    cadence: 'At Application (<800ms)',
    inputs: 'FICO / CIBIL score, tradeline depth, 6m hard inquiries, utilization across peer cards, Experian Boost utility cashflow.',
    output: 'Approval Cut-Off, Initial Line Matrix, Risk-Based APR Tier, Reg B / Fair Lending Reason Codes.',
  },
  {
    family: 'Portfolio Behavioral Models',
    cadence: 'Monthly Refresh + Event Triggers',
    inputs: 'Internal on-us PAY_0..PAY_6, payment-to-bill ratio, utilization velocity, merchant mix shift (cash advance / gaming), CreditVision triggers.',
    output: 'CLI/CLD Actions, Stage 1→2 SICR Flags, Retention Save Tiers, Pre-Delinquency Soft Nudges.',
  },
  {
    family: 'Loss Assessment (PD / LGD / EAD)',
    cadence: 'Quarterly IFRS 9 / CECL & CCAR Stress',
    inputs: 'Macro unemployment, Fed/RBI policy rate, cohort vintage curves, workout recovery schedules (1–24m post charge-off).',
    output: '12m & Lifetime PD, Discounted Workout LGD (~70%–82%), Empirical Undrawn CCF, Capital Risk-Weights.',
  },
];

const MODEL_POLICY_SAFETY_NETS = [
  {
    model: '1. Acquisition Underwriting (WoE LogReg / PyTorch PD)',
    scoreCutoff: 'PDO Score >= 586 (12m PD <= 6.0%)',
    hardKnockouts: 'Age 21–68 yrs; Serviceable Geo/PIN (no OFAC/high-fraud clusters); DTI <= 50%; Bureau Floor (FICO >= 660 / CIBIL >= 700); <= 4 inquiries/6m; 0 active 60+ DPD.',
    fraudAndOtb: 'Acquisition Fraud / Synthetic ID cut-off >= 750 & 90d duplicate-app cooling-off block high-score outliers automatically.',
  },
  {
    model: '2. Initial Line & Shadow OTL (LineAndShadowNet)',
    scoreCutoff: 'Printed Line 1.0x–4.5x Income · Shadow +10% to +35%',
    hardKnockouts: 'Unsecured exposure cap across all bank tradelines; external bureau utilization > 75% forces Shadow OTL = 0%.',
    fraudAndOtb: 'Live Open-to-Buy (OTB) reservation check prevents Day-1 line stacking across concurrent card applications.',
  },
  {
    model: '3. Real-Time Fraud & Auth (Autoencoder + MLP + GraphSAGE)',
    scoreCutoff: 'Fraud Score < 650 Approve · 650–849 Step-Up · >= 850 Decline',
    hardKnockouts: 'Restricted MCC blocks (unlicensed gaming/crypto quasi-cash), impossible geo-velocity (>800 km/h), SCA / 3DS regulatory mandates.',
    fraudAndOtb: 'Mandatory Open-to-Buy (OTB) gate: Printed + Eligible Shadow - Current Bal - Pending Holds >= Txn Amt before authorization.',
  },
  {
    model: '4. Portfolio Behavior, CLI & CLD (B-Score + CreditVision)',
    scoreCutoff: 'CLI B-Score >= 720 · Freeze/CLD Watch < 580',
    hardKnockouts: 'Minimum 6–9m seasoning, 0 DPD in prior 12m, Pay-to-Bill >= 45%, and off-us bureau score drop >= 60 pts triggers immediate CLD.',
    fraudAndOtb: 'Verifies positive OTB headroom & stable utilization before releasing proactive CLI; clamps OTL if off-us delinquency appears.',
  },
  {
    model: '5. Collections Cure, Recovery & Debt Sale (Survival + Uplift)',
    scoreCutoff: 'Auto-Cure P >= 65% (Digital Only) · Debt Sale Bid > Internal PV',
    hardKnockouts: 'FDCPA 7-in-7 & RBI 8am–7pm contact caps; immediate freeze for active bankruptcy, documented hardship, or deceased flags.',
    fraudAndOtb: 'Excludes accounts with open Fraud Claims, Visa CE 3.0 disputes, or Ombudsman escalations from forward-flow portfolio sale.',
  },
  {
    model: '6. Dispute & Representment (RepresentmentWinNet + PDO)',
    scoreCutoff: 'PDO Win >= 610 (Win Prob >= 58%) · Net EV > $12 / ₹300',
    hardKnockouts: 'Strict Visa CE 3.0 compliance (>= 2 undisputed settled txns >= 120d on matching Device/IP); Reg E/Z statutory response SLAs.',
    fraudAndOtb: 'Serial friendly-fraud velocity cap removes provisional credit privileges and flags account for OTB tightening.',
  },
  {
    model: '7. Open Banking & Credit-on-UPI (OpenBankNet + PDO)',
    scoreCutoff: 'Cash-Flow PDO >= 600 (12m PD <= 5.0%)',
    hardKnockouts: '>= 3m continuous payroll inflows; EOM liquidity buffer >= 1.2x EMI; hard decline on >= 2 NSF/ECS bounces in prior 6m.',
    fraudAndOtb: 'NPCI Credit-on-UPI daily ticket/velocity caps and strict small-ticket OTB isolation from core unsecured card line.',
  },
];

const INITIAL_LINE_MATRIX = [
  {
    tier: 'Super-Prime (12m PD <= 1.8%)',
    multiplier: '3.2x – 4.5x Net Monthly Income · FOIR <= 45%',
    typicalLine: '₹3.5L – ₹12.0L ($12k – $35k)',
    ccfImpact: 'Expected Util 18% · Empirical CCF ~68% on undrawn',
    guardrail: 'Anchor to peer-highest bureau tradeline to win top-of-wallet primacy without excess idle RWA.',
  },
  {
    tier: 'Prime (12m PD 1.8% – 3.8%)',
    multiplier: '2.2x – 3.0x Net Monthly Income · FOIR <= 50%',
    typicalLine: '₹1.5L – ₹3.5L ($5k – $12k)',
    ccfImpact: 'Expected Util 34% · Empirical CCF ~56% on undrawn',
    guardrail: 'Moderate Day-1 line; unlock 6-month automated CLI graduation after clean Pay-to-Bill >= 45%.',
  },
  {
    tier: 'Near-Prime (12m PD 3.8% – 6.0%)',
    multiplier: '1.0x – 1.8x Net Monthly Income · Hard FOIR <= 45%',
    typicalLine: '₹45K – ₹1.4L ($1.5k – $4.5k)',
    ccfImpact: 'Expected Util 58% · High drawdown CCF (~48%) in stress',
    guardrail: 'Low-and-grow starter cap; avoids severe Day-1 EAD cliff while testing first-6-cycle payment behavior.',
  },
  {
    tier: 'Thin-File / Secured (FD-Backed)',
    multiplier: '80% – 90% of Pledged Fixed Deposit / Cash Collateral',
    typicalLine: '₹25K – ₹1.0L ($500 – $2.5k)',
    ccfImpact: 'Collateralized LGD (~10%–18%) offsets thin bureau history',
    guardrail: 'Zero unsecured exposure; graduate to unsecured Prime line after 12 months of zero-DPD history.',
  },
];

const SHADOW_LINE_POLICY = [
  {
    cohort: 'Affluent Full-Pay Transactor (B-Score >= 750 · Pay/Bill >= 95%)',
    buffer: '+25% to +35% Shadow Buffer',
    authRule: 'Silent real-time ISO 8583 approval for flights, hospital, luxury, or tax spikes above Printed Limit.',
    settlement: 'SMS / app alert: clear excess OTL portion before statement due date (zero OTL penalty on first occurrence).',
    capitalImpact: 'Bank-revocable shadow headroom minimizes Day-1 Basel RWA & Stage 1 undrawn CCF reserve drag.',
  },
  {
    cohort: 'Disciplined Active Cardholder (B-Score 700–749 · Pay/Bill >= 40%)',
    buffer: '+10% to +15% Shadow Buffer',
    authRule: 'Approve OTL up to +15% on verified domestic/medical MCCs; trigger 3DS / biometric step-up above +15%.',
    settlement: 'Offer instant 3/6m SmartEMI conversion on excess spike; promote to permanent CLI after 2 clean cycles.',
    capitalImpact: 'Contains EAD expansion via MCC gating while avoiding embarrassing checkout declines for loyal users.',
  },
  {
    cohort: 'High-Util Revolver (Util 65%–85% · Pay/Bill < 25%)',
    buffer: '0% Shadow Buffer (Hard Cap at Printed Line)',
    authRule: 'Hard decline at 100% Printed Limit (+2% restaurant tip tolerance only); block quasi-cash & wallet top-ups.',
    settlement: 'In-app prompt for instant UPI/ACH mid-cycle payment to immediately free available limit.',
    capitalImpact: 'Stops distress line-stuffing ahead of Stage 2 SICR migration where Lifetime PD multiplies reserves.',
  },
  {
    cohort: 'Stressed / Delinquency Watch (Any 30+ DPD · Bureau Drop >= 60 pts)',
    buffer: 'Negative Buffer (CLD / Clamp to 105% of Balance)',
    authRule: 'Disable OTL completely; trigger automated Credit Line Decrease (CLD) and cash-advance freeze.',
    settlement: 'Route account to proactive Cure SMS or SmartEMI restructuring before 60-DPD roll.',
    capitalImpact: 'Cuts undrawn CCF exposure immediately, lowering IFRS 9 Stage 2/3 expected credit loss.',
  },
];

export const CreditPolicyRiskSection: React.FC<CreditPolicyRiskProps> = ({
  onOpenDataScience,
  onOpenWorkbench,
}) => {
  const [subTab, setSubTab] = useState<'cutoffs' | 'models' | 'loss' | 'lines'>('cutoffs');
  const [pdCutoff, setPdCutoff] = useState<number>(6.0);
  const [macroLgd, setMacroLgd] = useState<number>(74);
  const [cliScoreMin, setCliScoreMin] = useState<number>(710);
  const [dtiCapPct, setDtiCapPct] = useState<number>(50);
  const [bureauFloor, setBureauFloor] = useState<number>(680);
  const [fraudCutoff, setFraudCutoff] = useState<number>(750);
  const [otbReservePct, setOtbReservePct] = useState<number>(10);
  const [minAgePolicy, setMinAgePolicy] = useState<number>(21);
  const [maxAgePolicy, setMaxAgePolicy] = useState<number>(68);
  const [geoStrictMode, setGeoStrictMode] = useState<boolean>(true);

  // Interactive Line & Shadow Limit Simulator state
  const [monthlyIncInr, setMonthlyIncInr] = useState<number>(140000);
  const [bScore, setBScore] = useState<number>(760);
  const [payToBillPct, setPayToBillPct] = useState<number>(90);

  const incomeMult =
    bScore >= 770 ? 3.6 : bScore >= 720 ? 2.7 : bScore >= 670 ? 1.7 : 1.0;
  const printedLineInr = Math.min(1200000, Math.max(30000, Math.round((monthlyIncInr * incomeMult) / 5000) * 5000));
  const shadowEligible = bScore >= 690 && payToBillPct >= 40;
  const shadowBufPct = !shadowEligible
    ? 0
    : Math.min(35, Math.round((8 + ((bScore - 690) / 160) * 20) * (payToBillPct / 100)));
  const otlCeilingInr = Math.round((printedLineInr * (1 + shadowBufPct / 100)) / 1000) * 1000;
  const shadowHeadroomInr = otlCeilingInr - printedLineInr;
  const ccfSavedCapitalInr = Math.round(shadowHeadroomInr * 0.56 * 0.08); // ~56% CCF * 8% RWA/ECL proxy saved vs permanent line

  // Illustrative 10,000-account approval, holistic policy safety-net knockout & CLI swap-set calculation
  const scoreApprovalRate = Math.min(84, Math.max(38, Math.round(42 + pdCutoff * 4.8)));
  const ageKnockoutPct = Math.max(0.5, Math.round(((minAgePolicy - 18) * 0.45 + (75 - maxAgePolicy) * 0.18) * 10) / 10);
  const geoKnockoutPct = geoStrictMode ? 3.4 : 0.8;
  const dtiKnockoutPct = Math.max(2, Math.round((65 - dtiCapPct) * 0.42));
  const bureauKnockoutPct = Math.max(1.5, Math.round((bureauFloor - 620) * 0.08 * 10) / 10);
  const fraudKnockoutPct = Math.max(1.0, Math.round(((900 - fraudCutoff) / 50) * 1.1 * 10) / 10);
  const totalPolicyKnockoutPct = Math.min(42, Math.round((ageKnockoutPct + geoKnockoutPct + dtiKnockoutPct + bureauKnockoutPct + fraudKnockoutPct) * 10) / 10);
  const netApprovalRate = Math.max(18, Math.round((scoreApprovalRate * (1 - totalPolicyKnockoutPct / 100)) * 10) / 10);
  const approvedAccts = Math.round(10000 * (netApprovalRate / 100));

  const safetyNetRiskReduction =
    Math.min(
      0.52,
      (65 - dtiCapPct) * 0.006 +
        (bureauFloor - 620) * 0.0012 +
        (900 - fraudCutoff) * 0.0005 +
        otbReservePct * 0.004 +
        (geoStrictMode ? 0.06 : 0.01) +
        (minAgePolicy >= 21 ? 0.025 : 0.0)
    );
  const avgPortfolioPd = Math.max(1.0, pdCutoff * 0.44 * (1 - safetyNetRiskReduction));
  const expectedLossPct = (avgPortfolioPd / 100) * (macroLgd / 100) * 100;
  const lossSavedBps = Math.round((pdCutoff * 0.44 * (macroLgd / 100) - expectedLossPct) * 100);
  const grossYieldPct = 11.4 + (pdCutoff - 4.0) * 0.42;
  const riskAdjustedMargin = grossYieldPct - expectedLossPct - 3.6 - 2.1;

  const cliEligiblePct = Math.min(58, Math.max(12, Math.round(98 - (cliScoreMin - 650) * 0.65 - otbReservePct * 0.35)));

  return (
    <section className="space-y-4">
      <div className="bg-white border border-teal-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 3.2 · Risk Management Framework · Policy, Cut-Offs &amp; Loss Calibration
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Credit Policy, Risk Models &amp; Stage Cut-Off Criteria
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenDataScience && (
            <button
              type="button"
              onClick={() => onOpenDataScience('underwriting')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 whitespace-nowrap shrink-0"
            >
              <span>Data Science: PD Scorecard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench('underwriting_woe_logreg')}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-yellow-200 hover:bg-yellow-300 text-yellow-950 border border-yellow-400 whitespace-nowrap shrink-0"
            >
              <span>Run in Python Workbench</span>
            </button>
          )}
        </div>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_bureau_scorecard_1795937023788.jpg"
        imageAlt="Credit officer reviewing bureau scorecards, policy thresholds, and risk cut-offs"
        title="FAQ: Policy Safety Nets, Risk Models & Cut-Off Architecture"
        scenes={RISK_POLICY_SCENES}
      />

      {/* Tabs positioned directly above controlled panel */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-teal-50 rounded-xl border border-teal-200">
          <button
            type="button"
            onClick={() => setSubTab('cutoffs')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'cutoffs' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            1. Policy &amp; Cut-Off Matrix (UW · Portfolio · Upsell)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('models')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'models' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            2. Risk Models &amp; Policy Safety Nets
          </button>
          <button
            type="button"
            onClick={() => setSubTab('loss')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'loss' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            3. Cut-Off &amp; Policy Safety-Net Simulator
          </button>
          <button
            type="button"
            onClick={() => setSubTab('lines')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'lines' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            4. Line &amp; Shadow Line Assignment
          </button>
        </div>

        {subTab === 'cutoffs' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Credit Policy, Cut-Off Hurdles &amp; Loss Assessment Across Decision Gates
              </h2>
              <span className="text-xs font-medium text-teal-900">
                Underwriting · Portfolio CLI/CLD · Upsell / Loan-on-Card
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Decision Gate</th>
                    <th className="py-2.5 px-3.5">Credit Policy Rules</th>
                    <th className="py-2.5 px-3.5">Risk Models Applied</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Cut-Off Criteria</th>
                    <th className="py-2.5 px-3.5">Loss Assessment (PD / LGD / EAD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {POLICY_MATRIX.map((row) => (
                    <tr key={row.stage} className="hover:bg-teal-50/35">
                      <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900 max-w-[165px]">
                        {row.stage}
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-[210px]">
                        {row.creditPolicy}
                      </td>
                      <td className="py-3 px-3.5 align-top text-teal-900 font-medium leading-snug max-w-[210px]">
                        {row.riskModels}
                      </td>
                      <td className="py-3 px-3.5 align-top bg-yellow-50/40 text-slate-900 font-medium leading-snug max-w-[220px]">
                        {row.cutoffCriteria}
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-[210px]">
                        {row.lossAssessment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {subTab === 'models' && (
          <div className="space-y-4">
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-teal-700" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Enterprise Risk Model Inventory: Bureau, Portfolio Behavioral &amp; Loss Calibration
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Model Suite</th>
                      <th className="py-2.5 px-3.5">Scoring Cadence</th>
                      <th className="py-2.5 px-3.5">Core Feature Inputs</th>
                      <th className="py-2.5 px-3.5">Primary Portfolio Decisions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {RISK_MODEL_SUITE.map((m) => (
                      <tr key={m.family} className="hover:bg-teal-50/35">
                        <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900">
                          {m.family}
                        </td>
                        <td className="py-3 px-3.5 align-top font-mono text-[11px] text-teal-800 whitespace-nowrap">
                          {m.cadence}
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-sm">
                          {m.inputs}
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-900 font-medium leading-snug max-w-xs">
                          {m.output}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Holistic 6-Pillar Credit Policy Architecture (Age · Geo · Income · Bureau · KYC/Fraud · OTB)
                </h2>
                <span className="text-xs font-medium text-teal-900">
                  Policy defines who is eligible before and after statistical scoring
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Policy Pillar</th>
                      <th className="py-2.5 px-3.5">Deterministic Eligibility &amp; Restriction Rules</th>
                      <th className="py-2.5 px-3.5">Risk &amp; Regulatory Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {HOLISTIC_POLICY_PILLARS.map((item) => (
                      <tr key={item.pillar} className="hover:bg-teal-50/35">
                        <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">
                          {item.pillar}
                        </td>
                        <td className="py-2.5 px-3.5 align-top font-medium text-teal-950 leading-snug max-w-md">
                          {item.rule}
                        </td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-md">
                          {item.rationale}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Policy Safety Nets Around Every Model (Age · Location · Bureau · Fraud · Open-to-Buy)
                </h2>
                <span className="text-xs font-medium text-yellow-950">
                  Deterministic knockouts prevent high-score outliers from breaching risk appetite
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Decision Model</th>
                      <th className="py-2.5 px-3.5">Proprietary Score Cut-Off</th>
                      <th className="py-2.5 px-3.5">Policy Knockouts (DTI · Bureau · Statutory)</th>
                      <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Fraud Cut-Off &amp; Open-to-Buy (OTB) Gate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {MODEL_POLICY_SAFETY_NETS.map((row) => (
                      <tr key={row.model} className="hover:bg-teal-50/35">
                        <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900 max-w-[195px]">
                          {row.model}
                        </td>
                        <td className="py-3 px-3.5 align-top font-mono text-[11px] font-semibold text-teal-900 max-w-[180px]">
                          {row.scoreCutoff}
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-[260px]">
                          {row.hardKnockouts}
                        </td>
                        <td className="py-3 px-3.5 align-top bg-yellow-50/35 text-slate-900 font-medium leading-snug max-w-[250px]">
                          {row.fraudAndOtb}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {subTab === 'loss' && (
          <div className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start shadow-xs">
            <div className="lg:col-span-6 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 pb-1">
                <Sliders className="w-4 h-4 text-teal-700" />
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Model Cut-Offs &amp; Policy Safety-Net Simulator
                </h3>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700">Proprietary UW 12m PD Cut-Off (PDO Base=600, +40)</span>
                  <span className="font-mono font-bold text-teal-900 tabular-nums">
                    {pdCutoff.toFixed(1)}% PD · Min Score{' '}
                    {Math.round(
                      600 -
                        (40 / Math.LN2) * Math.log(20) +
                        (40 / Math.LN2) * Math.log((100 - pdCutoff) / pdCutoff)
                    )}
                  </span>
                </div>
                <input
                  type="range"
                  min={2.5}
                  max={10.0}
                  step={0.5}
                  value={pdCutoff}
                  onChange={(e) => setPdCutoff(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-teal-100">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Max DTI / FOIR Cap</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">&le; {dtiCapPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={35}
                    max={65}
                    step={5}
                    value={dtiCapPct}
                    onChange={(e) => setDtiCapPct(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">External Bureau Floor</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">&ge; {bureauFloor}</span>
                  </div>
                  <input
                    type="range"
                    min={620}
                    max={760}
                    step={10}
                    value={bureauFloor}
                    onChange={(e) => setBureauFloor(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Acq. Fraud Cut-Off</span>
                    <span className="font-mono font-bold text-rose-700 tabular-nums">&ge; {fraudCutoff}</span>
                  </div>
                  <input
                    type="range"
                    min={650}
                    max={900}
                    step={25}
                    value={fraudCutoff}
                    onChange={(e) => setFraudCutoff(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Min OTB Reserve Buffer</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">{otbReservePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={5}
                    value={otbReservePct}
                    onChange={(e) => setOtbReservePct(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-teal-100">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Age Band (Min / Max Yrs)</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">
                      {minAgePolicy} – {maxAgePolicy} yrs
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="range"
                      min={18}
                      max={25}
                      step={1}
                      value={minAgePolicy}
                      onChange={(e) => setMinAgePolicy(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                    <input
                      type="range"
                      min={60}
                      max={75}
                      step={1}
                      value={maxAgePolicy}
                      onChange={(e) => setMaxAgePolicy(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </div>
                </div>
                <div className="flex flex-col justify-between">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Location / Geo Grid Gate</span>
                    <span className="font-mono font-bold text-teal-900">
                      {geoStrictMode ? 'Serviceable Only' : 'Sanctions Only'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGeoStrictMode(!geoStrictMode)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      geoStrictMode
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-cyan-50 text-teal-900 border-cyan-200'
                    }`}
                  >
                    {geoStrictMode
                      ? 'Active: Block Non-Serviceable + High-Fraud Clusters'
                      : 'Relaxed: Block OFAC Sanctions Only'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-teal-100">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Workout LGD Assumption</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">{macroLgd}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={88}
                    step={1}
                    value={macroLgd}
                    onChange={(e) => setMacroLgd(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">CLI Min B-Score Cut-Off</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">{cliScoreMin}</span>
                  </div>
                  <input
                    type="range"
                    min={660}
                    max={770}
                    step={10}
                    value={cliScoreMin}
                    onChange={(e) => setCliScoreMin(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3 text-xs">
              <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-800">Net Policy-Cleared Approvals</div>
                <div className="font-mono text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
                  {netApprovalRate.toFixed(1)}%
                </div>
                <div className="text-[11px] text-slate-600 tabular-nums">
                  {approvedAccts.toLocaleString()} / 10k (Score-only: {scoreApprovalRate}%)
                </div>
              </div>
              <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-rose-800">Holistic Policy Knockouts</div>
                <div className="font-mono text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
                  -{totalPolicyKnockoutPct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-slate-600 tabular-nums">
                  Age {ageKnockoutPct}% · Geo {geoKnockoutPct}% · DTI {dtiKnockoutPct}% · Bur {bureauKnockoutPct}% · Frd {fraudKnockoutPct}%
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-yellow-900">Net Expected Loss (PD×LGD)</div>
                <div className="font-mono text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
                  {expectedLossPct.toFixed(2)}%
                </div>
                <div className="text-[11px] text-slate-700 tabular-nums">
                  {lossSavedBps > 0 ? `-${lossSavedBps} bps saved by safety nets` : `Avg PD ${avgPortfolioPd.toFixed(1)}%`}
                </div>
              </div>
              <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl p-3">
                <div className="text-[11px] font-semibold text-teal-900">Risk-Adj. Margin / CLI</div>
                <div className={`font-mono text-2xl font-extrabold mt-1 tabular-nums ${riskAdjustedMargin >= 2.5 ? 'text-teal-800' : 'text-rose-700'}`}>
                  {riskAdjustedMargin >= 0 ? '+' : ''}{riskAdjustedMargin.toFixed(2)}%
                </div>
                <div className="text-[11px] text-slate-600 tabular-nums">
                  {cliEligiblePct}% CLI Eligible (OTB-cleared)
                </div>
              </div>
            </div>
          </div>
        )}

        {subTab === 'lines' && (
          <div className="space-y-4">
            {/* Table 1: Initial Line Assignment */}
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Initial Line Assignment Matrix (Originating Risk &amp; Income Capacity)
                </h2>
                <span className="text-xs font-medium text-teal-900">
                  Line = min(Income × Multiplier, Bureau Peer Cap, PD Capital Hurdle)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Risk Tier &amp; 12m PD</th>
                      <th className="py-2.5 px-3.5">Income Multiplier &amp; FOIR</th>
                      <th className="py-2.5 px-3.5">Typical Printed Line</th>
                      <th className="py-2.5 px-3.5">Util &amp; Undrawn CCF Drag</th>
                      <th className="py-2.5 px-3.5">Underwriting Guardrail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {INITIAL_LINE_MATRIX.map((row) => (
                      <tr key={row.tier} className="hover:bg-teal-50/35">
                        <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900">{row.tier}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700">{row.multiplier}</td>
                        <td className="py-2.5 px-3.5 align-top font-mono font-semibold text-teal-900 whitespace-nowrap">{row.typicalLine}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700">{row.ccfImpact}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 max-w-xs">{row.guardrail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Shadow Line Assignment (Over-the-Line Requirements) */}
            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Shadow Line Assignment (Dynamic Over-the-Line / OTL Authorization Policy)
                </h2>
                <span className="text-xs font-medium text-yellow-950">
                  Absorbs Travel, Medical &amp; Tuition Spikes Without Permanent Undrawn CCF Drag
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Behavioral Cohort</th>
                      <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Shadow OTL Buffer</th>
                      <th className="py-2.5 px-3.5">Real-Time Authorization Rule</th>
                      <th className="py-2.5 px-3.5">Settlement &amp; CLI Follow-Through</th>
                      <th className="py-2.5 px-3.5">Basel / IFRS 9 Capital Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {SHADOW_LINE_POLICY.map((row) => (
                      <tr key={row.cohort} className="hover:bg-teal-50/35">
                        <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[200px]">{row.cohort}</td>
                        <td className="py-2.5 px-3.5 align-top bg-yellow-50/40 font-mono font-bold text-teal-900 whitespace-nowrap">{row.buffer}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-[220px]">{row.authRule}</td>
                        <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-[220px]">{row.settlement}</td>
                        <td className="py-2.5 px-3.5 align-top text-teal-900 font-medium leading-snug max-w-[210px]">{row.capitalImpact}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Interactive Printed Line & Shadow OTL Calculator */}
            <div className="bg-white border border-teal-200 rounded-xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center shadow-xs">
              <div className="lg:col-span-6 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-teal-700" />
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Interactive Printed Line &amp; Shadow OTL Simulator
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {onOpenDataScience && (
                      <button
                        type="button"
                        onClick={() => onOpenDataScience('line_segmentation')}
                        className="text-[11px] font-semibold text-teal-800 hover:underline"
                      >
                        PyTorch Line Lab →
                      </button>
                    )}
                    {onOpenWorkbench && (
                      <button
                        type="button"
                        onClick={() => onOpenWorkbench('line_shadow_segmentation')}
                        className="text-[11px] font-semibold text-yellow-900 hover:underline"
                      >
                        Run Lab 10 →
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Verified Monthly Net Income</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">₹{monthlyIncInr.toLocaleString('en-IN')}</span>
                  </div>
                  <input
                    type="range"
                    min={30000}
                    max={400000}
                    step={10000}
                    value={monthlyIncInr}
                    onChange={(e) => setMonthlyIncInr(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">Bureau / Behavioral Score</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">{bScore}</span>
                  </div>
                  <input
                    type="range"
                    min={600}
                    max={850}
                    step={10}
                    value={bScore}
                    onChange={(e) => setBScore(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-700">12-Month Pay-to-Bill Ratio</span>
                    <span className="font-mono font-bold text-teal-900 tabular-nums">{payToBillPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    step={5}
                    value={payToBillPct}
                    onChange={(e) => setPayToBillPct(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-3">
                  <div className="text-[11px] font-semibold text-teal-800">Printed Credit Line</div>
                  <div className="font-mono text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    ₹{(printedLineInr / 100000).toFixed(2)}L
                  </div>
                  <div className="text-[11px] text-slate-600 tabular-nums">
                    {incomeMult.toFixed(1)}x Monthly Income
                  </div>
                </div>
                <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3">
                  <div className="text-[11px] font-semibold text-yellow-900">Shadow OTL Ceiling</div>
                  <div className="font-mono text-xl font-extrabold text-teal-900 mt-1 tabular-nums">
                    {shadowBufPct > 0 ? `+${shadowBufPct}%` : '0% Cap'}
                  </div>
                  <div className="text-[11px] text-slate-700 tabular-nums">
                    Total Auth: ₹{(otlCeilingInr / 100000).toFixed(2)}L
                  </div>
                </div>
                <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl p-3 col-span-2 sm:col-span-1">
                  <div className="text-[11px] font-semibold text-teal-900">CCF Reserve Avoided</div>
                  <div className="font-mono text-xl font-extrabold text-teal-800 mt-1 tabular-nums">
                    ₹{ccfSavedCapitalInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {shadowEligible ? 'Silent OTL Active' : 'Hard Cap / Freeze'}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50/60 border border-yellow-300 rounded-xl px-4 py-3 text-xs text-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong className="text-slate-950">Live Open-to-Buy (OTB) &amp; Shadow Safety Nets:</strong>{' '}
                <span className="font-mono">OTB = Printed Line + Eligible Shadow Buffer &minus; Current Balance &minus; Pending Holds</span>.
                Real-time authorization enforces positive OTB, disables Shadow OTL if external bureau utilization exceeds 75%, and freezes OTL immediately on any 30+ DPD or &ge;60-point bureau drop.
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
