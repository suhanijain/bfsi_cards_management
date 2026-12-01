export interface LendingProductRow {
  product: string;
  roaRange: string;
  roaMid: number;
  grossYield: string;
  ncoRate: string;
  collateral: string;
  engagementFreq: string;
  capitalIntensity: string;
  differentiator: string;
}

export const LENDING_COMPARISON: LendingProductRow[] = [
  {
    product: 'Credit Cards',
    roaRange: '3.2% – 5.4%',
    roaMid: 4.3,
    grossYield: '18% – 24% APR + Interchange',
    ncoRate: '2.8% – 4.6%',
    collateral: 'Unsecured (Open-End)',
    engagementFreq: '15–35 txns / month',
    capitalIntensity: 'High (CCF on undrawn)',
    differentiator: 'Dual-sided network interchange + optionality between transacting and revolving',
  },
  {
    product: 'Personal Installment Loan',
    roaRange: '1.6% – 2.8%',
    roaMid: 2.2,
    grossYield: '10% – 18% Fixed APR',
    ncoRate: '2.5% – 5.2%',
    collateral: 'Unsecured (Closed-End)',
    engagementFreq: '1 payment / month',
    capitalIntensity: 'Moderate',
    differentiator: 'Predictable amortization schedule; zero recurring payment utility or spend data',
  },
  {
    product: 'Auto Loans',
    roaRange: '1.1% – 1.7%',
    roaMid: 1.4,
    grossYield: '5.5% – 9.5% APR',
    ncoRate: '0.6% – 1.8%',
    collateral: 'Secured (Depreciating Vehicle)',
    engagementFreq: '1 payment / month',
    capitalIntensity: 'Low–Moderate',
    differentiator: 'Dealer-intermediated origination; collateral recovery caps LGD (~35–45%)',
  },
  {
    product: 'Residential Mortgage',
    roaRange: '0.7% – 1.2%',
    roaMid: 0.95,
    grossYield: '4.5% – 7.0% APR',
    ncoRate: '0.05% – 0.30%',
    collateral: 'Secured (Real Property)',
    engagementFreq: '1 payment / month',
    capitalIntensity: 'Low (35%–50% RW)',
    differentiator: 'Anchor long-duration relationship asset; thin NIM and heavy rate sensitivity',
  },
  {
    product: 'BNPL (Pay-in-4)',
    roaRange: '0.4% – 1.8%',
    roaMid: 1.1,
    grossYield: '0% APR (Merchant MDR 3%–6%)',
    ncoRate: '1.8% – 4.0%',
    collateral: 'Unsecured (Short Duration)',
    engagementFreq: '2–5 txns / month',
    capitalIntensity: 'Low (Short turnover)',
    differentiator: 'Checkout-embedded point-of-sale conversion tool; thin repeat margin outside merchant subsidy',
  },
];

export interface GlobalIssuerProfile {
  issuer: string;
  hq: string;
  modelType: string;
  flagshipProducts: string;
  specialization: string;
  differentiation: string;
  bestSegmentValue: string;
  netYieldProxy: string;
  ncoProxy: string;
}

