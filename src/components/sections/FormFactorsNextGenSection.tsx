import React, { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { SmoothImage } from '../SmoothImage';

const FORMFACTOR_FAQ_SCENES: ComicScene[] = [
  {
    id: 'numberless-cvv',
    label: '1. Numberless & Rotating CVV',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Product Manager',
        side: 'left',
        line: 'When the 16-digit PAN and CVV are removed from the physical metal card, how do cardholders authenticate online checkouts?',
      },
      {
        speaker: 'Vikram',
        role: 'Payments Architect',
        side: 'right',
        line: 'Through tokenized virtual numbers secured by app biometrics or rotating e-ink CVV displays. Even if someone photographs the physical card, static digits cannot be reused online.',
      },
    ],
    takeaway: 'Numberless metal cards + rotating CVVs cut counterfeit & static-skimming CNP fraud by 60%+.',
  },
  {
    id: 'streaming-risk',
    label: '2. Sub-20ms Automated Risk',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'Product Manager',
        side: 'left',
        line: 'At authorization, how can an issuer evaluate Open Banking cash-flow signals and graph embeddings within a 20ms SLA?',
      },
      {
        speaker: 'Vikram',
        role: 'Payments Architect',
        side: 'right',
        line: 'Streaming feature stores (Flink and Redis) pre-compute 5-minute rolling velocity and device embeddings before the ISO 8583 packet arrives—reducing false declines by more than 30%.',
      },
    ],
    takeaway: 'Streaming feature stores + Open Banking cash-flow signals boost approvals while shrinking fraud.',
  },
];

interface FormFactorCard {
  id: string;
  title: string;
  category: string;
  image?: string;
  securityImpact: string;
  engagementImpact: string;
  adoptionContext: string;
}

const FORM_FACTORS: FormFactorCard[] = [
  {
    id: 'biometric',
    title: 'Biometric Fingerprint EMV Cards',
    category: 'On-Card Authentication',
    image: '/src/assets/images/form_factor_biometric_1795931090332.jpg',
    securityImpact: 'Matches fingerprint inside a secure element powered by NFC terminal energy—eliminating PIN shoulder-surfing and lost-card POS fraud.',
    engagementImpact: 'Removes contactless value caps across Europe/UK for high-ticket tap-and-go checkout.',
    adoptionContext: 'BNP Paribas · Intesa Sanpaolo · GCC Affluent',
  },
  {
    id: 'numberless',
    title: 'Numberless Metal & Recycled Cards',
    category: 'Visual Privacy & Materials',
    image: '/src/assets/images/form_factor_numberless_1795931090529.jpg',
    securityImpact: 'Removes printed 16-digit PAN, expiry, and CVV from physical plastic/titanium; credentials stay behind app biometrics.',
    engagementImpact: 'Pairs physical top-of-wallet prestige with instant virtual card provisioning upon approval.',
    adoptionContext: 'Apple Card · Chase · Revolut Metal',
  },
  {
    id: 'dynamic-cvv',
    title: 'Dynamic E-Ink Rotating CVV Cards',
    category: 'CNP Fraud Mitigation',
    image: '/src/assets/images/form_factor_dynamic_cvv_1795931090473.jpg',
    securityImpact: 'Mini e-ink display rotates the 3-digit CVV every 30–60 minutes, neutralizing static data-breach skimming in e-commerce.',
    engagementImpact: 'Cuts CNP unauthorized chargebacks by 60%+ in pilot cohorts without changing checkout habits.',
    adoptionContext: 'Société Générale · BBVA Aqua · Corporate T&E',
  },
];

const DIGITAL_RAILS = [
  {
    name: 'Network Tokenization & Passkeys',
    detail: 'Replaces static PANs at merchants with domain-locked EMV tokens + FIDO2 biometrics—lifting auth approvals by +2% to +4%.',
  },
  {
    name: 'Disposable Virtual Cards',
    detail: 'Single-use or subscription-capped virtual numbers let users cancel trials in one tap without reissuing physical cards.',
  },
  {
    name: 'Wearables & Credit-on-UPI',
    detail: 'NFC rings and RuPay Credit-on-UPI decouple revolving credit from plastic entirely for micro-ticket daily QR payments.',
  },
];

