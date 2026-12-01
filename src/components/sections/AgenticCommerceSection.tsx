import React, { useState } from 'react';
import { Bot, ShieldAlert, Compass } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';

type AgenticTab = 'ownership' | 'alibaba_tencent' | 'suggested';

const AGENTIC_SCENES: ComicScene[] = [
  {
    id: 'mandate',
    label: '1. Who Owns Agentic Risk?',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Payments Strategist',
        side: 'left',
        line: 'If an AI shopping assistant mistakenly purchases 50 espresso machines instead of 50 coffee pods on a card, who absorbs the loss—the issuing bank, the merchant, or the AI platform?',
      },
      {
        speaker: 'Elena',
        role: 'AI Risk Architect',
        side: 'right',
        line: 'Issuers and networks separate Verifiable User Intent from AI execution. The issuer validates your signed spend limit and MCC mandate, the AI platform owns prompt-injection and quantity guardrails, and card networks enforce Know-Your-Agent (KYA) cryptographic tokens.',
      },
    ],
    takeaway: 'Agentic commerce splits liability across User Mandate (Issuer), KYA Token (Network), and Guardrails (AI Platform).',
  },
  {
    id: 'asia-reads',
    label: '2. Alibaba & Tencent Reads',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Payments Strategist',
        side: 'left',
        line: 'Which live deployments have already stress-tested autonomous AI agent checkouts at scale, and where did early controls fail?',
      },
      {
        speaker: 'Elena',
        role: 'AI Risk Architect',
        side: 'right',
        line: 'Alibaba (Taobao/1688 with Alipay) and Tencent (WeChat Mini-Program agents with Tenpay). Early open-ended assistants encountered SKU substitution errors, voucher stacking, and friendly-fraud disputes—until credentials were isolated inside payment vaults behind deterministic checkout cards and biometric step-ups.',
      },
    ],
    takeaway: 'Alibaba & Tencent proved LLMs must never see raw credentials—only scoped payment-intent handles.',
  },
];

const RISK_OWNERSHIP_ROWS = [
  {
    actor: '1. Issuing Bank',
    scope: 'Delegated Mandate, Line / Shadow OTL & Biometric Binding',
    controls: 'Issues scoped Agentic Virtual/Token Cards with explicit category (MCC), per-txn, and monthly velocity caps tied to cardholder passkeys.',
    liabilityRead: 'Owns credit/default risk and unauthorized takeover if delegated token issuance or 3DS passkey binding was compromised.',
  },
  {
    actor: '2. Card Network (Visa · MC · RuPay)',
    scope: 'Cryptographic KYA (Know Your Agent) & Dispute Rules',
    controls: 'Operates Agentic Token Vaults, attaches signed "Verifiable Intent" payloads to ISO 8583 auth, and defines agent-specific chargeback reason codes.',
    liabilityRead: 'Arbitrates disputes between issuer and acquirer when an agent claims delegated consent vs. merchant fulfillment mismatch.',
  },
  {
    actor: '3. AI Agent Platform / LLM Orchestrator',
    scope: 'Prompt-Injection Defense & Deterministic Checkout Handoff',
    controls: 'Isolates raw PAN/CVV outside LLM context, guards against hidden webpage prompt injections, and renders structured price/SKU confirm steps.',
    liabilityRead: 'Bears operational/SLA liability for hallucinated quantities, price-cap overrides, or indirect prompt-injection hijack during browsing.',
  },
  {
    actor: '4. Merchant & Acquirer',
    scope: 'Authorized Agent vs. Scraper Filtering & SKU Fulfillment',
    controls: 'Verifies cryptographic KYA signatures (letting legitimate shopping agents through WAF while blocking credential-stuffing bots) and logs cart state.',
    liabilityRead: 'Owns fulfillment, delivery mismatch, and promo-abuse liability if checkout allows unverified automated coupon stacking.',
  },
  {
    actor: '5. Cardholder (Delegator)',
    scope: 'Mandate Parameter Hygiene & Post-Purchase Review',
    controls: 'Sets allowed merchants, budget ceiling, and auto-approve threshold inside banking app; receives instant real-time push receipts.',
    liabilityRead: 'Protected against unauthorized hijack, but cannot treat valid within-mandate autonomous orders as fraud without merchant return.',
  },
];