export const GLOBAL_ISSUERS: GlobalIssuerProfile[] = [
  {
    issuer: 'JPMorgan Chase',
    hq: 'United States',
    modelType: 'Open-Loop Bank Issuer (Visa / Mastercard)',
    flagshipProducts: 'Sapphire Reserve/Preferred, Freedom Unlimited, United/Amazon Co-brands',
    specialization: 'Affluent travel ecosystem, deep co-brand partnerships, and retail deposit cross-sell',
    differentiation: '5/24 underwriting discipline + Chase Ultimate Rewards portal arbitrage + massive branch/wealth funnel',
    bestSegmentValue: 'Mass-affluent & high-spend travelers seeking flexible airline/hotel transfer partners',
    netYieldProxy: '10.4%',
    ncoProxy: '3.2%',
  },
  {
    issuer: 'American Express',
    hq: 'United States / Global',
    modelType: 'Closed-Loop Spend-Centric Network & Issuer',
    flagshipProducts: 'Platinum, Gold, Blue Cash Preferred, Delta SkyMiles, Corporate',
    specialization: 'High-spend transactors, corporate T&E, SME working capital, and premium lifestyle',
    differentiation: 'Owns both issuing & acquiring rails; earns ~2.3%+ discount revenue, enabling richer fee-funded perks with industry-low NCOs',
    bestSegmentValue: 'High-income transactors, frequent flyers, and SMBs valuing lounge/statement-credit ecosystems',
    netYieldProxy: '11.2% (incl. Discount)',
    ncoProxy: '2.1%',
  },
  {
    issuer: 'Citibank',
    hq: 'United States / Global',
    modelType: 'Global Open-Loop & Co-Brand Scale Issuer',
    flagshipProducts: 'Double Cash, Custom Cash, Strata Premier, Costco Anywhere, AAdvantage',
    specialization: 'Large co-brand retail/airline portfolios and structured balance-transfer/revolve optimization',
    differentiation: 'Global cross-border Citigold footprint paired with top-of-wallet flat 2% cashback and category-adaptive rewards',
    bestSegmentValue: 'Everyday cashback optimizers, Costco shoppers, and disciplined balance-transfer borrowers',
    netYieldProxy: '10.8%',
    ncoProxy: '3.8%',
  },
  {
    issuer: 'Capital One',
    hq: 'United States',
    modelType: 'Analytics-Native Open-Loop Issuer',
    flagshipProducts: 'Venture X, Savor, Quicksilver, Platinum Secured',
    specialization: 'Full-spectrum underwriting from near-prime/thin-file graduation up to mass-affluent travel',
    differentiation: 'Cloud-native ML underwriting & automated credit line graduation; Discover acquisition adds proprietary network optionality',
    bestSegmentValue: 'Credit builders graduating to prime and streamlined flat-rate travel/dining earners',
    netYieldProxy: '12.6%',
    ncoProxy: '4.6%',
  },
  {
    issuer: 'Bank of America',
    hq: 'United States',
    modelType: 'Relationship-Deposit Anchored Issuer',
    flagshipProducts: 'Customized Cash Rewards, Premium Rewards Elite',
    specialization: 'Merrill Lynch & deposit-linked loyalty multipliers (Preferred Rewards +25% to +75% boost)',
    differentiation: 'Subsidizes card rewards via ultra-low-cost core retail deposits and wealth AUM retention',
    bestSegmentValue: 'Affluent depositors holding $100K+ combined balances seeking 2.62%–5.25% uncapped cashback',
    netYieldProxy: '9.8%',
    ncoProxy: '3.0%',
  },
  {
    issuer: 'Barclaycard / HSBC',
    hq: 'United Kingdom / Global',
    modelType: 'Multi-Geography Regulated & Co-Brand Issuer',
    flagshipProducts: 'Barclaycard Avios, Rewards; HSBC Premier World Elite / Jade',
    specialization: 'European low-interchange fee-and-spread engineering and APAC cross-border wealth cards',
    differentiation: 'Profitability under 0.30% EU/UK interchange caps via FX spreads, subscription bundles, and wealth cross-sell',
    bestSegmentValue: 'Globally mobile professionals needing zero-FX travel cards and cross-border credit portability',
    netYieldProxy: '8.9%',
    ncoProxy: '2.6%',
  },
];

export interface RegionalArchetype {
  region: string;
  dominantModel: string;
  interchangeRegime: string;
  consumerBehavior: string;
  regulatoryNuance: string;
  keyEconomics: string;
}

