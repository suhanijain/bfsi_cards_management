/**
 * Curated external quick links for CardQuant:
 * 1. References categorized by textbook part/section
 * 2. Further reading recommendations (books, research series, papers)
 * 3. Global regulatory sources (Basel, US, India, Singapore, UK, EU)
 */

export type PartKey = 'part1' | 'part2' | 'part3' | 'part4' | 'part5';

export interface SectionReferenceItem {
  part: PartKey;
  partLabel: string;
  chapter: string;
  title: string;
  source: string;
  summary: string;
  url: string;
}

export interface FurtherReadingItem {
  category: 'Core Textbooks' | 'Research & Benchmarks' | 'Industry Briefings';
  title: string;
  authorOrPublisher: string;
  focus: string;
  url: string;
}

export interface RegulatorySourceItem {
  jurisdiction: string;
  authority: string;
  framework: string;
  keyRequirements: string;
  url: string;
}

export const SECTION_PART_FILTERS: { id: 'all' | PartKey; label: string }[] = [
  { id: 'all', label: 'All Parts' },
  { id: 'part1', label: 'Part 1 · Foundations' },
  { id: 'part2', label: 'Part 2 · Financials' },
  { id: 'part3', label: 'Part 3 · Lifecycle & Risk' },
  { id: 'part4', label: 'Part 4 · Data Science' },
  { id: 'part5', label: 'Part 5 · AI & Next-Gen' },
];