const EARLY_IMPLEMENTATIONS = [
  {
    platform: 'Alibaba (Ant Group / Alipay + Qwen / Taobao & 1688 AI)',
    rollout: 'Conversational Taobao shopping agents, 1688 B2B automated re-order bots, and Alipay delegated micro-pay ("Zhi Xiao Bao" / embedded mini-agents).',
    whatBroke: 'Unconstrained natural-language checkouts suffered from SKU/spec substitution errors, automated multi-coupon arbitrage stacking, and elevated post-delivery return rates.',
    empiricalReads: 'Replaced free-form "buy now" prompts with deterministic Structured Checkout Cards + biometric face-verify step-ups above micro-thresholds, plus seller-side agent whitelisting.',
  },
  {
    platform: 'Tencent (WeChat Mini-Program AI Agents + Tenpay Vault)',
    rollout: 'Domain-bound Mini-Program assistants (food delivery, travel booking, retail) triggering Tenpay / WeChat Pay delegated tokens inside social commerce.',
    whatBroke: 'Early social promo campaigns attracted coordinated device-farm "agent rings" farming merchant subsidies, plus friendly-fraud claims ("I did not mean for the bot to pay yet").',
    empiricalReads: 'Isolated payment execution in Tenpay Vault (LLM only sees an opaque intent token), enforced pre-bound merchant budgets + instant WeChat receipt pushes, and paired social/device Graph velocity to block agent farms.',
  },
  {
    platform: 'Global Networks (Visa Intelligent Commerce · Mastercard Agent Pay)',
    rollout: 'Network-level Agentic Tokenization, passkey-signed Verifiable Intent attestations, and per-merchant single-use agentic virtual cards.',
    whatBroke: 'Merchant WAFs initially blocked ~40%–60% of headless AI browser checkouts as malicious DDoS/scraping bots, tanking conversion.',
    empiricalReads: 'Standardized cryptographic KYA (Know Your Agent) headers let merchants whitelist verified bank-backed buyer agents while keeping strict bot defenses on anonymous scrapers.',
  },
];

const SUGGESTED_EXPANSION_TOPICS = [
  {
    topic: '1. Commercial Virtual Cards & B2B Supply-Chain Payables',
    whyMatters: 'Single-use corporate virtual cards (AP automation) capture Level 2/3 data interchange (2.2%–2.6%) with near-zero fraud and 30–45 day buyer float.',
    proposedModule: 'Add B2B AP Virtual Card Economics table & Rebate vs. Days-Payable-Outstanding (DPO) Python calculator.',
  },
  {
    topic: '2. Regulatory Price-Cap & Cross-Border FX Stress Testing',
    whyMatters: 'CFPB $8 late-fee cap rules, Credit Card Competition Act (dual-routing), and EU/RBI cross-border markup caps reshape issuer fee-income mix.',
    proposedModule: 'Add Regulatory Fee-Cap Sensitivity model showing APR repricing & rewards-burn adjustments to defend 3.5%+ RoA.',
  },
  {
    topic: '3. Generative Fraud & Synthetic Identity Defense (Deepfakes)',
    whyMatters: 'AI-synthesized KYC documents and voice-cloned customer-care social engineering require device-attestation and liveness telemetry.',
    proposedModule: 'Add Synthetic Bust-Out vs. First-Party Application Graph scoring module.',
  },
  {
    topic: '4. Cross-Border Stablecoin & Tokenized Card Settlement',
    whyMatters: 'Visa/Mastercard USDC settlement pilots compress weekend Nostro/Vostro pre-funding liquidity traps for global acquirers.',
    proposedModule: 'Add T+0 Tokenized Treasury Settlement vs. legacy T+2 SWIFT FX working-capital model.',
  },
];