export const REGIONAL_ARCHETYPES: RegionalArchetype[] = [
  {
    region: 'Europe & UK',
    dominantModel: 'Charge Cards, Deferred Debit & Low-Fee Credit',
    interchangeRegime: 'Capped (EU IFR: 0.30% Credit / 0.20% Debit)',
    consumerBehavior: 'Debit-first everyday spend; Charge Cards (paid in full monthly) dominate high-ticket & corporate travel without revolving stigma.',
    regulatoryNuance: 'FCA Consumer Duty (UK) & PSD2 Strong Customer Authentication (SCA) enforce strict affordability checks and persistent-debt interventions.',
    keyEconomics: 'Because interchange cannot fund rich 2%–5% US-style rewards, issuers rely on monthly SaaS-style card subscriptions, FX spreads, and disciplined NII.',
  },
  {
    region: 'Middle East (GCC)',
    dominantModel: 'Dual Conventional & Islamic Amanah / Shariah Cards',
    interchangeRegime: 'Unregulated / Tiered (1.2% – 2.1% Premium)',
    consumerBehavior: 'High affluent travel, luxury retail, and hospitality spend alongside strong demand for Shariah-compliant personal liquidity.',
    regulatoryNuance: 'Amanah / Islamic cards replace compound interest (Riba) with Shariah-approved structures: Ujrah (fixed monthly service fee), Murabaha (cost-plus commodity trade), or Tawarruq.',
    keyEconomics: 'Salary-transfer & employer-whitelist underwriting keeps NCOs low (~1.4%–2.2%), while premium airport/concierge perks drive steep annual fee attachment.',
  },
  {
    region: 'India',
    dominantModel: 'RuPay Credit Card Bundled on UPI Rails',
    interchangeRegime: 'MDR Zero on P2M UPI (<INR 2,000) / Tiered Credit MDR above threshold',
    consumerBehavior: 'Explosive shift from POS-only acceptance to scanning QR codes at 50M+ kirana/micro-merchants via linked RuPay Credit-on-UPI apps.',
    regulatoryNuance: 'RBI raised risk weights on unsecured consumer credit & credit card receivables to 125%–150%, enforced card-on-file tokenization, and banned co-brand data leakage.',
    keyEconomics: 'Smaller average ticket size but 3x–4x higher monthly transaction frequency; issuers monetize revolving EMI conversions (no-cost/low-cost EMI at checkout) and higher NII.',
  },
  {
    region: 'United States & Canada',
    dominantModel: 'Revolving + High-Interchange Rewards Ecosystem',
    interchangeRegime: 'Unregulated Credit Interchange (1.7% – 2.6%+)',
    consumerBehavior: 'Bifurcated market: affluent rewards-maximizing transactors (~45% ANR) alongside persistent revolvers (~50% ANR).',
    regulatoryNuance: 'CARD Act of 2009, CFPB late-fee scrutiny, Reg B Adverse Action notices, and Durbin-style Credit Card Competition Act proposals.',
    keyEconomics: 'Highest global card RoA (~3.5%–5.0%) powered by interchange-funded acquisition and high prime/near-prime APR spreads.',
  },
  {
    region: 'Latin America (Brazil)',
    dominantModel: 'Parcelado (Interest-Free Installments) & Super-App Cards',
    interchangeRegime: 'Mixed / Central Bank Cap Debates on Rotativo',
    consumerBehavior: 'Over 50% of card volume runs through merchant-subsidized 3x–12x installment plans (parcelado sem juros).',
    regulatoryNuance: 'Brazil capped revolving interest (rotativo) at 100% of original principal in 2024 to curb compounding debt spirals.',
    keyEconomics: 'Digital challengers (Nubank) slashed cost-to-serve by 80% via mobile-first servicing and micro-limit graduation.',
  },
];

export interface NewEntrantProfile {
  name: string;
  market: string;
  backing: string;
  clarityInnovation: string;
  underwritingEdge: string;
  targetPersona: string;
}

export const NEW_ENTRANTS: NewEntrantProfile[] = [
  {
    name: 'Monzo Flex',
    market: 'UK',
    backing: 'Monzo Bank (FCA Regulated)',
    clarityInnovation: 'Replaced revolving minimum-due ambiguity with explicit 3-month 0% vs 6/12/24-month fixed installment sliders visible per purchase in-app.',
    underwritingEdge: 'Uses live current-account salary & spending telemetry inside Monzo instead of relying purely on lagging credit bureau snapshots.',
    targetPersona: 'Gen-Z & Millennial UK earners avoiding opaque compounding interest traps',
  },
  {
    name: 'Apple Card',
    market: 'US',
    backing: 'Apple + Issuing Partner (Transitioning from GS)',
    clarityInnovation: 'Dynamic payment wheel shows exact dollar interest cost in real time as the user drags the payment slider; zero late/FX/annual fees.',
    underwritingEdge: 'Pre-approval soft-pull flow inside Wallet with instant virtual provisioning and Apple-pay-first tokenization (3% Daily Cash).',
    targetPersona: 'iOS mass-market & prime consumers demanding effortless UI transparency',
  },
  {
    name: 'Robinhood Gold Card',
    market: 'US',
    backing: 'Robinhood + Coastal Community Bank',
    clarityInnovation: 'Flat 3% cashback across all categories swept automatically into brokerage yield; virtual disposable cards for trials & subscriptions.',
    underwritingEdge: 'Leverages brokerage AUM, cash sweep balances, and trading tenure to price & retain digitally native investors.',
    targetPersona: 'Self-directed retail investors seeking zero-category-tracking simplicity',
  },
  {
    name: 'Revolut Credit / Pay Later',
    market: 'UK / EU',
    backing: 'Revolut Bank UAB',
    clarityInnovation: 'Clear multi-currency FX interbank transparency, instant freeze/unfreeze per merchant, and upfront monthly fee summaries.',
    underwritingEdge: 'Open Banking (PSD2) real-time cash-flow ingestion + cross-border behavioral data.',
    targetPersona: 'Globally mobile Europeans & digital nomads prioritizing FX clarity',
  },
  {
    name: 'Petal / Chime Credit Builder',
    market: 'US',
    backing: 'WebBank / Bancorp / Stride',
    clarityInnovation: 'Eliminates over-limit & late fee traps; Chime uses secured deposit-linked auto-pay that builds FICO without revolving debt risk.',
    underwritingEdge: 'CashScore via Plaid Open Banking evaluates rent, utility, and cash reserves for credit-invisible applicants.',
    targetPersona: 'Thin-file, student, and new-to-credit young consumers',
  },
];

