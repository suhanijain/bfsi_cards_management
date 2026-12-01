import React, { useState } from 'react';
import { Coffee, Laptop } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';

type ScenarioMode = 'coffee' | 'laptop';

interface PaymentImpactRow {
  id: string;
  tag: string;
  highlight?: boolean;
  customer: {
    netCost: string;
    floatAndLiquidity: string;
    protectionAndScore: string;
  };
  issuer: {
    grossRevenue: string;
    contraAndRisk: string;
    netPnlImpact: string;
  };
}

const COFFEE_SCENES: ComicScene[] = [
  {
    id: 'cnp',
    label: '1. Card-Not-Present ($5)',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'It’s only a $5 morning latte on my coffee app—why does paying by Card-Not-Present (CNP) matter to me or my bank?',
      },
      {
        speaker: 'Sam',
        role: 'Coffee Shop Owner',
        side: 'right',
        line: 'You receive one-tap convenience, roughly $0.10 in rewards, and full dispute protection. For the issuing bank, however, $0.11 in interchange barely covers fixed network switches, rewards, and card-not-present fraud—the strategic value is locking in a daily payment habit.',
      },
    ],
    takeaway: 'Low-ticket CNP earns thin unit margin for issuers, but locks in 25+ monthly habits.',
  },
  {
    id: 'cash',
    label: '2. Cash ($5)',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'If I pay with a $5 bill instead, does every party benefit?',
      },
      {
        speaker: 'Sam',
        role: 'Coffee Shop Owner',
        side: 'right',
        line: 'I avoid card processing fees at the register, but you forfeit rewards, handle physical change, and your issuing bank loses both transaction revenue and behavioral spend visibility.',
      },
    ],
    takeaway: 'Cash gives merchants 0% MDR, but leaves customers unrewarded and issuers invisible.',
  },
  {
    id: 'upi',
    label: '3. UPI QR ($5)',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'What changes when I scan an instant UPI QR code directly from my bank account?',
      },
      {
        speaker: 'Sam',
        role: 'Coffee Shop Owner',
        side: 'right',
        line: 'It settles instantly with zero merchant MDR on small-ticket purchases, though your checking balance is debited immediately. Unless a credit card is linked to UPI, issuers earn zero fee and zero float.',
      },
    ],
    takeaway: 'UPI wins speed on small tickets; issuers use Credit-on-UPI to recapture daily micro-spends.',
  },
];

const COFFEE_ROWS: PaymentImpactRow[] = [
  {
    id: 'Card-Not-Present (CNP App / Tap)',
    tag: 'Recurring Low-Ticket ($5)',
    highlight: true,
    customer: {
      netCost: '$4.90 net (+$0.10 / 2% back)',
      floatAndLiquidity: 'Up to 50-day grace; checking intact',
      protectionAndScore: 'Zero-liability shield + active habit score',
    },
    issuer: {
      grossRevenue: '+$0.11 interchange (~2.1%), $0 NII',
      contraAndRisk: '-$0.07 rewards · -$0.03 fixed switch · -$0.02 CNP fraud',
      netPnlImpact: '~$0.00 to +$0.01 (Top-of-Wallet habit anchor)',
    },
  },
  {
    id: 'Cash',
    tag: 'Physical Currency ($5)',
    customer: {
      netCost: '$5.00 ($0 rewards)',
      floatAndLiquidity: 'Paid upfront; physical change friction',
      protectionAndScore: 'Lost cash unrecoverable · $0 FICO data',
    },
    issuer: {
      grossRevenue: '$0 interchange · $0 interest',
      contraAndRisk: '$0 rewards · $0 fraud (ATM ops cost only)',
      netPnlImpact: '$0.00 (Complete spend leakage)',
    },
  },
  {
    id: 'UPI (Account-to-Account QR)',
    tag: 'Instant Bank Rail ($5)',
    customer: {
      netCost: '$5.00 (occasional merchant promo)',
      floatAndLiquidity: 'Instant checking debit · $0 float',
      protectionAndScore: '2FA auth; harder dispute · $0 FICO',
    },
    issuer: {
      grossRevenue: '$0 MDR on small P2M bank UPI',
      contraAndRisk: 'Low fraud, high switch volume ops cost',
      netPnlImpact: '$0.00 card P&L (Needs Credit-on-UPI)',
    },
  },
];