export const AgenticCommerceSection: React.FC = () => {
  const [tab, setTab] = useState<AgenticTab>('ownership');

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 5.3 · Autonomous AI Payments · Risk Ownership &amp; Asian Production Reads
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Agentic Commerce &amp; Risk Assessment (Alibaba · Tencent · Card Networks)
        </h2>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/agentic_commerce_mandates_1795948209602.jpg"
        imageAlt="Payments risk architects reviewing an AI shopping agent flow, padlock guardrails, and a $500 spend mandate cap"
        title="FAQ: Delegated Agent Mandates & Alibaba / Tencent Production Reads"
        scenes={AGENTIC_SCENES}
      />

      {/* Tabs directly above controlled tables */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap p-1 bg-teal-50 rounded-xl border border-teal-200 gap-1">
          <button
            type="button"
            onClick={() => setTab('ownership')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'ownership' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>1. Risk Ownership Matrix (Who Owns What)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('alibaba_tencent')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'alibaba_tencent' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>2. Alibaba &amp; Tencent Early Reads</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('suggested')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'suggested' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>3. Suggested Next Coverage Pillars</span>
          </button>
        </div>

        {tab === 'ownership' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Agentic Commerce Liability &amp; Risk Control Split Across Ecosystem Actors
              </h3>
              <span className="text-xs font-medium text-teal-900">
                Separating User Mandate · Token Vaulting · AI Prompt Execution · Fulfillment
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Ecosystem Actor</th>
                    <th className="py-2.5 px-3.5">Primary Risk Domain</th>
                    <th className="py-2.5 px-3.5">Mandatory Technical Controls</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Who Bears the Loss / Liability Read</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {RISK_OWNERSHIP_ROWS.map((row) => (
                    <tr key={row.actor} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 whitespace-nowrap">{row.actor}</td>
                      <td className="py-2.5 px-3.5 align-top font-medium text-teal-900 max-w-[190px]">{row.scope}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-xs">{row.controls}</td>
                      <td className="py-2.5 px-3.5 align-top bg-yellow-50/35 text-slate-900 leading-snug max-w-xs">{row.liabilityRead}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'alibaba_tencent' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Early Production Implementations: Alibaba, Tencent &amp; Card Network Reads
              </h3>
              <span className="text-xs font-medium text-yellow-950">
                Empirical Failure Modes &amp; Architectural Safeguards Observed in Live Traffic
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Pioneer &amp; Stack</th>
                    <th className="py-2.5 px-3.5">Early Agentic Use Cases</th>
                    <th className="py-2.5 px-3.5 text-rose-800">What Broke in Early Reads</th>
                    <th className="py-2.5 px-3.5 bg-teal-50/70 text-teal-950">Resulting Design &amp; Risk Control Standard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {EARLY_IMPLEMENTATIONS.map((row) => (
                    <tr key={row.platform} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[195px]">{row.platform}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-[215px]">{row.rollout}</td>
                      <td className="py-2.5 px-3.5 align-top text-rose-800 leading-snug max-w-[215px]">{row.whatBroke}</td>
                      <td className="py-2.5 px-3.5 align-top bg-teal-50/35 text-slate-900 font-medium leading-snug max-w-xs">{row.empiricalReads}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'suggested' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Recommended Next Curriculum Pillars for Complete Card Management Mastery
              </h3>
              <span className="text-xs font-medium text-teal-900">
                High-Impact Operations, Treasury &amp; Accounting Topics Not Yet Covered
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Suggested Pillar</th>
                    <th className="py-2.5 px-3.5">Why It Matters in Issuer P&amp;L &amp; Risk</th>
                    <th className="py-2.5 px-3.5 bg-yellow-50/70 text-yellow-950">Proposed App &amp; Python Lab Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {SUGGESTED_EXPANSION_TOPICS.map((item) => (
                    <tr key={item.topic} className="hover:bg-teal-50/35">
                      <td className="py-2.5 px-3.5 align-top font-display font-bold text-slate-900 max-w-[210px]">{item.topic}</td>
                      <td className="py-2.5 px-3.5 align-top text-slate-700 leading-snug max-w-sm">{item.whyMatters}</td>
                      <td className="py-2.5 px-3.5 align-top bg-yellow-50/35 text-teal-950 font-medium leading-snug max-w-xs">{item.proposedModule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