export const JARGON_TRANSLATOR = [
  {
    legacy: 'Trailing Interest / Residual Finance Charge on Daily Average Balance',
    modern: '"If you pay $1,200 today instead of $1,500, you will pay $6.42 in interest next month." (Interactive Payment Wheel)',
    impact: 'Reduces call-center disputes by 35%+ and builds trust with Gen-Z cardholders.',
  },
  {
    legacy: 'Variable Purchase APR = Prime + 16.49% Margin (Compounded Daily)',
    modern: '"$18.50 per $1,000 carried for 30 days — 0% if paid in full by statement due date."',
    impact: 'Converts abstract annualized percentages into tangible monthly dollar trade-offs.',
  },
  {
    legacy: 'Foreign Transaction Fee: 3% of USD-Converted Settlement Amount',
    modern: '"Zero FX markup — you pay the exact live Visa/Mastercard exchange rate."',
    impact: 'Eliminates hidden travel surprises and drives immediate cross-border share of wallet.',
  },
  {
    legacy: 'Minimum Payment Due = Greater of $35 or 1% Principal + Interest + Fees',
    modern: '"Pay $35 to stay on time (adds $412 total interest), or $185 to clear this balance in 6 months."',
    impact: 'Prevents inadvertent minimum-payment anchoring and reduces early-stage delinquency.',
  },
];

export const BUSINESS_MODEL_CANVAS = [
  {
    block: 'Key Partners',
    items: [
      'Card Networks (Visa, Mastercard, Amex, RuPay)',
      'Credit Bureaus & Open Banking Aggregators',
      'Co-Brand Airlines, Retailers & Hospitality Brands',
      'Issuer Processors, Fraud & Print/Card Embossers',
    ],
  },
  {
    block: 'Key Activities',
    items: [
      'Risk-Based Underwriting & Dynamic Line Assignment',
      'Real-Time Fraud Authorization (<50ms SLA)',
      'Portfolio Lifecycle Marketing & Rewards Engineering',
      'Asset-Liability Funding, Securitization & Collections',
    ],
  },
  {
    block: 'Key Resources',
    items: [
      'Granular SKU/MCC Transaction Behavioral Data Moat',
      'Low-Cost Core Retail Deposit Base (COF Advantage)',
      'Proprietary Credit/Fraud ML Decisioning Infrastructure',
      'Regulatory Charter, Capital & Compliance Governance',
    ],
  },
  {
    block: 'Value Propositions',
    items: [
      'Instant Unsecured Purchasing Power & 30–50 Day Float',
      'Zero-Liability Fraud Protection & Purchase Guarantees',
      'Cashback, Travel Points & Ecosystem Perks',
      'Seamless Digital Wallet, Tap & Global Acceptance',
    ],
  },
  {
    block: 'Customer Relationships',
    items: [
      'First-90-Day Onboarding & Activation Nudges',
      'Tiered Loyalty ("Member Since" Tenure Recognition)',
      'Proactive Credit Line Increases (CLI) & Hardship Plans',
      '24/7 Concierge, Dispute Resolution & App Self-Service',
    ],
  },
  {
    block: 'Channels',
    items: [
      'Mobile Banking App & Digital Comparison Marketplaces',
      'Retail Branch Cross-Sell (Lowest CAC)',
      'In-Flight / Checkout Co-Brand Acquisition',
      'Apple Pay / Google Wallet / UPI Embedded Rails',
    ],
  },
  {
    block: 'Customer Segments',
    items: [
      'High-Spend Affluent Transactors (Interchange & Fee Driven)',
      'Prime & Near-Prime Revolvers (NII Spread Driven)',
      'Small Business / Corporate T&E Accounts',
      'Thin-File / New-to-Credit Graduates',
    ],
  },
  {
    block: 'Cost Structure',
    items: [
      'Cost of Funds (COF) & Securitization Spreads',
      'Rewards & Cashback Liability (Contra-Revenue)',
      'Net Credit Losses (NCO) & CECL/IFRS 9 Provisions',
      'CAC ($120–$450/acct), Servicing, Fraud & Tech Ops',
    ],
  },
  {
    block: 'Revenue Streams',
    items: [
      'Net Interest Income (Gross APR minus Cost of Funds)',
      'Interchange / Merchant Discount Fee (minus Rewards)',
      'Annual Fees, FX Markups & Balance Transfer Fees',
      'Late / Penalty Fees (High-Attrition Revenue)',
    ],
  },
];