export const REFERENCES_BY_SECTION: SectionReferenceItem[] = [
  // Part 1: Market Foundations
  {
    part: 'part1',
    partLabel: 'Part 1 · Foundations',
    chapter: '1.1 – 1.2 · Consumer Credit & Issuer RoA',
    title: 'The Consumer Credit Card Market Report',
    source: 'CFPB',
    summary: 'Benchmark data on revolver shares, effective APRs, late fees, and rewards-to-interchange economics.',
    url: 'https://www.consumerfinance.gov/data-research/research-reports/the-consumer-credit-card-market/',
  },
  {
    part: 'part1',
    partLabel: 'Part 1 · Foundations',
    chapter: '1.3 – 1.5 · Global Issuers, Networks & Co-Brands',
    title: 'Federal Reserve Payments Study (FRPS)',
    source: 'Federal Reserve Board',
    summary: 'Longitudinal US transaction volumes across credit cards, debit cards, and ACH/instant payment rails.',
    url: 'https://www.federalreserve.gov/paymentsystems/fr-payments-study.htm',
  },
  {
    part: 'part1',
    partLabel: 'Part 1 · Foundations',
    chapter: '1.3 & 1.5 · Issuer Filings & Co-Brand Disclosures',
    title: 'SEC EDGAR Company Filings (JPM · AXP · C · COF)',
    source: 'U.S. SEC',
    summary: 'Primary Form 10-K disclosures for card ANR, co-brand revenue sharing, interchange contra-revenue, and net charge-offs.',
    url: 'https://www.sec.gov/edgar/searchedgar/companysearch',
  },
  {
    part: 'part1',
    partLabel: 'Part 1 · Foundations',
    chapter: '1.4 · Open-Loop vs. Closed-Loop Interchange',
    title: 'Visa Interchange Reimbursement Fees & Merchant Rules',
    source: 'Visa',
    summary: 'Published US interchange rate tables across Card-Present, Card-Not-Present, commercial, and regulated tiers.',
    url: 'https://usa.visa.com/support/small-business/regulations-fees.html',
  },

  // Part 2: Financials, Treasury & Loyalty
  {
    part: 'part2',
    partLabel: 'Part 2 · Financials',
    chapter: '2.1 – 2.2 · Card P&L & G.19 Credit Cycles',
    title: 'Consumer Credit Statistical Release (G.19)',
    source: 'Federal Reserve Board',
    summary: 'Monthly US revolving consumer credit outstanding, commercial bank card APR series, and cycle benchmarks.',
    url: 'https://www.federalreserve.gov/releases/g19/current/',
  },
  {
    part: 'part2',
    partLabel: 'Part 2 · Financials',
    chapter: '2.3 · Treasury, FTP & ABS Master Trusts',
    title: 'U.S. ABS Issuance & Credit Card Master Trust Data',
    source: 'SIFMA Research',
    summary: 'Credit card ABS issuance, excess-spread triggers, payment rates, and trust funding benchmarks.',
    url: 'https://www.sifma.org/resources/research/us-abs-issuance-and-outstanding/',
  },
  {
    part: 'part2',
    partLabel: 'Part 2 · Financials',
    chapter: '2.4 · Loyalty Liability & Breakage',
    title: 'FASB Accounting Standards Codification (ASC 606 & ASC 326)',
    source: 'FASB',
    summary: 'Authoritative guidance on deferred rewards liability, breakage estimation (ASC 606), and CECL reserves (ASC 326).',
    url: 'https://asc.fasb.org/',
  },
  {
    part: 'part2',
    partLabel: 'Part 2 · Financials',
    chapter: '2.1 & 2.4 · International ECL & Loyalty Standards',
    title: 'IFRS 9 (Financial Instruments) & IFRS 15 (Revenue)',
    source: 'IFRS Foundation',
    summary: 'Stage 1/2/3 Expected Credit Loss staging, SICR triggers, undrawn CCF, and loyalty stand-alone selling prices.',
    url: 'https://www.ifrs.org/issued-standards/list-of-standards/',
  },

  // Part 3: Lifecycle, Risk Policy, Bureau & Disputes
  {
    part: 'part3',
    partLabel: 'Part 3 · Lifecycle & Risk',
    chapter: '3.1 – 3.2 · Collections Rules & Fair Practices',
    title: 'Debt Collection Rule (Regulation F / FDCPA)',
    source: 'CFPB',
    summary: 'Federal 7-in-7 contact frequency caps, digital communication consents, and statutory collections constraints.',
    url: 'https://www.consumerfinance.gov/compliance/compliance-resources/other-applicable-requirements/debt-collection/',
  },
  {
    part: 'part3',
    partLabel: 'Part 3 · Lifecycle & Risk',
    chapter: '3.3 · Trended Bureau & Scorecards',
    title: 'CreditVision Trended Data & Payment Ratio Research',
    source: 'TransUnion',
    summary: 'Empirical separation of transactors versus revolvers using 24-month excess payment and aggregate utilization trends.',
    url: 'https://www.transunion.com/solution/creditvision',
  },
  {
    part: 'part3',
    partLabel: 'Part 3 · Lifecycle & Risk',
    chapter: '3.3 · Bureau Scoring Mechanics',
    title: 'FICO Score Factors & Score Calibration Education',
    source: 'myFICO / FICO',
    summary: 'Payment history, utilization, credit history length, mix, and inquiry weighting in standard bureau models.',
    url: 'https://www.myfico.com/credit-education',
  },
  {
    part: 'part3',
    partLabel: 'Part 3 · Lifecycle & Risk',
    chapter: '3.4 · Friendly Fraud & Representment',
    title: 'Visa Compelling Evidence 3.0 (CE 3.0) Guidelines',
    source: 'Visa',
    summary: 'Pre-dispute alert workflows and historical device/IP evidence matching rules for first-party dispute defense.',
    url: 'https://usa.visa.com/support/merchant/library/visa-compelling-evidence-3-0.html',
  },

  // Part 4: Data Science & Live Modeling Lab
  {
    part: 'part4',
    partLabel: 'Part 4 · Data Science',
    chapter: '4.1 · Underwriting PD Benchmark Dataset',
    title: 'Default of Credit Card Clients Dataset (Yeh & Lien)',
    source: 'UCI ML Repository',
    summary: 'Reference credit card payment history dataset (PAY_0..PAY_6, BILL_AMT, PAY_AMT) used in PD and behavioral labs.',
    url: 'https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients',
  },
  {
    part: 'part4',
    partLabel: 'Part 4 · Data Science',
    chapter: '4.1 · Real-Time Fraud & Anomaly Detection',
    title: 'IEEE-CIS Card-Not-Present Fraud Detection Benchmark',
    source: 'IEEE-CIS / Kaggle',
    summary: 'Large-scale card authorization benchmark with Vesta engineered velocity, identity, and PCA card features.',
    url: 'https://www.kaggle.com/c/ieee-fraud-detection',
  },
  {
    part: 'part4',
    partLabel: 'Part 4 · Data Science',
    chapter: '4.1 – 4.3 · Neural & Unsupervised Labs',
    title: 'PyTorch Official Documentation',
    source: 'PyTorch Foundation',
    summary: 'Reference API for MLP scorecards, autoencoders, multi-task CLV networks, and survival/hazard architectures.',
    url: 'https://pytorch.org/docs/stable/index.html',
  },

  // Part 5: AI & Next-Gen Frontier
  {
    part: 'part5',
    partLabel: 'Part 5 · AI & Next-Gen',
    chapter: '5.1 · Sequence Transformers on Card Streams',
    title: 'Tabular Transformers for Modeling Multivariate Time Series (TabFormer)',
    source: 'IBM Research / arXiv',
    summary: 'Foundational architecture encoding chronological merchant, amount, and time-delta transaction streams.',
    url: 'https://arxiv.org/abs/2011.01843',
  },
  {
    part: 'part5',
    partLabel: 'Part 5 · AI & Next-Gen',
    chapter: '5.1 · Fraud Ring & Entity Linkage',
    title: 'Inductive Representation Learning on Large Graphs (GraphSAGE)',
    source: 'Stanford / arXiv',
    summary: 'Inductive neighborhood aggregation enabling sub-50ms fraud ring detection across shared devices and IPs.',
    url: 'https://arxiv.org/abs/1706.02216',
  },
  {
    part: 'part5',
    partLabel: 'Part 5 · AI & Next-Gen',
    chapter: '5.3 · Agentic Commerce & Mandates',
    title: 'Visa Intelligent Commerce & AI Agent Payment Capabilities',
    source: 'Visa Newsroom',
    summary: 'Tokenized agent-initiated credentials, scoped spending limits, and cryptographic user-intent mandates.',
    url: 'https://investor.visa.com/news/news-details/2025/Visa-Unveils-New-AI-Commerce-Capabilities/',
  },
  {
    part: 'part5',
    partLabel: 'Part 5 · AI & Next-Gen',
    chapter: '5.4 · Real-Time A2A & Credit-on-UPI',
    title: 'Credit Line on UPI Product Overview',
    source: 'NPCI (India)',
    summary: 'Pre-sanctioned bank credit lines linked directly to UPI handles for real-time merchant QR checkout.',
    url: 'https://www.npci.org.in/what-we-do/credit-line-on-upi/product-overview',
  },
];

