import React, { useState } from 'react';
import { BookOpen, ExternalLink, Landmark, Library } from 'lucide-react';
import {
  FURTHER_READING,
  PartKey,
  REFERENCES_BY_SECTION,
  REGULATORY_SOURCES,
  SECTION_PART_FILTERS,
} from '../../data/referencesCatalog';

type ReferenceTab = 'references' | 'reading' | 'regulators';

/**
 * Chapter 6.1: Quick links hub spanning section-level source references,
 * further reading recommendations, and global banking/payments regulators.
 */
export const ReferencesQuickLinksSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReferenceTab>('references');
  const [partFilter, setPartFilter] = useState<'all' | PartKey>('all');

  const filteredRefs =
    partFilter === 'all'
      ? REFERENCES_BY_SECTION
      : REFERENCES_BY_SECTION.filter((item) => item.part === partFilter);

  return (
    <section className="space-y-4">
      {/* Chapter Header */}
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-[11px] font-semibold text-teal-700">
            Chapter 6.1 · Reference Library · Sources, Reading List &amp; Global Regulatory Portals
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            References, Further Reading &amp; Regulatory Quick Links
          </h1>
        </div>
        <div className="text-xs font-medium text-teal-900 bg-white border border-teal-200 rounded-lg px-3 py-1.5 tabular-nums">
          {REFERENCES_BY_SECTION.length} Section Sources · {FURTHER_READING.length} Readings · {REGULATORY_SOURCES.length} Regulators
        </div>
      </div>

      {/* Primary View Switcher placed directly above controlled panels */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-teal-50 rounded-xl border border-teal-200">
          <button
            type="button"
            onClick={() => setActiveTab('references')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'references' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            <span>1. References Used (By Section)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reading')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'reading' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>2. Further Reading Recommendations</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('regulators')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'regulators' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:text-teal-950'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>3. Global Regulatory Sources</span>
          </button>
        </div>

        {/* Tab 1: Section-Categorized References */}
        {activeTab === 'references' && (
          <div className="space-y-3">
            <div className="bg-white border border-teal-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <span className="text-xs font-semibold text-slate-800">
                Filter by Curriculum Part
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SECTION_PART_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPartFilter(f.id)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      partFilter === f.id
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-cyan-50/60 text-teal-900 border-cyan-200 hover:bg-cyan-100/70'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                      <th className="py-2.5 px-3.5">Part &amp; Chapter</th>
                      <th className="py-2.5 px-3.5">Reference Title &amp; Publisher</th>
                      <th className="py-2.5 px-3.5">Topic Coverage</th>
                      <th className="py-2.5 px-3.5 text-right">Quick Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-teal-100">
                    {filteredRefs.map((ref) => (
                      <tr key={ref.title} className="hover:bg-teal-50/35">
                        <td className="py-3 px-3.5 align-top whitespace-nowrap">
                          <div className="text-[10px] font-semibold text-teal-700">{ref.partLabel}</div>
                          <div className="font-mono text-[11px] font-semibold text-slate-900 mt-0.5">{ref.chapter}</div>
                        </td>
                        <td className="py-3 px-3.5 align-top max-w-[260px]">
                          <div className="font-display font-bold text-slate-900">{ref.title}</div>
                          <div className="text-[11px] text-teal-800 font-medium mt-0.5">{ref.source}</div>
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-sm">
                          {ref.summary}
                        </td>
                        <td className="py-3 px-3.5 align-top text-right whitespace-nowrap">
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-yellow-100 hover:bg-yellow-200 text-yellow-950 border border-yellow-300"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Further Reading Recommendations */}
        {activeTab === 'reading' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FURTHER_READING.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-teal-200 rounded-xl p-4 flex flex-col justify-between gap-3 shadow-xs hover:border-teal-400 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="text-teal-700">{item.category}</span>
                    <span className="text-slate-500">{item.authorOrPublisher}</span>
                  </div>
                  <h2 className="font-display text-sm font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-700 leading-relaxed">{item.focus}</p>
                </div>

                <div className="pt-2 border-t border-teal-100 flex justify-end">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300"
                  >
                    <span>Visit Resource</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Global Regulatory Sources */}
        {activeTab === 'regulators' && (
          <div className="bg-white border border-teal-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-teal-200 bg-yellow-50/70 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Global Prudential, Consumer &amp; Payment Regulatory Sources
              </h2>
              <span className="text-xs font-medium text-yellow-950">
                Basel (BCBS) · US (OCC · FRB · CFPB) · India (RBI) · Singapore (MAS) · UK (FCA · PRA) · EU (EBA)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-teal-200 bg-cyan-50/50 text-[11px] font-semibold text-slate-700">
                    <th className="py-2.5 px-3.5">Jurisdiction</th>
                    <th className="py-2.5 px-3.5">Regulatory Authority</th>
                    <th className="py-2.5 px-3.5">Core Frameworks</th>
                    <th className="py-2.5 px-3.5">Card &amp; Model Risk Scope</th>
                    <th className="py-2.5 px-3.5 text-right">Portal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal-100">
                  {REGULATORY_SOURCES.map((reg) => (
                    <tr key={`${reg.jurisdiction}-${reg.authority}`} className="hover:bg-teal-50/35">
                      <td className="py-3 px-3.5 align-top font-mono text-[11px] font-bold text-teal-900 whitespace-nowrap">
                        {reg.jurisdiction}
                      </td>
                      <td className="py-3 px-3.5 align-top font-display font-bold text-slate-900 max-w-[190px]">
                        {reg.authority}
                      </td>
                      <td className="py-3 px-3.5 align-top font-medium text-teal-900 max-w-[190px]">
                        {reg.framework}
                      </td>
                      <td className="py-3 px-3.5 align-top text-slate-700 leading-snug max-w-sm">
                        {reg.keyRequirements}
                      </td>
                      <td className="py-3 px-3.5 align-top text-right whitespace-nowrap">
                        <a
                          href={reg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md bg-teal-700 hover:bg-teal-600 text-white"
                        >
                          <span>Official Site</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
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