export const ISSUER_BENCHMARKS = [
  {
    metric: 'Gross Interest Yield (% ANR)',
    chase: '13.4%',
    amex: '10.6%',
    citi: '14.8%',
    note: 'Citi carries higher revolver share; Amex is spend-centric with lower revolve mix.',
  },
  {
    metric: 'Cost of Funds (% ANR)',
    chase: '3.6%',
    amex: '4.3%',
    citi: '3.9%',
    note: 'Chase benefits from huge low-cost consumer checking deposit franchise.',
  },
  {
    metric: 'Net Interest Margin (NII % ANR)',
    chase: '9.8%',
    amex: '6.3%',
    citi: '10.9%',
    note: 'Primary profit engine for open-loop bank issuers.',
  },
  {
    metric: 'Gross Interchange / Discount (% Spend)',
    chase: '2.05%',
    amex: '2.38%',
    citi: '1.95%',
    note: 'Amex closed-loop network captures full merchant discount without issuer-acquirer split.',
  },
  {
    metric: 'Rewards & Cardmember Cost (% Spend)',
    chase: '1.42%',
    amex: '1.35%',
    citi: '1.28%',
    note: 'Accounted as contra-revenue under ASC 606 or rewards expense depending on structure.',
  },
  {
    metric: 'Annual / Card Fees (% ANR)',
    chase: '1.15%',
    amex: '3.10%',
    citi: '0.65%',
    note: 'Amex Platinum/Gold fee moat generates predictable recurring non-credit revenue.',
  },
  {
    metric: 'Net Charge-Off (NCO) Rate',
    chase: '3.25%',
    amex: '2.10%',
    citi: '3.85%',
    note: 'Reflects prime/affluent underwriting skew (Amex) vs broader mass-market co-brand (Citi).',
  },
  {
    metric: 'Revolver Share of ANR',
    chase: '52%',
    amex: '34%',
    citi: '61%',
    note: 'Determines sensitivity to Fed rate cycles and recessionary loss multipliers.',
  },
  {
    metric: 'Pre-Tax RoA (% ANR)',
    chase: '4.1%',
    amex: '4.8%',
    citi: '3.4%',
    note: 'Amex earns higher RoA via fee + discount velocity despite lower NII share.',
  },
];

export interface HistoricalEra {
  id: string;
  period: string;
  title: string;
  penetrationShift: string;
  businessModelShift: string;
  pnlBalanceSheetImpact: string;
  catalyst: string;
}