const LAPTOP_SCENES: ComicScene[] = [
  {
    id: 'card_vs_cash',
    label: '1. Credit Card (Full vs Revolved)',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'This $1,200 laptop is a big one-time buy. Should I put it on my credit card, debit card, or cash?',
      },
      {
        speaker: 'Vikram',
        role: 'Electronics Store Owner',
        side: 'right',
        line: 'If you pay in full, a credit card returns $24 in rewards, 50-day float, and warranty protection while earning the bank ~$5 net interchange. Carry that balance 12 months at 22% APR and the borrower pays $148 interest while the bank nets ~$82.',
      },
    ],
    takeaway: 'Transactors earn thin net interchange (~0.4%); Revolvers drive ~7% net NII spread.',
  },
  {
    id: 'loan_bnpl',
    label: '2. Loan vs BNPL',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'What if I split the $1,200 using Pay-in-4 BNPL or a 12-month POS loan instead?',
      },
      {
        speaker: 'Vikram',
        role: 'Electronics Store Owner',
        side: 'right',
        line: 'A POS loan locks a fixed ~13% APR EMI ($86 interest to the bank), whereas 0% BNPL shifts the cost to the merchant—we pay a 4.5% ($54) merchant subsidy so the shopper pays $0 interest when paying on time.',
      },
    ],
    takeaway: 'Loans monetize borrower APR; 0% BNPL monetizes high merchant MDR (~4%–6%).',
  },
  {
    id: 'debit_cash',
    label: '3. Debit Card vs Cash',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Customer',
        side: 'left',
        line: 'And if I use Debit or Cash to avoid any debt altogether?',
      },
      {
        speaker: 'Vikram',
        role: 'Electronics Store Owner',
        side: 'right',
        line: 'Great debt discipline, but $1,200 leaves your bank immediately with no purchase shield—and the bank only makes pennies on regulated debit interchange and $0 on cash.',
      },
    ],
    takeaway: 'Debit & Cash keep you debt-free, but forfeit float, purchase protection, and issuer NII.',
  },
];

const LAPTOP_ROWS: PaymentImpactRow[] = [
  {
    id: 'Credit Card (Paid in Full)',
    tag: 'Transactor ($1,200)',
    highlight: true,
    customer: {
      netCost: '$1,176 net ($24 cashback)',
      floatAndLiquidity: '~50-day free grace period',
      protectionAndScore: 'Dispute + extended warranty · +FICO',
    },
    issuer: {
      grossRevenue: '+$25.20 interchange (2.1%) · $0 NII',
      contraAndRisk: '-$16.80 rewards · -$2.40 COF · -$1.20 fraud',
      netPnlImpact: '+$4.80 net fee profit (~0.4% RoA)',
    },
  },
  {
    id: 'Credit Card (Revolved 12m)',
    tag: 'Revolver @ 22% APR',
    highlight: true,
    customer: {
      netCost: '$1,348 total (+$148 interest)',
      floatAndLiquidity: 'Flexible minimum payment',
      protectionAndScore: 'Full dispute shield · High util hurts score',
    },
    issuer: {
      grossRevenue: '+$25.20 interchange + $148.00 interest',
      contraAndRisk: '-$16.80 rewards · -$36.00 COF · -$38.40 NCO',
      netPnlImpact: '+$82.00 pre-tax profit (High NCO beta)',
    },
  },
  {
    id: 'Personal / POS Loan (12m)',
    tag: 'Fixed EMI @ 13% APR',
    customer: {
      netCost: '$1,286 total (+$86 fixed interest)',
      floatAndLiquidity: 'Fixed monthly EMI; no grace float',
      protectionAndScore: 'No purchase shield · Builds installment mix',
    },
    issuer: {
      grossRevenue: '$0 interchange · +$86.00 interest',
      contraAndRisk: '-$32.00 COF · -$18.00 loss · -$14.00 CAC',
      netPnlImpact: '+$22.00 net profit (~1.8% fixed RoA)',
    },
  },
  {
    id: 'BNPL (Pay-in-4)',
    tag: '0% Split (Merchant Subsidized)',
    customer: {
      netCost: '$1,200 ($0 APR on time; $7–$15 late)',
      floatAndLiquidity: '4 biweekly splits (25% due upfront)',
      protectionAndScore: 'Weak return disputes · Minimal FICO gain',
    },
    issuer: {
      grossRevenue: '+$54.00 Merchant MDR (4.5%) + late fees',
      contraAndRisk: '-$7.00 short COF · -$18.00 first-pay default',
      netPnlImpact: '+$29.00 net (Reliant on merchant MDR)',
    },
  },
  {
    id: 'Debit Card',
    tag: 'Checking Account Link',
    customer: {
      netCost: '$1,200 ($0–$6 rewards)',
      floatAndLiquidity: 'Immediate checking cash outflow',
      protectionAndScore: 'Cash frozen during disputes · $0 FICO',
    },
    issuer: {
      grossRevenue: '+$0.25–$3.00 regulated interchange · $0 NII',
      contraAndRisk: '-$0.15 network/ops · Zero credit loss',
      netPnlImpact: '+$0.10–$2.50 net (Deposit retention play)',
    },
  },
  {
    id: 'Cash',
    tag: 'Upfront Physical Currency',
    customer: {
      netCost: '$1,200 ($0 rewards)',
      floatAndLiquidity: 'Immediate cash drain; zero buffer',
      protectionAndScore: 'Zero theft/return shield · Credit invisible',
    },
    issuer: {
      grossRevenue: '$0 interchange · $0 interest · $0 fees',
      contraAndRisk: '$0 rewards · $0 credit loss',
      netPnlImpact: '$0.00 P&L impact (Zero touchpoint)',
    },
  },
];

