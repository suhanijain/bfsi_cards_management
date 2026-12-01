# CardQuant — Credit Card Lifecycle & Risk Modeling Workbench

Production-grade Python pipelines covering the full credit card risk and monetization lifecycle (Underwriting, IFRS 9 ECL/CCF, Collections & Portfolio Sale, Real-Time Auth Fraud, SoW/CLV Retention, SR 11-7 PSI/CSI Monitoring, TabFormer Sequences, GraphSAGE Mule Rings, Guardrailed LLM Messaging, Line & Shadow OTL, K-Means Segmentation, Visa CE 3.0 Dispute ROI, and Open Banking Account Aggregator / CFPB 1033 Underwriting).

## System Design & Modeling Standards

Every pipeline module follows uniform production engineering conventions:

1. **System Constants & Typed Config (`UPPER_SNAKE_CASE` + `@dataclass`)**  
   All required inputs, hyperparameters, PDO calibration constants (`PDO_BASE_SCORE`, `PDO_BASE_ODDS`, `PDO_STEP_POINTS`), and deterministic policy safety-net cutoffs (`MIN_BUREAU_FLOOR`, `MAX_DTI_CAP`, `ACQ_FRAUD_CUTOFF`) are declared at module top in `UPPER_SNAKE_CASE` and encapsulated inside a frozen `PipelineConfig`.
2. **8-Stage Statistical / ML Modeling Workflow**  
   - **Data Ingestion / Simulation (`generate_dataset`)**: Synthetic Indian cardholder cohorts (`Faker("en_IN")`) or custom user-supplied `pd.DataFrame`.
   - **EDA & Quality Gate (`run_eda_checks`)**: Schema verification, missingness audit, quantile bounds, and class balance checks.
   - **Out-of-Time / Stratified Split (`split_dataset`)**: Leak-free scaling fit exclusively on development/training splits.
   - **Modular Model Classes & Functions**: Pure `torch.Tensor` operations inside all PyTorch `nn.Module` architectures (no `numpy` mixing inside PyTorch tensor pipelines), plus native `tabformer` (`TabFormerConfig`, `TabFormerGPT2`) for sequence transformers and `scikit-learn` for WoE LogReg / K-Means / Isolation Forest.
   - **PDO Calibration & Policy Safety Nets (`calibrate_pdo_scores`, `apply_policy_rules`)**: Points-to-Double-the-Odds front-end score mapping paired with deterministic policy guardrails.
   - **Experiment Tracking (`mlflow`)**: Reproducible logging of `PipelineConfig` parameters and validation metrics via `mlflow.start_run()`.
   - **Custom Inference Entrypoint (`score_custom_records` / `run_pipeline`)**: Import any module and pass custom `pd.DataFrame` records directly.
   - **Unit Test Suite (`pytest`)**: Embedded `test_*` functions verifying data schema, tensor shapes, PDO score bounds, and policy cutoffs.

## Local Setup & Replication

```bash
# 1. Create and activate virtual environment (Python 3.11 - 3.14)
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# 2. Install binary-wheel-compatible dependencies (avoids gfortran source builds)
pip install --upgrade pip wheel
pip install --prefer-binary -r requirements.txt

# 3. Run the top-level orchestrator (custom PipelineConfig, DataFrame ingestion, CreditScoreNet injection & scoring)
python main.py

# 4. Or dispatch any module in src/ through main.py (or run src/<module>.py directly)
python main.py --list
python main.py --module underwriting_woe_logreg
python src/underwriting_woe_logreg.py

# 5. Run PyTest unit tests
pytest main.py src/underwriting_woe_logreg.py -v

# 6. Verify PyLint compliance and Black formatting (line length <= 88)
pylint main.py src/underwriting_woe_logreg.py
black --check main.py src/underwriting_woe_logreg.py

# Or use the root Makefile targets directly:
make install
make run
make run-module MODULE=portfolio_ecl_ccf
make check
```

## Deploying to Render (Static Site)

CardQuant runs Python inside the browser via Pyodide WebAssembly, so Render only needs to build the Vite frontend (do not use `pip install -r requirements.txt` as the Render build command):

- **Blueprint**: Uses `render.yaml` automatically if connected as a Blueprint.
- **Manual Static Site Settings**:
  - **Build Command**: `npm install && npm run build`
  - **Publish Directory**: `dist` (or `build`, mirrored automatically by `vite.config.ts`)

## Available Pipeline Modules (`src/`)

| # | Module ID | Modeling Domain & Key Packages |
|---|-----------|-------------------------------|
| 01 | `underwriting_woe_logreg` | WoE LogReg + PyTorch `CreditScoreNet`, PDO Score & Policy Safety Nets |
| 02 | `portfolio_ecl_ccf` | PyTorch `CCFNet` (`torch.Tensor`) + IFRS 9 Stage 1/2/3 Reserve Shock |
| 03 | `collections_survival` | PyTorch `CureHazardNet`, PDO Cure Score & 4-Variant Routing / Sale NPV |
| 04 | `fraud_realtime_anomaly` | PyTorch `FraudAutoencoder` + Weighted `FraudMLP` + Isolation Forest |
| 05 | `sow_churn_clv` | PyTorch `MultiTaskRetentionNet`, Retention PDO & 60-Month CLV |
| 06 | `monitoring_psi_drift` | Quarterly PSI, Bureau CSI Drift, KS Decay & Frozen Scorecard Governance |
| 07 | `tabformer_sequence` | Real `tabformer` (`TabFormerConfig`, `TabFormerGPT2`) Causal Attention |
| 08 | `graphsage_fraud_ring` | Pure `torch.Tensor` Bipartite GraphSAGE 2-Hop Mule Ring Detector |
| 09 | `llm_compliant_comms` | Zero-PII Masking Gateway + Deterministic RBI/FDCPA Compliance Audit |
| 10 | `line_shadow_segmentation` | Multi-Head `LineAndShadowNet` + Profitability × Spend Offer Matrix |
| 11 | `kmeans_segmentation` | Silhouette k-Selection, K-Means Clustering & Automated Segment Naming |
| 12 | `dispute_chargeback_roi` | Visa CE 3.0 `RepresentmentWinNet`, PDO Win Score & RDR vs Fight EV |
| 13 | `open_banking_upi_credit` | Account Aggregator / CFPB 1033 Thin-File Cash-Flow vs Bureau Lift |