export const HISTORICAL_ERAS: HistoricalEra[] = [
  {
    id: 'origins',
    period: '1950 – 1999',
    title: 'Origins, National Networks & Risk-Based Pricing',
    penetrationShift: 'Shifted from local T&E charge cards (Diners Club 1950, Amex 1958) and BankAmericard (1958) to mass middle-class US & European household adoption.',
    businessModelShift: 'Marquette National Bank (1978) removed state usury caps, enabling risk-based APR pricing; 1986–1995 securitization (ABS) unlocked off-balance-sheet funding.',
    pnlBalanceSheetImpact: 'Uniform 18%–21% flat APRs gave way to tiered pricing (9.9%–24.9%), intro 0% balance transfers, and early co-brand airline partnerships.',
    catalyst: 'FICO bureau standardization (1989) & automated mail pre-screening scaled prime/near-prime ANR.',
  },
  {
    id: 'gfc',
    period: '2008 – 2012',
    title: '2008 Global Financial Crisis & The CARD Act of 2009',
    penetrationShift: 'Severe credit contraction: ~25% of open US credit lines were cut or closed; subprime origination halted as unemployment hit 10%.',
    businessModelShift: 'CARD Act (2009) banned universal default, retroactive rate hikes on existing balances, double-cycle billing, and capped late/over-limit fees.',
    pnlBalanceSheetImpact: 'Industry NCOs surged to 10.5%–11.0% in 2009–2010; penalty fee revenue dropped >40%, forcing issuers to pivot toward prime transactors & annual-fee rewards.',
    catalyst: 'Basel III capital rules & Fed CCAR stress testing turned card portfolios into capital-intensive balance sheet exposures.',
  },
  {
    id: 'ecommerce',
    period: '2013 – 2019',
    title: 'E-Commerce Explosion, Rewards Competition & Fintech Challengers',
    penetrationShift: 'Emerging market leapfrogging (LatAm/APAC) and millennial mobile banking; Card-Not-Present (CNP) share rose from 18% to >42% of spend.',
    businessModelShift: 'Rewards cost escalated sharply (Chase Sapphire Reserve 2016) while BNPL (Klarna/Affirm) and UK neo-banks unbundled point-of-sale financing.',
    pnlBalanceSheetImpact: 'Rewards contra-revenue compressed net interchange margins to 45–65 bps, making cross-sell & annual fees mandatory for affluent profitability.',
    catalyst: 'EMV chip migration (2015 US) pushed fraudsters from physical POS to digital CNP, sparking real-time ML fraud defenses.',
  },
  {
    id: 'covid',
    period: '2020 – Present',
    title: 'COVID-19 Shock, Digital Acceleration & Regulatory Normalization',
    penetrationShift: 'Contactless tap-to-pay & Apple/Google Pay hit 70%+ adoption in Europe/APAC and >45% in US; India scaled RuPay Credit-on-UPI past 100M+ monthly txns.',
    businessModelShift: '2020–2021 fiscal stimulus pushed US monthly payment rates to record ~44% and compressed revolver ANR, followed by 2022–2025 inflation-driven revolve rebound.',
    pnlBalanceSheetImpact: 'CECL accounting created volatile reserve builds (2020) and releases (2021); higher Fed Funds raised COF from 0.8% to 4.2%+, compressing NIM while CFPB targeted $8 late fee caps.',
    catalyst: 'CFPB Section 1033 Open Banking, TabFormers, and streaming real-time risk decisioning.',
  },
];

export const HISTORICAL_CHART_DATA = [
  { year: '2006', nco: 3.8, paymentRate: 21, revolverShare: 68, cnpShare: 11 },
  { year: '2008', nco: 6.4, paymentRate: 19, revolverShare: 71, cnpShare: 14 },
  { year: '2010', nco: 10.4, paymentRate: 22, revolverShare: 66, cnpShare: 18 },
  { year: '2013', nco: 3.4, paymentRate: 26, revolverShare: 61, cnpShare: 24 },
  { year: '2016', nco: 3.1, paymentRate: 29, revolverShare: 58, cnpShare: 33 },
  { year: '2019', nco: 3.6, paymentRate: 32, revolverShare: 55, cnpShare: 43 },
  { year: '2020', nco: 3.1, paymentRate: 39, revolverShare: 48, cnpShare: 54 },
  { year: '2021', nco: 1.9, paymentRate: 44, revolverShare: 44, cnpShare: 56 },
  { year: '2023', nco: 3.5, paymentRate: 38, revolverShare: 51, cnpShare: 59 },
  { year: '2025', nco: 4.1, paymentRate: 36, revolverShare: 54, cnpShare: 62 },
];