const ComparisonTable: React.FC<{ title: string; subtitle: string; rows: PaymentImpactRow[] }> = ({
  title,
  subtitle,
  rows,
}) => (
  <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
    <div className="px-4 py-3 border-b border-cyan-200 bg-cyan-50/70 flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-display text-sm font-bold text-slate-900">{title}</h3>
      <span className="text-xs font-medium text-teal-900">{subtitle}</span>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-cyan-200 bg-cyan-50/40 text-[11px] font-semibold text-slate-700">
            <th className="py-2.5 px-3.5">Payment Option</th>
            <th className="py-2.5 px-3.5 text-yellow-950 bg-yellow-100/70">Customer: Cost &amp; Float</th>
            <th className="py-2.5 px-3.5 text-yellow-950 bg-yellow-100/70">Customer: Shield &amp; Score</th>
            <th className="py-2.5 px-3.5 text-teal-950 bg-teal-50/70">Issuer: Revenue vs. Cost/Risk</th>
            <th className="py-2.5 px-3.5 text-emerald-950 bg-emerald-50/60">Issuer Net P&amp;L</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cyan-100">
          {rows.map((r) => (
            <tr
              key={r.id}
              className={r.highlight ? 'bg-teal-50/45 hover:bg-teal-50/70' : 'hover:bg-cyan-50/35'}
            >
              <td className="py-2.5 px-3.5 align-top">
                <div className="font-display font-bold text-slate-900">{r.id}</div>
                <div className="font-mono text-[10px] text-slate-500 mt-0.5">{r.tag}</div>
              </td>
              <td className="py-2.5 px-3.5 align-top">
                <div className="font-semibold text-slate-900 tabular-nums">{r.customer.netCost}</div>
                <div className="text-slate-600 mt-0.5">{r.customer.floatAndLiquidity}</div>
              </td>
              <td className="py-2.5 px-3.5 align-top text-slate-700">
                {r.customer.protectionAndScore}
              </td>
              <td className="py-2.5 px-3.5 align-top">
                <div className="font-semibold text-slate-900 tabular-nums">{r.issuer.grossRevenue}</div>
                <div className="text-slate-600 mt-0.5">{r.issuer.contraAndRisk}</div>
              </td>
              <td className="py-2.5 px-3.5 align-top font-semibold text-teal-900 tabular-nums">
                {r.issuer.netPnlImpact}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const WhyCreditCardsSection: React.FC = () => {
  const [mode, setMode] = useState<ScenarioMode>('coffee');

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 1.1 · Real-World Checkout Economics → Customer Utility &amp; Issuer P&amp;L
        </span>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Why Credit Cards? Everyday Coffee vs. High-Ticket Laptop
        </h1>
      </div>

      {/* Scenario Tabs Placed Directly Above the Scenario Illustration + Table */}
      <div className="bg-white border border-cyan-200 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <span className="text-xs font-semibold text-teal-900 px-2">
          Select Checkout Scenario (Switches Illustration &amp; Comparison Table Below):
        </span>
        <div className="inline-flex flex-wrap gap-1 p-1 bg-cyan-50/80 rounded-xl border border-cyan-200 shrink-0">
          <button
            type="button"
            onClick={() => setMode('coffee')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              mode === 'coffee' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>1. Coffee ($5 Recurring)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('laptop')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              mode === 'laptop' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>2. Laptop ($1,200 One-Time)</span>
          </button>
        </div>
      </div>

      {/* SCENARIO 1: COFFEE ($5 Recurring Low Ticket) */}
      {mode === 'coffee' && (
        <div className="space-y-4">
          <ComicDialoguePanel
            image="/src/assets/images/comic_coffee_shop_1795933031389.jpg"
            imageAlt="Coffee shop owner Sam in vest and tie talking with customer Maya in business blazer about CNP, Cash, and UPI"
            title="FAQ: Everyday Low-Ticket Spend ($5 Coffee — CNP vs. Cash vs. UPI)"
            scenes={COFFEE_SCENES}
          />

          <ComparisonTable
            title="Tabular Comparison ($5 Everyday Coffee): Customer Impact vs. Issuer P&L"
            subtitle="Card-Not-Present (CNP) · Cash · UPI"
            rows={COFFEE_ROWS}
          />
        </div>
      )}

      {/* SCENARIO 2: LAPTOP ($1,200 One-Time High Expense) */}
      {mode === 'laptop' && (
        <div className="space-y-4">
          <ComicDialoguePanel
            image="/src/assets/images/comic_laptop_store_1795933032287.jpg"
            imageAlt="Electronics store owner Vikram in suit blazer explaining laptop financing options to Maya in business attire"
            title="FAQ: High-Ticket Purchase ($1,200 Laptop — Card vs. Loan vs. BNPL)"
            scenes={LAPTOP_SCENES}
          />

          <ComparisonTable
            title="Tabular Comparison ($1,200 One-Time Laptop): Customer Outcome vs. Issuer P&L"
            subtitle="Credit Card (Full & Revolved) · Personal Loan · BNPL · Debit · Cash"
            rows={LAPTOP_ROWS}
          />
        </div>
      )}
    </section>
  );
};
