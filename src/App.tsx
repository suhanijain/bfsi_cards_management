import React, { useEffect, useState } from 'react';
import { Menu, X, Terminal, BookOpen } from 'lucide-react';
import { preloadAppImages } from './lib/imagePreloader';
import { WhyCreditCardsSection } from './components/sections/WhyCreditCardsSection';
import { IssuerRoaSection } from './components/sections/IssuerRoaSection';
import { CompetitiveLandscapeSection } from './components/sections/CompetitiveLandscapeSection';
import { NetworksClosedLoopSection } from './components/sections/NetworksClosedLoopSection';
import { CobrandPartnershipsSection } from './components/sections/CobrandPartnershipsSection';
import { BusinessModelPnLSection } from './components/sections/BusinessModelPnLSection';
import { HistoricalEvolutionSection } from './components/sections/HistoricalEvolutionSection';
import { TreasuryAbsSection } from './components/sections/TreasuryAbsSection';
import { LoyaltyBreakageSection } from './components/sections/LoyaltyBreakageSection';
import { LifecycleKpisSection } from './components/sections/LifecycleKpisSection';
import { CreditPolicyRiskSection } from './components/sections/CreditPolicyRiskSection';
import { BureauScorecardsSection } from './components/sections/BureauScorecardsSection';
import { DisputesChargebacksSection } from './components/sections/DisputesChargebacksSection';
import { DataScienceLabSection, DsTab } from './components/sections/DataScienceLabSection';
import { FutureOutlookSection } from './components/sections/FutureOutlookSection';
import { FormFactorsNextGenSection } from './components/sections/FormFactorsNextGenSection';
import { AgenticCommerceSection } from './components/sections/AgenticCommerceSection';
import { A2aOpenBankingSection } from './components/sections/A2aOpenBankingSection';
import { ReferencesQuickLinksSection } from './components/sections/ReferencesQuickLinksSection';
import { PythonWorkbenchView } from './components/PythonWorkbenchView';

type SectionId =
  | 'why-cards'
  | 'issuer-roa'
  | 'competitive'
  | 'networks-closed-loop'
  | 'cobrand-deals'
  | 'business-pnl'
  | 'evolution'
  | 'treasury-abs'
  | 'loyalty-breakage'
  | 'lifecycle'
  | 'risk-policy'
  | 'bureau-scores'
  | 'disputes-chargebacks'
  | 'data-science'
  | 'future-outlook'
  | 'form-factors'
  | 'agentic-commerce'
  | 'a2a-open-banking'
  | 'references'
  | 'workbench';

type TopGroupId = 'foundations' | 'economics' | 'lifecycle' | 'data-science' | 'frontier' | 'references';

interface BookPart {
  id: TopGroupId;
  title: string;
}

interface BookChapter {
  key: string;
  id: SectionId;
  group: TopGroupId;
  index: string;
  label: string;
  dsTab?: DsTab;
}

const BOOK_PARTS: BookPart[] = [
  { id: 'foundations', title: 'Part 1 · Market Foundations' },
  { id: 'economics', title: 'Part 2 · Financials & Evolution' },
  { id: 'lifecycle', title: 'Part 3 · Lifecycle & Risk Policy' },
  { id: 'data-science', title: 'Part 4 · Data Science & Models' },
  { id: 'frontier', title: 'Part 5 · AI & Next-Gen Frontier' },
  { id: 'references', title: 'Part 6 · Reference Library' },
];