export interface LifecycleStage {
  id: string;
  order: string;
  name: string;
  department: string;
  objective: string;
  keyLevers: string[];
  riskKpis: string[];
  efficiencyKpis: string[];
}

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 'acquisition',
    order: '01',
    name: 'Acquisition (ATL / Digital / Cross-Sell)',
    department: 'Growth Marketing & Partnerships',
    objective: 'Acquire positive-NPV accounts within target risk bands while minimizing Customer Acquisition Cost (CAC).',
    keyLevers: [
      'Existing bank deposit cross-sell (3x lower CAC than paid search)',
      'Pre-screened bureau invitations & affiliate/co-brand funnels',
      'Sub-second soft-pull pre-qualification to eliminate abandonment',
    ],
    riskKpis: ['Approval-to-Booked Rate (%)', 'First-Payment Default (FPD) Vintage %', 'Early Fraud Application Rate (bps)'],
    efficiencyKpis: ['Blended CAC ($ / Booked Account)', 'CAC Payback Period (Months)', 'Channel Conversion Funnel %'],
  },
  {
    id: 'underwriting',
    order: '02',
    name: 'Underwriting & Initial Line Assignment',
    department: 'Credit Policy & Risk Modeling',
    objective: 'Predict 12–24 month default probability (PD) and assign initial credit limit maximizing risk-adjusted CLV.',
    keyLevers: [
      'Bureau + Cash-flow (Open Banking) dual scorecards with WoE/LogReg',
      'Reject inference & Swap-set analysis for thin-file expansion',
      'Dynamic line-sizing curves balancing utilization yield vs CCF exposure',
    ],
    riskKpis: ['Through-the-Door Gini / KS', '12-Month Vintage Bad Rate', 'Undrawn Line Exposure (CCF Risk)'],
    efficiencyKpis: ['Auto-Decision Straight-Through Rate (>92%)', 'Decision Latency (<800ms)', 'Manual Review SLA (<4 hrs)'],
  },
  {
    id: 'engagement',
    order: '03',
    name: 'Engagement & Activation (First 90 Days / Member Since)',
    department: 'Customer Lifecycle & Loyalty',
    objective: 'Convert newly booked cards into habitual top-of-wallet instruments before dormant attrition sets in.',
    keyLevers: [
      'First-90-Days spend bonus thresholds & instant digital wallet provisioning',
      'First-Year milestone nudges (recurring bill-pay setup in Netflix/utilities)',
      '"Member Since" tenure recognition & tiered anniversary perks (Amex/Chase model)',
    ],
    riskKpis: ['Early-Month-on-Book (EMOB) 6-Mo Delinquency', 'Promo-Hunter Churn Post-Bonus (%)'],
    efficiencyKpis: ['30-Day Activation Rate (>78%)', '90-Day Top-of-Wallet Tokenization %', 'Monthly Active Card Rate (MACR)'],
  },
  {
    id: 'portfolio',
    order: '04',
    name: 'Portfolio Management (CLI/CLD & Cross-Sell)',
    department: 'Portfolio Analytics & Pricing',
    objective: 'Grow Share of Wallet and profitable revolve balances while preemptively cutting credit lines on deteriorating accounts.',
    keyLevers: [
      'Behavioral score-driven Credit Line Increases (CLI) on low-risk high-utilizers',
      'Proactive Credit Line Decreases (CLD) before 30 DPD migration',
      'Balance Transfer & Merchant Installment (EMI) cross-sell offers',
    ],
    riskKpis: ['Post-CLI Marginal Loss Rate', 'CLD Undrawn EAD Saved ($M)', 'Risk-Adjusted Margin (RAM % ANR)'],
    efficiencyKpis: ['Share of Wallet (SoW %)', 'Spend Growth per Active Account YoY', 'Offer Take-Up & Incremental Spend Lift'],
  },
  {
    id: 'fraud',
    order: '05',
    name: 'Credit & Fraud Risk Management',
    department: 'Fraud Operations & Decision Science',
    objective: 'Block unauthorized CNP/ATO/synthetic fraud in <50ms while minimizing false declines on legitimate high-spend cardholders.',
    keyLevers: [
      'Streaming velocity, device fingerprint & GraphSAGE mule-ring features',
      'Step-up 3DS2 biometric challenges for borderline risk scores',
      'Real-time dynamic CVV & virtual card merchant locking',
    ],
    riskKpis: ['Fraud Basis Points (bps of Gross Spend)', 'Dollar-Weighted Fraud Detection Rate', 'Account Takeover (ATO) Loss'],
    efficiencyKpis: ['False Positive Ratio (Legit Declines : Fraud)', 'Auth Scoring Latency (<35ms P99)', 'Dispute Chargeback Recovery %'],
  },
  {
    id: 'retention',
    order: '06',
    name: 'Retention & Attrition (Voluntary vs Involuntary)',
    department: 'Retention & Loyalty Desk',
    objective: 'Distinguish high-CLV voluntary flight risk from involuntary risk-closures or dormant account purge.',
    keyLevers: [
      'Churn propensity scoring prior to annual fee posting month',
      'Segmented retention offers (spend-conditioned points vs fee waiver)',
      'Automated card-on-file updater on expired/reissued PANs (cuts involuntary churn)',
    ],
    riskKpis: ['Involuntary Risk-Closure % ANR', 'Post-Retention Save Default Rate'],
    efficiencyKpis: ['Annualized Voluntary Attrition (<7%)', 'Retention Offer ROI / Incremental NPV', 'Card-on-File Updater Continuity %'],
  },
  {
    id: 'collections',
    order: '07',
    name: 'Collections & Recovery',
    department: 'Collections & Loss Mitigation',
    objective: 'Maximize net present value of recoveries across 1–180 DPD while adhering strictly to FDCPA/TCPA compliance.',
    keyLevers: [
      'Survival / Cure-Rate models routing self-cure accounts to low-cost digital nudges',
      'Restructuring & hardship APR workouts for mid-stage 60–90 DPD',
      'Post-charge-off agency placement vs forward-flow debt sale optimization',
    ],
    riskKpis: ['Roll Rate (Current->30, 30->60, 60->90 DPD)', 'Net Charge-Off (NCO) % ANR', 'Recovery Rate (% of Gross Charge-Off)'],
    efficiencyKpis: ['Right-Party Contact (RPC) Rate', 'Promise-to-Pay (PTP) Kept Rate', 'Cost-to-Collect (% of Dollars Recovered)'],
  },
];

