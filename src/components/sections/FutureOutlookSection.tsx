import React, { useState } from 'react';
import { Terminal } from 'lucide-react';
import { ComicDialoguePanel, ComicScene } from '../ComicDialoguePanel';
import { PythonLab } from '../PythonLab';
import { PYTHON_LABS } from '../../data/pythonLabs';

type FutureTab = 'tabformer' | 'graphsage' | 'llm';

interface FutureOutlookProps {
  onOpenWorkbench?: (labId?: string) => void;
}

const FUTURE_SCENES: ComicScene[] = [
  {
    id: 'tabformer',
    label: '1. TabFormers',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'ML Engineer',
        side: 'left',
        line: 'Why does a monthly average miss bust-out risk when a cardholder suddenly buys electronics and ATM cash?',
      },
      {
        speaker: 'Elena',
        role: 'AI Architect',
        side: 'right',
        line: 'Monthly sums erase chronological order. TabFormers tokenize each transaction like words in a sequence—detecting distress bursts on swipe #8 rather than waiting 30 days for statement close.',
      },
    ],
    takeaway: 'TabFormers treat transaction history as a chronological sequence for instant risk updates.',
  },
  {
    id: 'graphsage',
    label: '2. GraphSAGE',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'ML Engineer',
        side: 'left',
        line: 'How can risk models detect coordinated rings operating dozens of newly opened cards that look normal in isolation?',
      },
      {
        speaker: 'Elena',
        role: 'AI Architect',
        side: 'right',
        line: 'Connect cards, devices, and merchants into a heterogeneous graph. GraphSAGE aggregates two-hop neighborhoods to expose hidden mule rings sharing burner devices or IP subnets.',
      },
    ],
    takeaway: 'GraphSAGE inductively flags coordinated fraud rings invisible in single-card tabular rows.',
  },
  {
    id: 'llm',
    label: '3. Guardrailed LLMs',
    dialogue: [
      {
        speaker: 'Maya',
        role: 'ML Engineer',
        side: 'left',
        line: 'Can generative models draft collections outreach without leaking PII or breaching FDCPA and RBI conduct rules?',
      },
      {
        speaker: 'Elena',
        role: 'AI Architect',
        side: 'right',
        line: 'Yes, provided PII is masked into tokens beforehand, responses use deterministic payoff calculations, and automated compliance validators screen every outbound notice.',
      },
    ],
    takeaway: 'Zero-PII gateways + deterministic guardrails unlock empathetic, compliant LLM outreach.',
  },
];

export const FutureOutlookSection: React.FC<FutureOutlookProps> = ({ onOpenWorkbench }) => {
  const [tab, setTab] = useState<FutureTab>('tabformer');
  const [showStory, setShowStory] = useState<boolean>(true);

  const activeLabId =
    tab === 'tabformer'
      ? 'tabformer_sequence'
      : tab === 'graphsage'
        ? 'graphsage_fraud_ring'
        : 'llm_compliant_comms';

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 5.1 · TabFormers · GraphSAGE · Guardrailed LLMs (PyTorch)
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Future AI Architectures in Credit Card Analytics
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStory(!showStory)}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-yellow-300 bg-yellow-100/80 text-yellow-950 hover:bg-yellow-200/80 whitespace-nowrap shrink-0"
          >
            {showStory ? 'Hide FAQ Strip' : 'Show FAQ Strip'}
          </button>
          {onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench(activeLabId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-600 whitespace-nowrap shrink-0"
            >
              <Terminal className="w-3.5 h-3.5 text-yellow-300" />
              <span>Open in Workbench</span>
            </button>
          )}
        </div>
      </div>

      {showStory && (
        <ComicDialoguePanel
          image="/src/assets/images/comic_future_graph_ai_1795932269352.jpg"
          imageAlt="Engineers inspecting real-time payment sequence streams and network graphs connecting cards, merchants, and mobile apps"
          title="FAQ: Sequence Transformers, Fraud Graphs & Guardrailed LLMs"
          scenes={FUTURE_SCENES}
        />
      )}

      {/* Tabs placed directly above the PythonLab they control */}
      <div className="bg-white border border-cyan-200 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
        <span className="text-xs font-semibold text-teal-900 px-2">
          Select PyTorch AI Architecture Lab:
        </span>
        <div className="inline-flex p-1 bg-cyan-50/80 rounded-xl border border-cyan-200 shrink-0">
          <button
            type="button"
            onClick={() => setTab('tabformer')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'tabformer' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            1. TabFormers
          </button>
          <button
            type="button"
            onClick={() => setTab('graphsage')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'graphsage' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            2. GraphSAGE
          </button>
          <button
            type="button"
            onClick={() => setTab('llm')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
              tab === 'llm' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            3. Guardrailed LLMs
          </button>
        </div>
      </div>

      {tab === 'tabformer' && (
        <PythonLab
          title={PYTHON_LABS.tabformer_sequence.title}
          subtitle={PYTHON_LABS.tabformer_sequence.subtitle}
          initialCode={PYTHON_LABS.tabformer_sequence.code}
          packages={PYTHON_LABS.tabformer_sequence.packages}
          heightClass="h-64"
        />
      )}
      {tab === 'graphsage' && (
        <PythonLab
          title={PYTHON_LABS.graphsage_fraud_ring.title}
          subtitle={PYTHON_LABS.graphsage_fraud_ring.subtitle}
          initialCode={PYTHON_LABS.graphsage_fraud_ring.code}
          packages={PYTHON_LABS.graphsage_fraud_ring.packages}
          heightClass="h-64"
        />
      )}
      {tab === 'llm' && (
        <PythonLab
          title={PYTHON_LABS.llm_compliant_comms.title}
          subtitle={PYTHON_LABS.llm_compliant_comms.subtitle}
          initialCode={PYTHON_LABS.llm_compliant_comms.code}
          packages={PYTHON_LABS.llm_compliant_comms.packages}
          heightClass="h-64"
        />
      )}
    </section>
  );
};