export const FURTHER_READING: FurtherReadingItem[] = [
  {
    category: 'Core Textbooks',
    title: 'Credit Risk Scorecards: Developing and Implementing Intelligent Credit Scoring',
    authorOrPublisher: 'Naeem Siddiqi (Wiley)',
    focus: 'Weight of Evidence (WoE), Information Value (IV), reject inference, and Points-to-Double-the-Odds (PDO) calibration.',
    url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781119201731',
  },
  {
    category: 'Core Textbooks',
    title: 'Credit Risk Analytics: Measurement Techniques, Applications, and Examples in SAS',
    authorOrPublisher: 'Bart Baesens, Daniel Roesch & Harald Scheule (Wiley)',
    focus: 'PD, workout LGD, Credit Conversion Factors (CCF / EAD), survival models for collections, and Basel stress testing.',
    url: 'https://onlinelibrary.wiley.com/doi/book/10.1002/9781119449560',
  },
  {
    category: 'Research & Benchmarks',
    title: 'Consumer Finance Institute Working Papers (Credit Cards & Behavioral Risk)',
    authorOrPublisher: 'Federal Reserve Bank of Philadelphia',
    focus: 'Empirical papers on credit line management, shadow limits, minimum payment anchoring, and delinquency roll rates.',
    url: 'https://www.philadelphiafed.org/consumer-finance',
  },
  {
    category: 'Research & Benchmarks',
    title: 'Artificial Intelligence and Machine Learning in Financial Services',
    authorOrPublisher: 'Bank for International Settlements (BIS / FSI)',
    focus: 'Cross-border studies on cash-flow underwriting, explainable ML governance, and model drift monitoring.',
    url: 'https://www.bis.org/fsi/publ/insights.htm',
  },
  {
    category: 'Industry Briefings',
    title: 'Fintech Takes — Credit Underwriting & Banking Infrastructure Analysis',
    authorOrPublisher: 'Alex Johnson',
    focus: 'Deep-dives on open banking cash-flow underwriting (CFPB 1033), dispute economics, and card-vs-A2A strategy.',
    url: 'https://newsletter.fintechnetwork.co/',
  },
  {
    category: 'Industry Briefings',
    title: 'Nilson Report — Global Card & Mobile Payment Statistics',
    authorOrPublisher: 'HSN Consultants / Nilson Report',
    focus: 'Annual purchase volume, issuer market share, and fraud loss basis points across Visa, Mastercard, Amex, and RuPay.',
    url: 'https://nilsonreport.com/',
  },
];