export interface RegulatoryCheckItem {
  id: string;
  pillar: 'SR 11-7 & Governance' | 'Data & Feature Engineering' | 'Fair Lending (ECOA / Reg B)' | 'Basel / IFRS 9 / CECL' | 'Ongoing Monitoring';
  requirement: string;
  evidenceStandard: string;
  criticality: 'Mandatory' | 'High';
}

export const REGULATORY_CHECKLIST: RegulatoryCheckItem[] = [
  {
    id: 'reg-1',
    pillar: 'Data & Feature Engineering',
    requirement: 'Strict Point-in-Time (PIT) data snapshots with zero future-target leakage across bureau, statement, and payment tables.',
    evidenceStandard: 'Timestamp lineage audit proving every feature value existed prior to observation date T0.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-2',
    pillar: 'Data & Feature Engineering',
    requirement: 'Out-of-Time (OOT) and Out-of-Universe validation splits across distinct economic vintages (no random K-fold on panel data).',
    evidenceStandard: 'Vintage-level KS/Gini stability report across at least 12–24 months of holdout cohorts.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-3',
    pillar: 'Data & Feature Engineering',
    requirement: 'Explicit handling of bureau thin-file / missing semantics and Reject Inference documentation for through-the-door bias.',
    evidenceStandard: 'Separate WoE missing bin analysis + sensitivity test comparing booked-only vs augmented reject-inferred models.',
    criticality: 'High',
  },
  {
    id: 'reg-4',
    pillar: 'Fair Lending (ECOA / Reg B)',
    requirement: 'Exclusion of prohibited attributes (race, gender, age, national origin, marital status) and Disparate Impact / proxy testing (BISG).',
    evidenceStandard: 'Adverse Impact Ratio (AIR >= 0.80) & Standardized Mean Difference audit across protected classes.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-5',
    pillar: 'Fair Lending (ECOA / Reg B)',
    requirement: 'Deterministic, accurate, principal Adverse Action Reason Codes for every credit decline or adverse pricing decision.',
    evidenceStandard: 'Monotonic WoE / constrained SHAP feature attribution mapping cleanly to CFPB/Reg B standardized reason phrases.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-6',
    pillar: 'Basel / IFRS 9 / CECL',
    requirement: 'Empirical Credit Conversion Factor (CCF) calibration on undrawn revolving limits (EAD = Balance + CCF × Undrawn).',
    evidenceStandard: '12-month pre-default drawdown cohort study stratified by utilization band and account tenure.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-7',
    pillar: 'Basel / IFRS 9 / CECL',
    requirement: 'Macroeconomic scenario conditioning and SICR (Stage 1 -> Stage 2) lifetime PD migration thresholds validated.',
    evidenceStandard: 'Backtest comparing predicted vs realized ECL across Base, Upside, and Severely Adverse Fed/CCAR paths.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-8',
    pillar: 'SR 11-7 & Governance',
    requirement: 'Independent Second-Line Model Risk Management (MRM) validation, conceptual soundness memo, and challenger benchmark.',
    evidenceStandard: 'Signed MRM Validation Report comparing production GBDT/LogReg against a simple linear challenger.',
    criticality: 'Mandatory',
  },
  {
    id: 'reg-9',
    pillar: 'Ongoing Monitoring',
    requirement: 'Automated monthly/quarterly Population Stability Index (PSI < 0.10 Green, 0.10–0.25 Amber, > 0.25 Red) & Calibration tracking.',
    evidenceStandard: 'Live monitoring runbook defining escalation SLA, champion-challenger shadow deployment, and recalibration triggers.',
    criticality: 'Mandatory',
  },
];