const CHAPTERS: BookChapter[] = [
  { key: '1.1', id: 'why-cards', group: 'foundations', index: '1.1', label: 'Why Credit Cards' },
  { key: '1.2', id: 'issuer-roa', group: 'foundations', index: '1.2', label: 'Issuer RoA Engine' },
  { key: '1.3', id: 'competitive', group: 'foundations', index: '1.3', label: 'Global & Challengers' },
  { key: '1.4', id: 'networks-closed-loop', group: 'foundations', index: '1.4', label: 'Networks & Loops' },
  { key: '1.5', id: 'cobrand-deals', group: 'foundations', index: '1.5', label: 'Co-Brand Partnerships' },

  { key: '2.1', id: 'business-pnl', group: 'economics', index: '2.1', label: 'P&L & 5-Yr Proforma' },
  { key: '2.2', id: 'evolution', group: 'economics', index: '2.2', label: 'Historical Evolution' },
  { key: '2.3', id: 'treasury-abs', group: 'economics', index: '2.3', label: 'Treasury, FTP & ABS Trusts' },
  { key: '2.4', id: 'loyalty-breakage', group: 'economics', index: '2.4', label: 'Loyalty & Breakage (ASC 606)' },

  { key: '3.1', id: 'lifecycle', group: 'lifecycle', index: '3.1', label: 'Lifecycle & Collections' },
  { key: '3.2', id: 'risk-policy', group: 'lifecycle', index: '3.2', label: 'Credit Policy & Cut-Offs' },
  { key: '3.3', id: 'bureau-scores', group: 'lifecycle', index: '3.3', label: 'Bureau Scorecards' },
  { key: '3.4', id: 'disputes-chargebacks', group: 'lifecycle', index: '3.4', label: 'Disputes & Chargeback ROI' },

  { key: '4.1', id: 'data-science', group: 'data-science', index: '4.1', label: 'Underwriting Module', dsTab: 'underwriting' },
  { key: '4.2', id: 'data-science', group: 'data-science', index: '4.2', label: 'Model Creation Modules', dsTab: 'ecl' },
  { key: '4.3', id: 'data-science', group: 'data-science', index: '4.3', label: 'Frontier AI & Drift', dsTab: 'frontier_ai' },
  { key: '4.4', id: 'data-science', group: 'data-science', index: '4.4', label: 'HTML Run Reports', dsTab: 'html_report' },

  { key: '5.1', id: 'future-outlook', group: 'frontier', index: '5.1', label: 'TabFormers & GraphSAGE' },
  { key: '5.2', id: 'form-factors', group: 'frontier', index: '5.2', label: 'Form Factors & Auto-Risk' },
  { key: '5.3', id: 'agentic-commerce', group: 'frontier', index: '5.3', label: 'Agentic Commerce & Risk' },
  { key: '5.4', id: 'a2a-open-banking', group: 'frontier', index: '5.4', label: 'A2A / UPI & Open Banking' },

  { key: '6.1', id: 'references', group: 'references', index: '6.1', label: 'References & Regulators' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('why-cards');
  const [dsInitialTab, setDsInitialTab] = useState<DsTab>('guidelines');
  const [workbenchLabId, setWorkbenchLabId] = useState<string>('underwriting_woe_logreg');
  const [indexDrawerOpen, setIndexDrawerOpen] = useState(false);

  useEffect(() => {
    preloadAppImages([
      '/src/assets/images/comic_coffee_shop_1795933031389.jpg',
      '/src/assets/images/comic_laptop_store_1795933032287.jpg',
      '/src/assets/images/comic_issuer_economics_1795932268633.jpg',
    ]);
  }, []);

  const navigateTo = (id: SectionId, dsTab?: DsTab) => {
    setActiveSection(id);
    if (dsTab) {
      setDsInitialTab(dsTab);
    }
    setIndexDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDataScience = (tab: DsTab) => {
    setDsInitialTab(tab);
    setActiveSection('data-science');
    setIndexDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openWorkbench = (labId?: string) => {
    if (labId) {
      setWorkbenchLabId(labId);
    }
    setActiveSection('workbench');
    setIndexDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleOpenReport = () => {
      setDsInitialTab('html_report');
      setActiveSection('data-science');
      setIndexDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('cardquant:open-report', handleOpenReport);
    return () => window.removeEventListener('cardquant:open-report', handleOpenReport);
  }, []);

  const isChapterActive = (ch: BookChapter) => {
    if (activeSection !== ch.id) return false;
    if (ch.id !== 'data-science') return true;
    if (ch.key === '4.1') {
      return dsInitialTab === 'guidelines' || dsInitialTab === 'underwriting';
    }
    if (ch.key === '4.2') {
      return (
        dsInitialTab === 'ecl' ||
        dsInitialTab === 'collections' ||
        dsInitialTab === 'fraud' ||
        dsInitialTab === 'sow_clv' ||
        dsInitialTab === 'line_segmentation' ||
        dsInitialTab === 'disputes'
      );
    }
    if (ch.key === '4.3') {
      return dsInitialTab === 'frontier_ai' || dsInitialTab === 'monitoring_checklist';
    }
    if (ch.key === '4.4') {
      return dsInitialTab === 'html_report';
    }
    return false;
  };

  const activeIdx = CHAPTERS.findIndex((c) => isChapterActive(c));
  const activeGroup: TopGroupId | null = activeIdx >= 0 ? CHAPTERS[activeIdx].group : null;
  const groupChapters = activeGroup ? CHAPTERS.filter((c) => c.group === activeGroup) : [];
  const prevChapter = activeIdx > 0 ? CHAPTERS[activeIdx - 1] : null;
  const nextChapter = activeIdx >= 0 && activeIdx < CHAPTERS.length - 1 ? CHAPTERS[activeIdx + 1] : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F2FDFB] text-slate-900">
      {/* Bright Aquamarine · Turquoise · Lemon Yellow Top Accent */}
      <div className="h-1 bg-gradient-to-r from-cyan-400 via-teal-400 to-yellow-300" />

      {/* Compact Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-cyan-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIndexDrawerOpen(!indexDrawerOpen)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                indexDrawerOpen
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-cyan-50/70 text-teal-900 border-cyan-200 hover:bg-cyan-100/70'
              }`}
              aria-label="Toggle Book Index"
            >
              {indexDrawerOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Index</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('why-cards')}
              className="font-display text-lg font-extrabold tracking-tight text-teal-950 whitespace-nowrap shrink-0 text-left"
            >
              Card<span className="text-teal-600">Quant</span>
            </button>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => navigateTo('why-cards')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeGroup === 'foundations' ? 'border-teal-600 text-teal-800' : 'border-transparent hover:text-slate-900'
              }`}
            >
              1. Foundations
            </button>
            <button
              type="button"
              onClick={() => navigateTo('business-pnl')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeGroup === 'economics' ? 'border-teal-600 text-teal-800' : 'border-transparent hover:text-slate-900'
              }`}
            >
              2. Financials
            </button>
            <button
              type="button"
              onClick={() => navigateTo('lifecycle')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeGroup === 'lifecycle' ? 'border-teal-600 text-teal-800' : 'border-transparent hover:text-slate-900'
              }`}
            >
              3. Lifecycle &amp; Risk
            </button>
            <button
              type="button"
              onClick={() => navigateTo('data-science', 'guidelines')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeGroup === 'data-science' ? 'border-teal-600 text-teal-800' : 'border-transparent hover:text-slate-900'
              }`}
            >
              4. Data Science
            </button>
            <button
              type="button"
              onClick={() => navigateTo('future-outlook')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeGroup === 'frontier' ? 'border-teal-600 text-teal-800' : 'border-transparent hover:text-slate-900'
              }`}
            >
              5. AI Frontier
            </button>
            <button
              type="button"
              onClick={() => navigateTo('references')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeGroup === 'references' ? 'border-teal-600 text-teal-800' : 'border-transparent hover:text-slate-900'
              }`}
            >
              6. References
            </button>
          </nav>

          <button
            type="button"
            onClick={() => openWorkbench()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeSection === 'workbench'
                ? 'bg-yellow-300 text-teal-950 border border-yellow-400'
                : 'bg-teal-700 hover:bg-teal-600 text-white'
            }`}
          >
            <Terminal className={`w-3.5 h-3.5 ${activeSection === 'workbench' ? 'text-teal-900' : 'text-yellow-300'}`} />
            <span>7.0 Python Workbench</span>
          </button>
        </div>
      </header>

      {/* Active Part Sub-Navigation Bar */}
      {groupChapters.length > 0 && (
        <div className="bg-cyan-50/75 border-b border-cyan-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-1.5 flex items-center gap-1.5 overflow-x-auto">
            {groupChapters.map((ch) => {
              const active = isChapterActive(ch);
              return (
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => navigateTo(ch.id, ch.dsTab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                      : 'bg-white text-slate-700 border-cyan-200 hover:border-teal-400 hover:text-teal-900'
                  }`}
                >
                  <span className={`font-mono text-[11px] ${active ? 'text-yellow-300' : 'text-teal-700'}`}>
                    {ch.index}
                  </span>
                  <span>{ch.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Book Index Drawer (Zero Whitespace Bloat — Grouped Grid) */}
      {indexDrawerOpen && (
        <div className="bg-white border-b border-cyan-200 shadow-sm">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between mb-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-teal-950">
                <BookOpen className="w-3.5 h-3.5 text-teal-700" />
                <span>Book Index (Chapters 1.1 – 7.0)</span>
              </div>
              <button
                type="button"
                onClick={() => openWorkbench()}
                className="text-xs font-semibold px-2.5 py-1 rounded-md bg-yellow-100 border border-yellow-300 text-teal-950 hover:bg-yellow-200"
              >
                7.0 Python Workbench (All 13 Labs)
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 text-xs">
              {BOOK_PARTS.map((part) => (
                <div key={part.id} className="bg-cyan-50/40 border border-cyan-200 rounded-lg p-2 space-y-0.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-teal-800 px-1.5 pb-1 border-b border-cyan-200">
                    {part.title}
                  </div>
                  {CHAPTERS.filter((c) => c.group === part.id).map((ch) => {
                    const active = isChapterActive(ch);
                    return (
                      <button
                        key={ch.key}
                        type="button"
                        onClick={() => navigateTo(ch.id, ch.dsTab)}
                        className={`w-full text-left px-1.5 py-1 rounded flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'bg-teal-700 text-white font-semibold'
                            : 'text-slate-700 hover:bg-cyan-100/70'
                        }`}
                      >
                        <span className={`font-mono text-[11px] shrink-0 ${active ? 'text-yellow-300' : 'text-teal-700'}`}>
                          {ch.index}
                        </span>
                        <span className="truncate">{ch.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace with Clean Compact Left Book Index */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex flex-col lg:flex-row">
        <aside className="hidden lg:block w-[228px] shrink-0 border-r border-cyan-200 bg-white/95">
          <div className="sticky top-13 p-2.5 space-y-2.5 max-h-[calc(100vh-3.25rem)] overflow-y-auto">
            {BOOK_PARTS.map((part) => (
              <div key={part.id} className="space-y-0.5">
                <div className="px-2 py-0.5 text-[10px] font-bold text-teal-800 uppercase tracking-wider">
                  {part.title}
                </div>
                {CHAPTERS.filter((c) => c.group === part.id).map((ch) => {
                  const active = isChapterActive(ch);
                  return (
                    <button
                      key={ch.key}
                      type="button"
                      onClick={() => navigateTo(ch.id, ch.dsTab)}
                      className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-teal-700 text-white font-semibold shadow-xs'
                          : 'text-slate-700 hover:bg-cyan-50'
                      }`}
                    >
                      <span className={`font-mono text-[11px] font-bold shrink-0 ${active ? 'text-yellow-300' : 'text-teal-700'}`}>
                        {ch.index}
                      </span>
                      <span className="truncate">{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="pt-2 border-t border-cyan-200">
              <button
                type="button"
                onClick={() => openWorkbench()}
                className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs transition-colors flex items-center gap-2 ${
                  activeSection === 'workbench'
                    ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                    : 'bg-yellow-100/90 text-teal-950 border-yellow-300 hover:bg-yellow-200/80 font-semibold'
                }`}
              >
                <Terminal className={`w-3.5 h-3.5 shrink-0 ${activeSection === 'workbench' ? 'text-yellow-300' : 'text-teal-700'}`} />
                <span className="truncate">7.0 Python Workbench</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 py-4 space-y-4">
          {activeSection === 'why-cards' && <WhyCreditCardsSection />}
          {activeSection === 'issuer-roa' && <IssuerRoaSection />}
          {activeSection === 'competitive' && <CompetitiveLandscapeSection />}
          {activeSection === 'networks-closed-loop' && <NetworksClosedLoopSection />}
          {activeSection === 'cobrand-deals' && <CobrandPartnershipsSection />}
          {activeSection === 'business-pnl' && (
            <BusinessModelPnLSection onOpenDataScience={openDataScience} onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'evolution' && <HistoricalEvolutionSection />}
          {activeSection === 'treasury-abs' && <TreasuryAbsSection />}
          {activeSection === 'loyalty-breakage' && <LoyaltyBreakageSection />}
          {activeSection === 'lifecycle' && (
            <LifecycleKpisSection onOpenDataScience={openDataScience} onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'risk-policy' && (
            <CreditPolicyRiskSection onOpenDataScience={openDataScience} onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'bureau-scores' && (
            <BureauScorecardsSection onOpenDataScience={openDataScience} onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'disputes-chargebacks' && (
            <DisputesChargebacksSection onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'data-science' && (
            <DataScienceLabSection initialTab={dsInitialTab} onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'future-outlook' && <FutureOutlookSection onOpenWorkbench={openWorkbench} />}
          {activeSection === 'form-factors' && <FormFactorsNextGenSection />}
          {activeSection === 'agentic-commerce' && <AgenticCommerceSection />}
          {activeSection === 'a2a-open-banking' && (
            <A2aOpenBankingSection onOpenWorkbench={openWorkbench} />
          )}
          {activeSection === 'references' && <ReferencesQuickLinksSection />}
          {activeSection === 'workbench' && <PythonWorkbenchView initialLabId={workbenchLabId} />}

          {activeSection !== 'workbench' && (
            <div className="pt-3 border-t border-cyan-200 flex items-center justify-between gap-3">
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => navigateTo(prevChapter.id, prevChapter.dsTab)}
                  className="px-3 py-1.5 text-xs font-semibold text-teal-900 bg-white border border-cyan-200 hover:border-teal-400 rounded-lg"
                >
                  ← {prevChapter.index} {prevChapter.label}
                </button>
              ) : (
                <div />
              )}

              {nextChapter && (
                <button
                  type="button"
                  onClick={() => navigateTo(nextChapter.id, nextChapter.dsTab)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-600 rounded-lg"
                >
                  Next: {nextChapter.index} {nextChapter.label} →
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      <footer className="border-t border-cyan-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-600">
          <span>CardQuant · Credit Card Strategy, Analytics &amp; Risk Science</span>
          <span>Live Python Execution via Pyodide WebAssembly</span>
        </div>
      </footer>
    </div>
  );
}