export const REGULATORY_SOURCES: RegulatorySourceItem[] = [
  {
    jurisdiction: 'Global (BCBS)',
    authority: 'Basel Committee on Banking Supervision',
    framework: 'Basel III · Credit Risk, CCF & LCR',
    keyRequirements: 'Risk-weighted assets (RWA), standardized/IRB CCF on undrawn revolving lines, and Liquidity Coverage Ratio (LCR) cash-outflow haircuts.',
    url: 'https://www.bis.org/bcbs/basel3.htm',
  },
  {
    jurisdiction: 'United States (OCC)',
    authority: 'Office of the Comptroller of the Currency',
    framework: 'Comptroller’s Handbook: Credit Card Lending & OCC 2011-12',
    keyRequirements: 'Account management, line assignment & re-aging standards, third-party co-brand oversight, and sound model risk governance.',
    url: 'https://www.occ.treas.gov/publications-and-resources/publications/comptrollers-handbook/files/credit-card-lending/index-credit-card-lending.html',
  },
  {
    jurisdiction: 'United States (FRB)',
    authority: 'Board of Governors of the Federal Reserve System',
    framework: 'SR 11-7 Model Risk Management · CCAR / DFAST · Reg Z',
    keyRequirements: 'Out-of-Time validation, conceptual soundness, challenger benchmarking, quarterly PSI/CSI monitoring, and severely adverse stress loss tests.',
    url: 'https://www.federalreserve.gov/supervisionreg/srletters/sr1107.htm',
  },
  {
    jurisdiction: 'United States (CFPB)',
    authority: 'Consumer Financial Protection Bureau',
    framework: 'Reg B (ECOA) · Reg Z (CARD Act) · Reg E · Section 1033',
    keyRequirements: 'Adverse action reason codes (AIR >= 0.80), ability-to-pay DTI/FOIR underwriting, dispute provisional credit SLAs, and consumer open-banking data rights.',
    url: 'https://www.consumerfinance.gov/rules-policy/regulations/',
  },
  {
    jurisdiction: 'India (RBI)',
    authority: 'Reserve Bank of India',
    framework: 'Master Direction — Credit Card & Debit Card Issuance · Digital Lending · AA',
    keyRequirements: 'Explicit card activation rules, billing cycle & zero-hidden-fee transparency, 8am–7pm recovery conduct, Credit-on-UPI guardrails, and Account Aggregator consent.',
    url: 'https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx',
  },
  {
    jurisdiction: 'Singapore (MAS)',
    authority: 'Monetary Authority of Singapore',
    framework: 'MAS Notice 635 (Unsecured Credit) · FEAT AI Principles',
    keyRequirements: 'Aggregate income-based borrowing limits (12x monthly income ceiling), minimum income floors, and Fairness, Ethics, Accountability & Transparency in AI models.',
    url: 'https://www.mas.gov.sg/regulation/payments-and-credit-cards',
  },
  {
    jurisdiction: 'United Kingdom (FCA & PRA)',
    authority: 'Financial Conduct Authority & Prudential Regulation Authority',
    framework: 'FCA Consumer Duty · CONC Persistent Debt · PRA SS1/23',
    keyRequirements: 'CONC 6.7 persistent debt intervention (18m/27m/36m), affordability checks, fair value rewards/fees under Consumer Duty, and PRA SS1/23 model risk standards.',
    url: 'https://www.fca.org.uk/firms/consumer-credit',
  },
  {
    jurisdiction: 'United Kingdom (PRA)',
    authority: 'Bank of England — Prudential Regulation Authority',
    framework: 'SS1/23 Model Risk Management Principles for Banks',
    keyRequirements: 'Board-level model risk materiality tiering, independent validation, and AI/ML model lifecycle controls.',
    url: 'https://www.bankofengland.co.uk/prudential-regulation/publication/2023/may/model-risk-management-principles-for-banks-ss',
  },
  {
    jurisdiction: 'European Union (EBA / ECB)',
    authority: 'European Banking Authority & European Central Bank',
    framework: 'PSD2 (SCA) · Interchange Fee Regulation · EBA PD/LGD · EU AI Act',
    keyRequirements: 'Strong Customer Authentication on CNP payments, 0.30% consumer credit interchange cap, harmonized IRB PD/LGD estimation, and high-risk credit-scoring AI rules.',
    url: 'https://www.eba.europa.eu/regulation-and-policy',
  },
];