const AUTOMATED_RISK_ADVANCES = [
  {
    area: 'Open Banking Cash-Flow Underwriting',
    mechanism: 'CFPB Section 1033 & PSD2 APIs ingest live payroll deposits, rent consistency, and checking buffers alongside bureau snapshots.',
    impact: '+15% to +25% approvals for thin-file Gen-Z applicants at equal loss rates.',
  },
  {
    area: 'Streaming Feature Stores (<20ms SLA)',
    mechanism: 'Apache Flink + Feast/Redis compute sliding 5-minute velocity, device entropy, and GraphSAGE embeddings synchronously in ISO 8583 auth.',
    impact: 'Replaces brittle static rules, cutting false-positive declines by 30%+.',
  },
  {
    area: 'Continuous Micro-Line Management',
    mechanism: 'Event-driven behavioral scoring triggers automated small CLIs (+$500) on healthy spend or preemptive CLDs on utility spikes.',
    impact: 'Shrinks Stage 2/3 ECL exposure ahead of delinquency roll.',
  },
  {
    area: 'Automated XAI & Reg B Compliance',
    mechanism: 'Monotonic TreeSHAP pipelines automatically translate complex ensemble scores into audited Adverse Action reason codes.',
    impact: 'Compresses MRM validation cycles while maintaining full SR 11-7 auditability.',
  },
];

export const FormFactorsNextGenSection: React.FC = () => {
  const [tab, setTab] = useState<'hardware' | 'risk'>('hardware');

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <span className="text-[11px] font-semibold text-teal-700">
          Chapter 5.2 · Next-Gen Hardware Form Factors &amp; Automated Risk
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          New Card Form Factors &amp; Automated Risk Assessment
        </h2>
      </div>

      <ComicDialoguePanel
        image="/src/assets/images/comic_nextgen_formfactor_1795937025544.jpg"
        imageAlt="Modern fintech professionals examining biometric metal card, rotating e-ink CVV card, and wearable NFC payment ring"
        title="FAQ: Numberless Cards, Rotating CVVs & Real-Time Risk"
        scenes={FORMFACTOR_FAQ_SCENES}
      />

      {/* Tabs placed directly above the hardware/risk cards they switch */}
      <div className="bg-white border border-cyan-200 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <span className="text-xs font-semibold text-teal-900 px-2">
          Select Next-Gen Capability View:
        </span>
        <div className="inline-flex p-1 bg-cyan-50/80 rounded-xl border border-cyan-200 shrink-0">
          <button
            type="button"
            onClick={() => setTab('hardware')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'hardware' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Form Factor Innovations
          </button>
          <button
            type="button"
            onClick={() => setTab('risk')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'risk' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            Automated Risk Assessment
          </button>
        </div>
      </div>

      {tab === 'hardware' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FORM_FACTORS.map((item) => {
              const fallbackNode = (
                <div className="w-full h-full bg-gradient-to-br from-teal-600 to-cyan-500 flex flex-col items-center justify-center p-4 text-center text-white rounded-lg">
                  <CreditCard className="w-7 h-7 text-yellow-200 mb-1.5" />
                  <span className="font-display text-xs font-semibold">{item.title}</span>
                </div>
              );
              return (
                <div key={item.id} className="bg-white border border-cyan-200 rounded-xl overflow-hidden flex flex-col shadow-xs">
                  <div className="bg-cyan-50/40 relative border-b border-cyan-200 p-2.5 flex items-center justify-center">
                    {item.image ? (
                      <SmoothImage
                        src={item.image}
                        alt={item.title}
                        wrapperClassName="relative w-full aspect-[4/3] rounded-lg border border-teal-200 bg-white overflow-hidden flex items-center justify-center"
                        className="w-full h-full object-contain"
                        fallback={fallbackNode}
                      />
                    ) : (
                      <div className="w-full aspect-[4/3] rounded-lg border border-teal-200 overflow-hidden">
                        {fallbackNode}
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-1.5">
                    <div>
                      <div className="text-[11px] text-teal-700 font-semibold">{item.category}</div>
                      <h3 className="font-display text-sm font-bold text-slate-900 mb-1.5">{item.title}</h3>
                      <p className="text-xs text-slate-600 leading-snug mb-1">
                        <strong className="text-slate-800">Security: </strong>
                        {item.securityImpact}
                      </p>
                      <p className="text-xs text-slate-600 leading-snug">
                        <strong className="text-slate-800">Engagement: </strong>
                        {item.engagementImpact}
                      </p>
                    </div>
                    <div className="pt-1.5 border-t border-cyan-100 text-[11px] text-slate-500">
                      {item.adoptionContext}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {DIGITAL_RAILS.map((rail) => (
              <div key={rail.name} className="bg-white border border-cyan-200 rounded-xl p-3.5 shadow-xs">
                <h4 className="font-display text-xs font-bold text-teal-800 mb-1">{rail.name}</h4>
                <p className="text-xs text-slate-600 leading-snug">{rail.detail}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {AUTOMATED_RISK_ADVANCES.map((adv) => (
            <div key={adv.area} className="bg-white border border-cyan-200 rounded-xl p-4 flex flex-col justify-between space-y-2.5 shadow-xs">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 mb-1">{adv.area}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{adv.mechanism}</p>
              </div>
              <div className="text-xs font-semibold text-teal-950 bg-yellow-100/80 border border-yellow-300 rounded-lg px-3 py-2">
                {adv.impact}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
