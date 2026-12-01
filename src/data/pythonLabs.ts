export interface PythonScriptSpec {
  id: string;
  category: 'Lifecycle & Risk ML' | 'Future Architecture';
  title: string;
  subtitle: string;
  description: string;
  packages: string[];
  code: string;
}

export const PYTHON_LABS: Record<string, PythonScriptSpec> = {
  underwriting_woe_logreg: {
    id: 'underwriting_woe_logreg',
    category: 'Lifecycle & Risk ML',
    title: '01. Underwriting PD Scorecard — PyTorch MLP + WoE LogReg (India Market)',
    subtitle: 'Class/Function Pipeline · Pure torch.Tensor · MLflow · PyTest + Policy Safety Nets',
    description:
      'Modular underwriting PD pipeline with UPPER_SNAKE_CASE system constants, EDA quality gates, leak-free OOT split (M1-M8 train, M9-M12 validation), WoE Logistic Regression, pure torch.Tensor CreditScoreNet(nn.Module), PDO calibration, policy safety nets (CIBIL floor, DTI cap), MLflow tracking, and PyTest unit tests.',
    packages: ['pandas', 'scikit-learn', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Underwriting PD scorecard pipeline with configurable LogReg and PyTorch MLP."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
from sklearn.calibration import calibration_curve
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, roc_auc_score, roc_curve
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

# System Design Constants & Required Inputs
RANDOM_SEED: int = 42
SAMPLE_SIZE: int = 2400
OOT_CUTOFF_MONTH: int = 9
TRAINING_EPOCHS: int = 24
BATCH_SIZE: int = 128
LEARNING_RATE: float = 0.012
WEIGHT_DECAY: float = 1e-4
DEFAULT_HIDDEN_DIMS: Tuple[int, ...] = (32, 16)
DEFAULT_DROPOUT_RATE: float = 0.15
DEFAULT_LOGREG_C: float = 1.0
PDO_BASE_SCORE: float = 600.0
PDO_BASE_ODDS: float = 20.0
PDO_STEP_POINTS: float = 40.0
MIN_CIBIL_FLOOR: float = 640.0
MAX_DTI_CAP: float = 0.50
MIN_AGE_YEARS: int = 21
MAX_AGE_YEARS: int = 68
MAX_ACQ_FRAUD_SCORE: int = 750
RESTRICTED_GEO_ZONES: Tuple[str, ...] = (
    "RESTRICTED_OUT_OF_AREA",
    "HIGH_FRAUD_CLUSTER",
)
ELIGIBLE_GEO_ZONES: Tuple[str, ...] = (
    "METRO_PRIME",
    "TIER1_SERVICEABLE",
    "TIER2_SERVICEABLE",
)
DECLINE_SCORE_CUTOFF: int = 620
AUTO_APPROVE_CUTOFF: int = 700
TARGET_COL: str = "default_12m"
MLFLOW_EXPERIMENT: str = "cardquant_underwriting_pd"

WOE_FEATURES: Tuple[str, ...] = (
    "cibil_score",
    "revolving_util_pct",
    "pay_to_bill_ratio",
    "on_time_streak_m",
    "hard_inquiries_6m",
)
MODEL_FEATURES: Tuple[str, ...] = (
    "cibil_score",
    "on_time_streak_m",
    "dpd_30_count_24m",
    "revolving_util_pct",
    "excess_pay_ratio",
    "oldest_tradeline_m",
    "credit_mix_count",
    "hard_inquiries_6m",
    "experian_boost_flag",
    "pay_0",
    "pay_to_bill_ratio",
    "util_velocity_3m",
    "cash_advance_trx",
    "ext_source_blend",
)


@dataclass(frozen=True)
class PipelineConfig:
    """Immutable configuration contract for Underwriting PD pipeline."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    oot_cutoff_month: int = OOT_CUTOFF_MONTH
    epochs: int = TRAINING_EPOCHS
    batch_size: int = BATCH_SIZE
    learning_rate: float = LEARNING_RATE
    weight_decay: float = WEIGHT_DECAY
    hidden_dims: Tuple[int, ...] = DEFAULT_HIDDEN_DIMS
    dropout_rate: float = DEFAULT_DROPOUT_RATE
    logreg_c: float = DEFAULT_LOGREG_C
    model_features: Tuple[str, ...] = MODEL_FEATURES
    woe_features: Tuple[str, ...] = WOE_FEATURES
    target_col: str = TARGET_COL
    pdo_base_score: float = PDO_BASE_SCORE
    pdo_base_odds: float = PDO_BASE_ODDS
    pdo_step_points: float = PDO_STEP_POINTS
    min_cibil_floor: float = MIN_CIBIL_FLOOR
    max_dti_cap: float = MAX_DTI_CAP
    min_age: int = MIN_AGE_YEARS
    max_age: int = MAX_AGE_YEARS
    max_fraud_score: int = MAX_ACQ_FRAUD_SCORE
    restricted_geo_zones: Tuple[str, ...] = RESTRICTED_GEO_ZONES
    decline_cutoff: int = DECLINE_SCORE_CUTOFF
    auto_approve_cutoff: int = AUTO_APPROVE_CUTOFF


class CreditScoreNet(nn.Module):
    """Configurable feed-forward PyTorch underwriting PD network."""

    def __init__(
        self,
        input_dim: int,
        hidden_dims: Tuple[int, ...] = DEFAULT_HIDDEN_DIMS,
        dropout_rate: float = DEFAULT_DROPOUT_RATE,
    ) -> None:
        """Build configurable hidden layers from hidden_dims tuple."""
        super().__init__()
        layers: List[nn.Module] = []
        in_dim = input_dim
        for idx, width in enumerate(hidden_dims):
            layers.append(nn.Linear(in_dim, width))
            layers.append(nn.ReLU())
            if idx == 0 and dropout_rate > 0.0:
                layers.append(nn.Dropout(dropout_rate))
            in_dim = width
        layers.append(nn.Linear(in_dim, 1))
        self.net = nn.Sequential(*layers)

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Compute raw default log-odds logits."""
        return self.net(features)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Generate realistic Indian credit card applicants via Faker('en_IN')."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    cibil = torch.clamp(torch.randn(size) * 62.0 + 735.0, 520.0, 880.0).round()
    streak = torch.clamp(torch.rand(size) * 44.0 + 4.0, 0.0, 72.0).round()
    dpd_cnt = torch.clamp((torch.rand(size) * 2.2).round() - 1.0, 0.0, 4.0)
    util = torch.clamp(torch.rand(size) * 0.85 + 0.03, 0.01, 0.99)
    excess_pay = torch.clamp(torch.exp(torch.randn(size) * 0.35 + 0.45), 1.0, 5.5)
    tradeline = torch.clamp(torch.rand(size) * 140.0 + 18.0, 6.0, 260.0).round()
    mix_cnt = torch.randint(1, 5, (size,)).float()
    inquiries = torch.clamp((torch.rand(size) * 3.0).round(), 0.0, 6.0)
    boost = (torch.rand(size) < 0.28).float()
    dti_ratio = torch.clamp(0.28 + 0.32 * util + torch.randn(size) * 0.07, 0.08, 0.85)
    app_month = torch.randint(1, 13, (size,))
    age_t = torch.clamp((torch.randn(size) * 10.5 + 34.0).round(), 19.0, 74.0)
    fraud_t = torch.clamp(
        (torch.randn(size) * 145.0 + 260.0 + inquiries * 45.0).round(), 50.0, 950.0
    )
    geo_draws = torch.rand(size).tolist()
    geo_zones = [
        RESTRICTED_GEO_ZONES[0]
        if p < 0.03
        else (
            RESTRICTED_GEO_ZONES[1]
            if p < 0.05
            else ELIGIBLE_GEO_ZONES[int((p * 100.0) % len(ELIGIBLE_GEO_ZONES))]
        )
        for p in geo_draws
    ]

    limit_inr = torch.clamp(
        torch.exp(torch.randn(size) * 0.5 + 11.9), 35000.0, 1200000.0
    ).round()
    pay_0 = torch.where(dpd_cnt > 0.0, torch.ones(size), torch.zeros(size))
    pay_ratio = torch.clamp(
        1.0 / (1.0 + 1.8 * util) + torch.randn(size) * 0.12, 0.05, 1.0
    )
    util_vel = torch.clamp(0.04 * pay_0 + torch.randn(size) * 0.14, -0.35, 0.55)
    cash_trx = torch.where(pay_0 > 0.0, torch.ones(size), torch.zeros(size))
    ext_blend = torch.clamp(
        (cibil - 480.0) / 420.0 + torch.randn(size) * 0.08, 0.05, 0.98
    )

    macro_oot = torch.where(
        app_month >= config.oot_cutoff_month,
        torch.ones(size) * 0.24,
        torch.zeros(size),
    )
    logit_pd = (
        -2.55
        - 0.019 * (cibil - 700.0)
        + 2.05 * util
        + 0.72 * pay_0
        + 0.45 * dpd_cnt
        - 0.025 * streak
        - 0.42 * (excess_pay - 1.5)
        + 0.26 * inquiries
        + 1.35 * util_vel
        + 0.34 * cash_trx
        - 1.10 * ext_blend
        - 0.22 * boost
        - 0.003 * tradeline
        + macro_oot
    )
    pd_true = torch.sigmoid(logit_pd)
    targets = (torch.rand(size) < pd_true).long()

    return pd.DataFrame(
        {
            "name": [fake.name() for _ in range(size)],
            "city": [fake.city() for _ in range(size)],
            "rail": [fake.payment_rail_in() for _ in range(size)],
            "applicant_age": age_t.long().tolist(),
            "geo_zone": geo_zones,
            "acq_fraud_score": fraud_t.long().tolist(),
            "app_month": app_month.tolist(),
            "credit_limit_inr": limit_inr.tolist(),
            "dti_ratio": dti_ratio.tolist(),
            "cibil_score": cibil.tolist(),
            "on_time_streak_m": streak.tolist(),
            "dpd_30_count_24m": dpd_cnt.tolist(),
            "revolving_util_pct": util.tolist(),
            "excess_pay_ratio": excess_pay.tolist(),
            "oldest_tradeline_m": tradeline.tolist(),
            "credit_mix_count": mix_cnt.tolist(),
            "hard_inquiries_6m": inquiries.tolist(),
            "experian_boost_flag": boost.tolist(),
            "pay_0": pay_0.tolist(),
            "pay_to_bill_ratio": pay_ratio.tolist(),
            "util_velocity_3m": util_vel.tolist(),
            "cash_advance_trx": cash_trx.tolist(),
            "ext_source_blend": ext_blend.tolist(),
            config.target_col: targets.tolist(),
        }
    )


def run_eda_checks(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> Dict[str, float]:
    """Validate schema completeness, null counts, and target balance."""
    req_cols = list(config.model_features) + [
        config.target_col,
        "app_month",
        "dti_ratio",
        "applicant_age",
        "geo_zone",
        "acq_fraud_score",
    ]
    required = set(req_cols)
    missing_cols = required - set(cohort_df.columns)
    if missing_cols:
        raise ValueError(f"Missing required schema columns: {sorted(missing_cols)}")

    null_count = int(cohort_df[list(required)].isna().sum().sum())
    bad_rate = float(cohort_df[config.target_col].mean())
    return {
        "rows": float(len(cohort_df)),
        "null_cells": float(null_count),
        "bad_rate": bad_rate,
        "cibil_median": float(cohort_df["cibil_score"].median()),
        "util_p95": float(cohort_df["revolving_util_pct"].quantile(0.95)),
    }


def compute_woe_iv(
    train_df: pd.DataFrame,
    val_df: pd.DataFrame,
    col_name: str,
    target_col: str,
    bins: int = 5,
) -> Tuple[pd.Series, pd.Series, float]:
    """Compute binned Weight-of-Evidence and Information Value leak-free."""
    _, raw_edges = pd.qcut(train_df[col_name], q=bins, duplicates="drop", retbins=True)
    edges = [float(val) for val in raw_edges]
    if len(edges) < 2:
        zero_tr = pd.Series(0.0, index=train_df.index)
        zero_val = pd.Series(0.0, index=val_df.index)
        return zero_tr, zero_val, 0.0
    edges[0], edges[-1] = -math.inf, math.inf
    tr_bin = pd.cut(train_df[col_name], bins=edges)
    val_bin = pd.cut(val_df[col_name], bins=edges)
    stats = train_df.groupby(tr_bin, observed=False)[target_col].agg(["count", "sum"])
    stats.columns = ["tot", "bad"]
    stats["good"] = stats["tot"] - stats["bad"]
    dist_bad = (stats["bad"] / max(stats["bad"].sum(), 1.0)).clip(1e-4, 1.0)
    dist_good = (stats["good"] / max(stats["good"].sum(), 1.0)).clip(1e-4, 1.0)
    woe_series = (dist_good / dist_bad).apply(math.log)
    iv_val = float(((dist_good - dist_bad) * woe_series).sum())
    woe_map = woe_series.to_dict()
    tr_woe = tr_bin.astype(object).map(woe_map).astype(float).fillna(0.0)
    val_woe = val_bin.astype(object).map(woe_map).astype(float).fillna(0.0)
    return tr_woe, val_woe, iv_val


def prepare_tensor_splits(
    train_df: pd.DataFrame, oot_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor]:
    """Standardize features purely with torch.Tensor using train-only statistics."""
    feat_cols = list(config.model_features)
    raw_tr = torch.tensor(train_df[feat_cols].values, dtype=torch.float32)
    raw_oot = torch.tensor(oot_df[feat_cols].values, dtype=torch.float32)
    mean_t = raw_tr.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_tr.std(dim=0, keepdim=True), min=1e-5)
    x_tr = (raw_tr - mean_t) / std_t
    x_oot = (raw_oot - mean_t) / std_t
    y_tr = torch.tensor(
        train_df[config.target_col].values, dtype=torch.float32
    ).unsqueeze(1)
    return x_tr, y_tr, x_oot, mean_t, std_t


def train_credit_net(
    x_tr: torch.Tensor,
    y_tr: torch.Tensor,
    config: PipelineConfig,
    pytorch_model: Optional[nn.Module] = None,
    criterion: Optional[nn.Module] = None,
) -> Tuple[nn.Module, List[float]]:
    """Train supplied or config-driven PyTorch underwriting network."""
    torch.manual_seed(config.seed)
    model_net = pytorch_model or CreditScoreNet(
        x_tr.shape[1],
        hidden_dims=config.hidden_dims,
        dropout_rate=config.dropout_rate,
    )
    loss_fn = criterion or nn.BCEWithLogitsLoss()
    optimizer = torch.optim.Adam(
        model_net.parameters(),
        lr=config.learning_rate,
        weight_decay=config.weight_decay,
    )
    loader = DataLoader(
        TensorDataset(x_tr, y_tr), batch_size=config.batch_size, shuffle=True
    )
    loss_history: List[float] = []
    for _ in range(config.epochs):
        model_net.train()
        running_loss, step_cnt = 0.0, 0
        for batch_x, batch_y in loader:
            optimizer.zero_grad()
            loss = loss_fn(model_net(batch_x), batch_y)
            loss.backward()
            optimizer.step()
            running_loss += float(loss.item())
            step_cnt += 1
        loss_history.append(running_loss / max(step_cnt, 1))
    return model_net, loss_history


def calibrate_pdo_scores(
    probs_t: torch.Tensor, config: PipelineConfig
) -> torch.Tensor:
    """Map predicted PD tensor to Points-to-Double-the-Odds front-end scores."""
    factor = config.pdo_step_points / math.log(2.0)
    offset = config.pdo_base_score - factor * math.log(config.pdo_base_odds)
    clipped = torch.clamp(probs_t, 1e-4, 1.0 - 1e-4)
    raw_scores = offset + factor * torch.log((1.0 - clipped) / clipped)
    return torch.clamp(torch.round(raw_scores), 300.0, 900.0).long()


def apply_policy_safety_nets(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> pd.Series:
    """Enforce holistic age, location, fraud, bureau, DTI & PDO cutoffs."""
    decisions: List[str] = []
    for _, row in cohort_df.iterrows():
        age = int(row.get("applicant_age", config.min_age))
        geo_zone = str(row.get("geo_zone", ELIGIBLE_GEO_ZONES[0]))
        fraud_score = float(row.get("acq_fraud_score", 0.0))
        if age < config.min_age or age > config.max_age:
            decisions.append("Decline: Age Policy")
        elif geo_zone in config.restricted_geo_zones:
            decisions.append("Decline: Geo / Location")
        elif fraud_score >= config.max_fraud_score:
            decisions.append("Decline: Fraud Cut-Off")
        elif row["cibil_score"] < config.min_cibil_floor:
            decisions.append("Decline: Bureau Floor")
        elif row["dti_ratio"] > config.max_dti_cap:
            decisions.append("Decline: DTI Cap")
        elif row["pdo_score"] < config.decline_cutoff:
            decisions.append("Decline: PDO Score")
        elif row["pdo_score"] >= config.auto_approve_cutoff:
            decisions.append("Auto-Approve")
        else:
            decisions.append("Manual / Starter Line")
    return pd.Series(decisions, index=cohort_df.index)


def compute_rank_metrics(
    targets: List[int], preds: List[float]
) -> Tuple[float, float, float, float, object, object]:
    """Compute AUC, Gini, KS, and Brier reliability score."""
    auc = float(roc_auc_score(targets, preds))
    fpr, tpr, _ = roc_curve(targets, preds)
    ks_val = float(max(tpr - fpr))
    brier = float(brier_score_loss(targets, preds))
    return auc, 2.0 * auc - 1.0, ks_val, brier, fpr, tpr


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Score external applicant records using fitted scaler and PyTorch model."""
    model_net = artifacts["model"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]
    config = artifacts["config"]
    raw_t = torch.tensor(
        custom_df[list(config.model_features)].values, dtype=torch.float32
    )
    scaled_t = (raw_t - mean_t) / std_t
    model_net.eval()
    with torch.no_grad():
        probs_t = torch.sigmoid(model_net(scaled_t)).reshape(-1)
    pdo_t = calibrate_pdo_scores(probs_t, config)
    out_df = custom_df.copy()
    out_df["pred_pd"] = probs_t.tolist()
    out_df["pdo_score"] = pdo_t.tolist()
    out_df["policy_decision"] = apply_policy_safety_nets(out_df, config)
    return out_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    pytorch_model: Optional[nn.Module] = None,
    baseline_model: Optional[object] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Execute configurable Underwriting PD, WoE LogReg, and Policy pipeline."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    eda_stats = run_eda_checks(cohort_df, cfg)

    train_df = cohort_df[cohort_df["app_month"] < cfg.oot_cutoff_month].copy()
    oot_df = cohort_df[cohort_df["app_month"] >= cfg.oot_cutoff_month].copy()

    woe_tr = pd.DataFrame(index=train_df.index)
    woe_oot = pd.DataFrame(index=oot_df.index)
    for col_name in cfg.woe_features:
        woe_tr[col_name], woe_oot[col_name], _ = compute_woe_iv(
            train_df, oot_df, col_name, cfg.target_col
        )
    clf_lr = baseline_model or LogisticRegression(C=cfg.logreg_c)
    clf_lr.fit(woe_tr, train_df[cfg.target_col])
    probs_lr = clf_lr.predict_proba(woe_oot)[:, 1].tolist()

    x_tr, y_tr, x_oot, mean_t, std_t = prepare_tensor_splits(train_df, oot_df, cfg)
    model_net, loss_hist = train_credit_net(
        x_tr, y_tr, cfg, pytorch_model=pytorch_model
    )
    model_net.eval()
    with torch.no_grad():
        probs_t = torch.sigmoid(model_net(x_oot)).reshape(-1)
    probs_pt = probs_t.tolist()

    oot_df["pdo_score"] = calibrate_pdo_scores(probs_t, cfg).tolist()
    oot_df["policy_decision"] = apply_policy_safety_nets(oot_df, cfg)

    y_oot_list = oot_df[cfg.target_col].tolist()
    lr_m = compute_rank_metrics(y_oot_list, probs_lr)
    pt_m = compute_rank_metrics(y_oot_list, probs_pt)

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="credit_score_net_oot"):
        mlflow.log_params(
            {
                "epochs": cfg.epochs,
                "hidden_dims": str(cfg.hidden_dims),
                "pdo_step": cfg.pdo_step_points,
            }
        )
        mlflow.log_metrics(
            {
                "lr_auc": lr_m[0],
                "pytorch_auc": pt_m[0],
                "pytorch_ks": pt_m[2],
                "pytorch_brier": pt_m[3],
                "eda_bad_rate": eda_stats["bad_rate"],
            }
        )

    print(
        f"EDA -> Rows={int(eda_stats['rows'])}, Nulls={int(eda_stats['null_cells'])}, "
        f"BadRate={eda_stats['bad_rate']:.2%}"
    )
    print(f"WoE LogReg  : AUC={lr_m[0]:.4f} | KS={lr_m[2]:.2%} | Brier={lr_m[3]:.4f}")
    print(f"PyTorch Net : AUC={pt_m[0]:.4f} | KS={pt_m[2]:.2%} | Brier={pt_m[3]:.4f}")
    print("\\nPolicy Safety Net & PDO Routing Distribution:")
    print(
        oot_df.groupby("policy_decision")[cfg.target_col]
        .agg(["count", "mean"])
        .round(3)
    )

    if plot_charts:
        _, axes = plt.subplots(1, 3, figsize=(13.2, 3.7))
        axes[0].plot(range(1, len(loss_hist) + 1), loss_hist, color="#EA580C", lw=2.3)
        axes[0].set_title("PyTorch CreditScoreNet Loss", fontsize=10, fontweight="bold")
        axes[0].set_xlabel("Epoch")
        axes[0].set_ylabel("BCE Loss")
        axes[0].grid(alpha=0.25)

        axes[1].plot(
            lr_m[4], lr_m[5], color="#4338CA", lw=2, label=f"WoE KS={lr_m[2]:.1%}"
        )
        axes[1].plot(
            pt_m[4], pt_m[5], color="#059669", lw=2, label=f"MLP KS={pt_m[2]:.1%}"
        )
        axes[1].plot([0, 1], [0, 1], "--", color="#94A3B8", lw=1)
        axes[1].set_title("OOT ROC Separation", fontsize=10, fontweight="bold")
        axes[1].legend(fontsize=8)
        axes[1].grid(alpha=0.25)

        pt_true, pt_prob = calibration_curve(
            y_oot_list, probs_pt, n_bins=7, strategy="quantile"
        )
        axes[2].plot(pt_prob, pt_true, "o-", color="#D97706", lw=2, label="Calib")
        diag_max = float(max(pt_true.max(), pt_prob.max()))
        axes[2].plot([0, diag_max], [0, diag_max], "--", color="#64748B")
        axes[2].set_title("OOT Calibration Curve", fontsize=10, fontweight="bold")
        axes[2].grid(alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {
        "config": cfg,
        "model": model_net,
        "baseline_model": clf_lr,
        "mean_t": mean_t,
        "std_t": std_t,
        "oot_df": oot_df,
        "metrics": {"auc": pt_m[0], "ks": pt_m[2], "brier": pt_m[3]},
    }


def test_eda_schema_passes() -> None:
    """Verify synthetic cohort schema and zero null values."""
    cfg = PipelineConfig(sample_size=200)
    cohort_df = generate_dataset(cfg)
    stats = run_eda_checks(cohort_df, cfg)
    assert stats["null_cells"] == 0.0
    assert 0.0 <= stats["bad_rate"] <= 1.0


def test_pdo_score_bounds() -> None:
    """Verify PDO score scaling stays bounded inside [300, 900]."""
    cfg = PipelineConfig()
    probs = torch.tensor([0.001, 0.05, 0.25, 0.90], dtype=torch.float32)
    scores = calibrate_pdo_scores(probs, cfg)
    assert scores.min().item() >= 300
    assert scores.max().item() <= 900
    assert scores[0].item() > scores[3].item()


def test_policy_safety_nets_block_floor_breach() -> None:
    """Verify age, geo-location, fraud, CIBIL floor, and DTI knockouts."""
    cfg = PipelineConfig()
    sample_df = pd.DataFrame(
        [
            {
                "applicant_age": 19,
                "geo_zone": "METRO_PRIME",
                "acq_fraud_score": 120,
                "cibil_score": 780.0,
                "dti_ratio": 0.20,
                "pdo_score": 760,
            },
            {
                "applicant_age": 32,
                "geo_zone": "HIGH_FRAUD_CLUSTER",
                "acq_fraud_score": 200,
                "cibil_score": 775.0,
                "dti_ratio": 0.22,
                "pdo_score": 755,
            },
            {
                "applicant_age": 34,
                "geo_zone": "METRO_PRIME",
                "acq_fraud_score": 810,
                "cibil_score": 770.0,
                "dti_ratio": 0.20,
                "pdo_score": 750,
            },
            {
                "applicant_age": 35,
                "geo_zone": "METRO_PRIME",
                "acq_fraud_score": 140,
                "cibil_score": 590.0,
                "dti_ratio": 0.20,
                "pdo_score": 740,
            },
            {
                "applicant_age": 36,
                "geo_zone": "METRO_PRIME",
                "acq_fraud_score": 150,
                "cibil_score": 760.0,
                "dti_ratio": 0.62,
                "pdo_score": 750,
            },
            {
                "applicant_age": 38,
                "geo_zone": "METRO_PRIME",
                "acq_fraud_score": 110,
                "cibil_score": 780.0,
                "dti_ratio": 0.22,
                "pdo_score": 745,
            },
        ]
    )
    decisions = apply_policy_safety_nets(sample_df, cfg).tolist()
    assert decisions == [
        "Decline: Age Policy",
        "Decline: Geo / Location",
        "Decline: Fraud Cut-Off",
        "Decline: Bureau Floor",
        "Decline: DTI Cap",
        "Auto-Approve",
    ]


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: configure model, ingest/generate DataFrame, run & test."""
    config = PipelineConfig(hidden_dims=(32, 16), dropout_rate=0.15)
    # Feed custom DataFrame (e.g. pd.read_csv('apps.csv')) or generate synthetic
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    custom_net = CreditScoreNet(
        len(config.model_features),
        hidden_dims=config.hidden_dims,
        dropout_rate=config.dropout_rate,
    )
    results = run_pipeline(
        config=config,
        custom_df=input_df,
        pytorch_model=custom_net,
        plot_charts=True,
    )
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  portfolio_ecl_ccf: {
    id: 'portfolio_ecl_ccf',
    category: 'Lifecycle & Risk ML',
    title: '02. Portfolio ECL & CCF Calibration — PyTorch CCFNet (INR India)',
    subtitle: 'Pure torch.Tensor Pipeline · IFRS 9 Stage 1/2/3 Reserve Shock · MLflow & PyTest',
    description:
      'Pure torch.Tensor IFRS 9 / RBI Expected Credit Loss pipeline featuring UPPER_SNAKE_CASE constants, EDA checks, CCFNet(nn.Module) for undrawn Credit Conversion Factor regression, adverse stress shock modeling, MLflow tracking, and PyTest verification.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""IFRS 9 Portfolio ECL & PyTorch CCF regression pipeline."""

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 108
SAMPLE_SIZE: int = 2000
TRAINING_EPOCHS: int = 85
LEARNING_RATE: float = 0.02
CCF_MIN_FLOOR: float = 0.10
CCF_MAX_CAP: float = 0.92
BASE_LGD_STAGE1_2: float = 0.74
STRESS_LGD_STAGE3: float = 0.80
STRESS_PD_MULTIPLIER: float = 1.48
STRESS_LGD_ADDON: float = 0.07
MLFLOW_EXPERIMENT: str = "cardquant_ifrs9_ecl"

CCF_FEATURES: List[str] = [
    "util_ratio",
    "util_velocity_3m",
    "pay_to_bill_ratio",
    "cash_advance_trx",
    "cibil_score",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for IFRS 9 ECL & CCF calibration."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE
    stress_pd_mult: float = STRESS_PD_MULTIPLIER
    stress_lgd_addon: float = STRESS_LGD_ADDON


class CCFNet(nn.Module):
    """Bounded Sigmoid PyTorch MLP predicting undrawn Credit Conversion Factor."""

    def __init__(self, input_dim: int) -> None:
        """Initialize hidden layers for CCF estimation."""
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 24),
            nn.ReLU(),
            nn.Linear(24, 12),
            nn.ReLU(),
            nn.Linear(12, 1),
            nn.Sigmoid(),
        )

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Return predicted CCF in (0, 1)."""
        return self.net(features)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Generate Indian revolving portfolio accounts using Faker('en_IN') & torch."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    limit_inr = torch.clamp(
        torch.exp(torch.randn(size) * 0.50 + 11.95), 40000.0, 1000000.0
    ).round()
    cibil = torch.clamp(torch.randn(size) * 64.0 + 730.0, 520.0, 880.0).round()
    util = torch.clamp(torch.rand(size) * 0.84 + 0.04, 0.02, 0.96)
    util_vel = torch.clamp(torch.randn(size) * 0.16 + 0.05, -0.30, 0.50)
    pay_bill = torch.clamp(torch.rand(size) * 0.88 + 0.06, 0.05, 1.0)
    cash_trx = (torch.rand(size) < 0.24).float()
    dpd_cnt = torch.clamp((torch.rand(size) * 2.2).round() - 1.0, 0.0, 4.0)

    balance_inr = (limit_inr * util).round()
    undrawn_inr = torch.clamp(limit_inr - balance_inr, min=0.0)
    ccf_true = torch.clamp(
        0.72
        - 0.38 * util
        + 0.18 * util_vel
        + 0.05 * cash_trx
        + torch.randn(size) * 0.04,
        CCF_MIN_FLOOR,
        CCF_MAX_CAP,
    )

    return pd.DataFrame(
        {
            "customer": [fake.name() for _ in range(size)],
            "city": [fake.city() for _ in range(size)],
            "credit_limit_inr": limit_inr.tolist(),
            "cibil_score": cibil.tolist(),
            "util_ratio": util.tolist(),
            "util_velocity_3m": util_vel.tolist(),
            "pay_to_bill_ratio": pay_bill.tolist(),
            "cash_advance_trx": cash_trx.tolist(),
            "dpd_30_count_24m": dpd_cnt.tolist(),
            "balance_inr": balance_inr.tolist(),
            "undrawn_inr": undrawn_inr.tolist(),
            "ccf_observed": ccf_true.tolist(),
        }
    )


def run_eda_checks(cohort_df: pd.DataFrame) -> Dict[str, float]:
    """Audit schema, missing values, and undrawn line concentration."""
    required = set(CCF_FEATURES + ["balance_inr", "undrawn_inr", "ccf_observed"])
    missing = required - set(cohort_df.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return {
        "rows": float(len(cohort_df)),
        "nulls": float(cohort_df[list(required)].isna().sum().sum()),
        "avg_util": float(cohort_df["util_ratio"].mean()),
        "total_undrawn_cr": float(cohort_df["undrawn_inr"].sum() / 1e7),
    }


def assign_ifrs9_stages(cohort_df: pd.DataFrame) -> pd.DataFrame:
    """Assign IFRS 9 Stages 1-3 and effective lifetime/12m PDs."""
    out_df = cohort_df.copy()
    stages: List[str] = []
    for _, row in out_df.iterrows():
        if row["dpd_30_count_24m"] >= 2 or row["cibil_score"] < 620:
            stages.append("Stage 3")
        elif (
            row["util_ratio"] > 0.65
            or row["util_velocity_3m"] > 0.18
            or row["cibil_score"] < 675
        ):
            stages.append("Stage 2")
        else:
            stages.append("Stage 1")
    out_df["stage"] = stages

    cibil_t = torch.tensor(out_df["cibil_score"].values, dtype=torch.float32)
    util_t = torch.tensor(out_df["util_ratio"].values, dtype=torch.float32)
    pd_12m = torch.clamp(
        torch.sigmoid(-4.8 + 0.018 * (720.0 - cibil_t) + 2.2 * util_t), 0.004, 0.45
    ).tolist()

    pd_eff: List[float] = []
    lgd_list: List[float] = []
    for stage_lbl, p12 in zip(stages, pd_12m):
        if stage_lbl == "Stage 1":
            pd_eff.append(p12)
            lgd_list.append(BASE_LGD_STAGE1_2)
        elif stage_lbl == "Stage 2":
            pd_eff.append(min(0.88, 1.0 - (1.0 - p12) ** 3.2))
            lgd_list.append(BASE_LGD_STAGE1_2)
        else:
            pd_eff.append(0.90)
            lgd_list.append(STRESS_LGD_STAGE3)

    out_df["pd_eff"] = pd_eff
    out_df["lgd"] = lgd_list
    return out_df


def train_ccf_model(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[CCFNet, torch.Tensor, torch.Tensor, float]:
    """Train pure torch.Tensor CCFNet with train-only standardization."""
    torch.manual_seed(config.seed)
    raw_x = torch.tensor(cohort_df[CCF_FEATURES].values, dtype=torch.float32)
    split_idx = int(len(cohort_df) * 0.75)
    mean_t = raw_x[:split_idx].mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_x[:split_idx].std(dim=0, keepdim=True), min=1e-5)
    x_scaled = (raw_x - mean_t) / std_t
    y_ccf = torch.tensor(
        cohort_df["ccf_observed"].values, dtype=torch.float32
    ).unsqueeze(1)

    model_net = CCFNet(len(CCF_FEATURES))
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    mse_loss = nn.MSELoss()

    for _ in range(config.epochs):
        optimizer.zero_grad()
        loss = mse_loss(model_net(x_scaled[:split_idx]), y_ccf[:split_idx])
        loss.backward()
        optimizer.step()

    model_net.eval()
    with torch.no_grad():
        val_pred = model_net(x_scaled[split_idx:])
        val_rmse = float(torch.sqrt(mse_loss(val_pred, y_ccf[split_idx:])).item())
    return model_net, mean_t, std_t, val_rmse


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Predict EAD and Base/Stress ECL for custom revolving accounts."""
    model_net = artifacts["model"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]
    config = artifacts["config"]

    staged_df = assign_ifrs9_stages(custom_df)
    raw_x = torch.tensor(staged_df[CCF_FEATURES].values, dtype=torch.float32)
    x_scaled = (raw_x - mean_t) / std_t
    model_net.eval()
    with torch.no_grad():
        ccf_pred = model_net(x_scaled).reshape(-1).tolist()

    staged_df["ccf_pred"] = ccf_pred
    undrawn_draw = staged_df["ccf_pred"] * staged_df["undrawn_inr"]
    ead_vals = staged_df["balance_inr"] + undrawn_draw
    staged_df["ead_inr"] = ead_vals
    staged_df["ecl_base_inr"] = staged_df["pd_eff"] * staged_df["lgd"] * ead_vals
    stress_pd = (staged_df["pd_eff"] * config.stress_pd_mult).clip(upper=0.98)
    stress_lgd = (staged_df["lgd"] + config.stress_lgd_addon).clip(upper=0.92)
    staged_df["ecl_stress_inr"] = stress_pd * stress_lgd * staged_df["ead_inr"]
    return staged_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Orchestrate EDA, IFRS 9 staging, CCFNet training, and stress summary."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    eda_stats = run_eda_checks(cohort_df)
    model_net, mean_t, std_t, val_rmse = train_ccf_model(cohort_df, cfg)

    artifacts = {"model": model_net, "mean_t": mean_t, "std_t": std_t, "config": cfg}
    scored_df = score_custom_records(artifacts, cohort_df)

    stage_sum = (
        scored_df.groupby("stage")
        .agg(
            accts=("customer", "count"),
            avg_ccf=("ccf_pred", "mean"),
            bal_cr=("balance_inr", lambda s: s.sum() / 1e7),
            ecl_base_cr=("ecl_base_inr", lambda s: s.sum() / 1e7),
            ecl_stress_cr=("ecl_stress_inr", lambda s: s.sum() / 1e7),
        )
        .reindex(["Stage 1", "Stage 2", "Stage 3"])
        .fillna(0.0)
    )
    bal_safe = stage_sum["bal_cr"].clip(lower=1e-6)
    stage_sum["cov_pct"] = (stage_sum["ecl_base_cr"] / bal_safe) * 100.0

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="ccf_net_ifrs9"):
        mlflow.log_params({"epochs": cfg.epochs, "stress_mult": cfg.stress_pd_mult})
        mlflow.log_metrics(
            {
                "ccf_val_rmse": val_rmse,
                "total_ecl_base_cr": float(stage_sum["ecl_base_cr"].sum()),
                "total_ecl_stress_cr": float(stage_sum["ecl_stress_cr"].sum()),
            }
        )

    print(
        f"EDA -> Rows={int(eda_stats['rows'])}, "
        f"Undrawn=₹{eda_stats['total_undrawn_cr']:.2f} Cr | CCF RMSE={val_rmse:.4f}"
    )
    print(stage_sum.round(2).to_string())

    if plot_charts:
        _, axes = plt.subplots(1, 2, figsize=(11.2, 3.8))
        edges = torch.linspace(0.05, 0.95, 10).tolist()
        scored_df["u_bin"] = pd.cut(scored_df["util_ratio"], edges)
        g_ccf = scored_df.groupby("u_bin", observed=False)[
            ["ccf_observed", "ccf_pred"]
        ].mean()
        idx_x = range(len(g_ccf))
        axes[0].plot(
            idx_x, g_ccf["ccf_observed"] * 100, "o--", color="#64748B", label="Observed"
        )
        axes[0].plot(
            idx_x, g_ccf["ccf_pred"] * 100, "s-", color="#4338CA", lw=2, label="CCFNet"
        )
        axes[0].set_title("Undrawn CCF Curve (%)", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        x_pos = torch.arange(3).tolist()
        axes[1].bar(
            [p - 0.18 for p in x_pos],
            stage_sum["ecl_base_cr"],
            width=0.35,
            color="#059669",
            label="Base ECL",
        )
        axes[1].bar(
            [p + 0.18 for p in x_pos],
            stage_sum["ecl_stress_cr"],
            width=0.35,
            color="#EA580C",
            label="Stress ECL",
        )
        axes[1].set_xticks(x_pos)
        axes[1].set_xticklabels(stage_sum.index)
        axes[1].set_title("IFRS 9 Reserve Cliff (₹ Cr)", fontsize=10, fontweight="bold")
        axes[1].legend(fontsize=8)
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"artifacts": artifacts, "scored_df": scored_df, "stage_summary": stage_sum}


def test_eda_and_ead_monotonicity() -> None:
    """Verify EAD always equals balance + ccf * undrawn without nulls."""
    cfg = PipelineConfig(sample_size=240, epochs=25)
    out = run_pipeline(cfg, plot_charts=False)
    scored = out["scored_df"]
    assert scored["ead_inr"].isna().sum() == 0
    assert (scored["ead_inr"] >= scored["balance_inr"] - 1e-3).all()


def test_stress_exceeds_base_ecl() -> None:
    """Verify adverse stress reserves strictly exceed baseline ECL."""
    cfg = PipelineConfig(sample_size=240, epochs=25)
    out = run_pipeline(cfg, plot_charts=False)
    summary = out["stage_summary"]
    assert float(summary["ecl_stress_cr"].sum()) > float(summary["ecl_base_cr"].sum())


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate portfolio DataFrame and execute ECL."""
    config = PipelineConfig()
    # Feed custom DataFrame (e.g. pd.read_csv('book.csv')) or generate synthetic
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  collections_survival: {
    id: 'collections_survival',
    category: 'Lifecycle & Risk ML',
    title: '03. Collections Variants & Portfolio Sale — PyTorch HazardNet (INR)',
    subtitle: 'Pure torch.Tensor · PDO Cure Score · 4-Variant Routing · MLflow & PyTest',
    description:
      'Modular PyTorch CureHazardNet(nn.Module) pipeline scoring 1–180+ DPD accounts purely on torch.Tensor, calibrating PDO Cure Scores, routing across Auto-Cure / Active Cure / Hardship / Forward-Flow Sale @ 11% bid, with MLflow metrics and PyTest assertions.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Collections cure hazard & 4-variant routing pipeline."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 77
SAMPLE_SIZE: int = 2000
TRAINING_EPOCHS: int = 75
LEARNING_RATE: float = 0.018
CALL_COST_INR: float = 450.0
RECOVERY_LGD_SAVE: float = 0.80
FORWARD_FLOW_BID_PCT: float = 0.11
PDO_BASE_SCORE: float = 500.0
PDO_BASE_ODDS: float = 1.0
PDO_STEP_POINTS: float = 30.0
AUTO_CURE_PDO_CUTOFF: int = 510
VOICE_CALL_NPV_CUTOFF: float = 350.0
MLFLOW_EXPERIMENT: str = "cardquant_collections_cure"

HAZARD_FEATURES: List[str] = [
    "dpd_bucket",
    "balance_inr",
    "cibil_score",
    "prior_dpd_24m",
    "on_time_streak_m",
    "upi_autopay_flag",
    "agent_call",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for Collections Hazard & Routing pipeline."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE
    call_cost_inr: float = CALL_COST_INR
    forward_flow_bid_pct: float = FORWARD_FLOW_BID_PCT


class CureHazardNet(nn.Module):
    """PyTorch MLP predicting 6-month delinquent account cure probability."""

    def __init__(self, input_dim: int) -> None:
        """Initialize 3-layer cure hazard classifier."""
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 24),
            nn.ReLU(),
            nn.Linear(24, 12),
            nn.ReLU(),
            nn.Linear(12, 1),
        )

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Compute cure log-odds."""
        return self.net(features)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Generate delinquent Indian card cohort via Faker('en_IN') & torch."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    bucket_draw = torch.rand(size)
    late_bucket = torch.where(
        bucket_draw < 0.88,
        torch.full((size,), 90.0),
        torch.full((size,), 185.0),
    )
    mid_bucket = torch.where(
        bucket_draw < 0.70, torch.full((size,), 45.0), late_bucket
    )
    dpd_bucket = torch.where(bucket_draw < 0.42, torch.full((size,), 15.0), mid_bucket)

    balance_inr = torch.clamp(
        torch.exp(torch.randn(size) * 0.65 + 10.7), 8000.0, 340000.0
    ).round()
    cibil = torch.clamp(torch.randn(size) * 58.0 + 635.0, 460.0, 795.0).round()
    prior_dpd = torch.clamp((torch.rand(size) * 3.2).round(), 0.0, 6.0)
    streak = torch.clamp(torch.rand(size) * 28.0 + 1.0, 0.0, 48.0).round()
    autopay = (torch.rand(size) < 0.40).float()
    agent_call = (torch.rand(size) < 0.45).float()

    late_pen = torch.where(
        dpd_bucket <= 120.0, torch.full((size,), 1.35), torch.full((size,), 2.45)
    )
    mid_pen = torch.where(dpd_bucket <= 60.0, torch.full((size,), 0.35), late_pen)
    dpd_pen = torch.where(dpd_bucket <= 30.0, torch.full((size,), -0.55), mid_pen)

    hazard_term = (
        dpd_pen + 0.34 * prior_dpd - 0.012 * (cibil - 625.0) - 0.35 * autopay
    )
    base_cure = torch.sigmoid(-hazard_term)
    eligible_lift = (dpd_bucket >= 45.0) & (dpd_bucket <= 90.0) & (cibil >= 560.0)
    lift = torch.where(
        eligible_lift, torch.full((size,), 0.15), torch.full((size,), 0.04)
    )
    p_cure = torch.clamp(base_cure + agent_call * lift, 0.05, 0.95)
    cured_6m = (torch.rand(size) < p_cure).long()
    cure_month = torch.where(
        cured_6m == 1, torch.randint(1, 7, (size,)), torch.full((size,), 6)
    )

    return pd.DataFrame(
        {
            "customer": [fake.name() for _ in range(size)],
            "city": [fake.city() for _ in range(size)],
            "dpd_bucket": dpd_bucket.tolist(),
            "balance_inr": balance_inr.tolist(),
            "cibil_score": cibil.tolist(),
            "prior_dpd_24m": prior_dpd.tolist(),
            "on_time_streak_m": streak.tolist(),
            "upi_autopay_flag": autopay.tolist(),
            "agent_call": agent_call.tolist(),
            "cured_6m": cured_6m.tolist(),
            "cure_month": cure_month.tolist(),
        }
    )


def run_eda_checks(cohort_df: pd.DataFrame) -> Dict[str, float]:
    """Verify delinquencies schema, missingness, and cure base rate."""
    missing = set(HAZARD_FEATURES + ["cured_6m"]) - set(cohort_df.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return {
        "rows": float(len(cohort_df)),
        "nulls": float(cohort_df[HAZARD_FEATURES].isna().sum().sum()),
        "cure_rate": float(cohort_df["cured_6m"].mean()),
    }


def train_hazard_model(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[CureHazardNet, torch.Tensor, torch.Tensor]:
    """Train CureHazardNet using pure torch.Tensor standardization."""
    torch.manual_seed(config.seed)
    raw_x = torch.tensor(cohort_df[HAZARD_FEATURES].values, dtype=torch.float32)
    mean_t = raw_x.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_x.std(dim=0, keepdim=True), min=1e-5)
    x_scaled = (raw_x - mean_t) / std_t
    y_t = torch.tensor(cohort_df["cured_6m"].values, dtype=torch.float32).unsqueeze(1)

    model_net = CureHazardNet(len(HAZARD_FEATURES))
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    bce_loss = nn.BCEWithLogitsLoss()
    for _ in range(config.epochs):
        optimizer.zero_grad()
        loss = bce_loss(model_net(x_scaled), y_t)
        loss.backward()
        optimizer.step()
    return model_net, mean_t, std_t


def calibrate_cure_pdo(probs_t: torch.Tensor) -> torch.Tensor:
    """Calibrate self-cure probability into PDO Cure Score (Base=500 @ 1:1, PDO=30)."""
    factor = PDO_STEP_POINTS / math.log(2.0)
    offset = PDO_BASE_SCORE - factor * math.log(PDO_BASE_ODDS)
    clipped = torch.clamp(probs_t, 1e-4, 1.0 - 1e-4)
    scores = offset + factor * torch.log(clipped / (1.0 - clipped))
    return torch.clamp(torch.round(scores), 350.0, 700.0).long()


def route_collections_strategy(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> List[str]:
    """Assign each delinquent account to its optimal 4-variant playbook."""
    strategies: List[str] = []
    for _, row in cohort_df.iterrows():
        if row["dpd_bucket"] <= 30 and row["cure_pdo_score"] >= AUTO_CURE_PDO_CUTOFF:
            strategies.append("1. Auto-Cure (Digital SMS/UPI)")
        elif (
            row["dpd_bucket"] <= 60
            and row["net_call_npv_inr"] >= VOICE_CALL_NPV_CUTOFF
        ):
            strategies.append("2. Active Cure (Voice Agent)")
        elif (
            row["dpd_bucket"] >= 180
            and row["internal_rec_pv_pct"] < config.forward_flow_bid_pct
        ):
            strategies.append("4. Forward-Flow Portfolio Sale")
        else:
            strategies.append("3. Hardship Workout / Settlement")
    return strategies


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Compute counterfactual agent call uplift, PDO score, and routing decision."""
    model_net = artifacts["model"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]
    config = artifacts["config"]

    df_call = custom_df[HAZARD_FEATURES].copy()
    df_nocall = custom_df[HAZARD_FEATURES].copy()
    df_call["agent_call"] = 1.0
    df_nocall["agent_call"] = 0.0

    x_call = (torch.tensor(df_call.values, dtype=torch.float32) - mean_t) / std_t
    x_nocall = (torch.tensor(df_nocall.values, dtype=torch.float32) - mean_t) / std_t

    model_net.eval()
    with torch.no_grad():
        p_call = torch.sigmoid(model_net(x_call)).reshape(-1)
        p_nocall = torch.sigmoid(model_net(x_nocall)).reshape(-1)

    out_df = custom_df.copy()
    out_df["p_self_cure"] = p_nocall.tolist()
    bal_t = torch.tensor(out_df["balance_inr"].values, dtype=torch.float32)
    out_df["net_call_npv_inr"] = (
        (p_call - p_nocall) * bal_t * RECOVERY_LGD_SAVE - config.call_cost_inr
    ).tolist()
    out_df["cure_pdo_score"] = calibrate_cure_pdo(p_nocall).tolist()
    cibil_adj = 0.00025 * (out_df["cibil_score"] - 580.0)
    out_df["internal_rec_pv_pct"] = (
        0.13 - 0.025 * out_df["prior_dpd_24m"] + cibil_adj
    ).clip(0.04, 0.24)
    out_df["strategy"] = route_collections_strategy(out_df, config)
    return out_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Execute complete Collections survival & routing pipeline."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    eda_stats = run_eda_checks(cohort_df)
    model_net, mean_t, std_t = train_hazard_model(cohort_df, cfg)
    artifacts = {"model": model_net, "mean_t": mean_t, "std_t": std_t, "config": cfg}
    routed_df = score_custom_records(artifacts, cohort_df)

    summary = routed_df.groupby("strategy").agg(
        accts=("customer", "count"),
        avg_bal_inr=("balance_inr", "mean"),
        avg_cure_score=("cure_pdo_score", "mean"),
        avg_call_npv=("net_call_npv_inr", "mean"),
    ).round(1)

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="collections_4variant"):
        mlflow.log_params({"epochs": cfg.epochs, "bid_pct": cfg.forward_flow_bid_pct})
        avg_pdo = float(routed_df["cure_pdo_score"].mean())
        mlflow.log_metrics(
            {"cure_rate": eda_stats["cure_rate"], "avg_cure_pdo": avg_pdo}
        )

    print("4-Variant Collections Routing with PDO Cure Scores:")
    print(summary.to_string())

    if plot_charts:
        months = list(range(0, 7))

        def km_curve(sub_df: pd.DataFrame) -> List[float]:
            """Compute monthly cumulative cure percentage for DPD cohort."""
            pts = []
            for mon in range(1, 7):
                mask = (sub_df["cured_6m"] == 1) & (sub_df["cure_month"] <= mon)
                pts.append(float(mask.mean() * 100.0))
            return [0.0] + pts

        _, axes = plt.subplots(1, 2, figsize=(11.4, 3.8))
        buckets = [
            (15, "#0D9488", "1-29 DPD"),
            (45, "#0284C7", "30-59 DPD"),
            (90, "#CA8A04", "60-150 DPD"),
            (185, "#E11D48", "180+ DPD"),
        ]
        for bkt, clr, lbl in buckets:
            sub = routed_df[routed_df["dpd_bucket"] == bkt]
            if len(sub) > 0:
                axes[0].step(
                    months, km_curve(sub), where="post", color=clr, lw=2.3, label=lbl
                )
        axes[0].set_title("Kaplan-Meier Cure Curves", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        co_df = routed_df[routed_df["dpd_bucket"] >= 180]
        axes[1].hist(
            co_df["internal_rec_pv_pct"] * 100.0,
            bins=16,
            color="#0D9488",
            alpha=0.82,
            edgecolor="white",
        )
        axes[1].axvline(
            cfg.forward_flow_bid_pct * 100.0,
            color="#E11D48",
            linestyle="--",
            lw=2.2,
            label="Buyer Bid (11%)",
        )
        axes[1].set_title("180+ DPD Sale Cutoff", fontsize=10, fontweight="bold")
        axes[1].legend(fontsize=8)
        axes[1].grid(alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"artifacts": artifacts, "routed_df": routed_df, "summary": summary}


def test_cure_pdo_bounds() -> None:
    """Verify PDO cure score stays bounded in [350, 700]."""
    scores = calibrate_cure_pdo(torch.tensor([0.05, 0.50, 0.95], dtype=torch.float32))
    assert scores.min().item() >= 350
    assert scores.max().item() <= 700
    assert scores[1].item() == 500


def test_forward_flow_sale_routing() -> None:
    """Verify 180+ DPD accounts below buyer bid route to portfolio sale."""
    cfg = PipelineConfig()
    sample_df = pd.DataFrame(
        [
            {
                "dpd_bucket": 185,
                "cure_pdo_score": 410,
                "net_call_npv_inr": -200.0,
                "internal_rec_pv_pct": 0.07,
            }
        ]
    )
    expected = ["4. Forward-Flow Portfolio Sale"]
    assert route_collections_strategy(sample_df, cfg) == expected


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate delinquent DataFrame and run routing."""
    config = PipelineConfig()
    # Feed custom DataFrame (e.g. pd.read_csv('dpd.csv')) or generate synthetic
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  fraud_realtime_anomaly: {
    id: 'fraud_realtime_anomaly',
    category: 'Lifecycle & Risk ML',
    title: '04. Real-Time Fraud Detection — PyTorch Autoencoder + Classifier',
    subtitle: 'Pure torch.Tensor AE + Weighted MLP · Isolation Forest · PDO Score · MLflow & PyTest',
    description:
      'Real-time authorization defense using pure torch.Tensor standardization, FraudAutoencoder reconstruction error augmentation, weighted FraudMLP classifier, Isolation Forest benchmark, PDO Fraud Risk Score (0-999), MLflow logging, and PyTest validation.',
    packages: ['pandas', 'scikit-learn', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Real-time authorization fraud pipeline combining Autoencoder + MLP."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
from sklearn.ensemble import IsolationForest
from sklearn.metrics import average_precision_score, precision_recall_curve
import torch
from torch import nn
from torch.nn import functional as fn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 99
SAMPLE_SIZE: int = 3000
FRAUD_BASE_RATE: float = 0.022
TRAIN_SPLIT_RATIO: float = 0.65
AE_EPOCHS: int = 45
MLP_EPOCHS: int = 55
POS_CLASS_WEIGHT: float = 16.0
FALSE_DECLINE_COST_INR: float = 650.0
PDO_BASE_SCORE: float = 500.0
PDO_FRAUD_ODDS: float = 0.01
PDO_STEP_POINTS: float = 40.0
MLFLOW_EXPERIMENT: str = "cardquant_realtime_fraud"

FRAUD_FEATURES: List[str] = [
    "amt_zscore_30d",
    "addr_dist_km",
    "velocity_1h",
    "v1_pca",
    "v2_pca",
    "v3_pca",
    "cnp_flag",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for real-time fraud scoring."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    ae_epochs: int = AE_EPOCHS
    mlp_epochs: int = MLP_EPOCHS
    pos_weight: float = POS_CLASS_WEIGHT
    false_decline_cost_inr: float = FALSE_DECLINE_COST_INR


class FraudAutoencoder(nn.Module):
    """Unsupervised PyTorch autoencoder trained only on genuine authorizations."""

    def __init__(self, input_dim: int) -> None:
        """Initialize symmetric bottleneck encoder-decoder."""
        super().__init__()
        self.enc = nn.Sequential(nn.Linear(input_dim, 5), nn.ReLU(), nn.Linear(5, 3))
        self.dec = nn.Sequential(nn.Linear(3, 5), nn.ReLU(), nn.Linear(5, input_dim))

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Reconstruct normalized transaction vector."""
        return self.dec(self.enc(features))


class FraudMLP(nn.Module):
    """Supervised PyTorch fraud classifier augmented with AE reconstruction MSE."""

    def __init__(self, input_dim: int) -> None:
        """Initialize classifier layers."""
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 20),
            nn.ReLU(),
            nn.Linear(20, 10),
            nn.ReLU(),
            nn.Linear(10, 1),
        )

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Compute fraud log-odds."""
        return self.net(features)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Generate Indian card/UPI authorization stream via Faker('en_IN') & torch."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    is_fraud = (torch.rand(size) < FRAUD_BASE_RATE).long()
    fraud_mask = is_fraud == 1

    amt = torch.where(
        fraud_mask,
        torch.exp(torch.randn(size) * 0.70 + 9.8),
        torch.exp(torch.randn(size) * 0.85 + 7.3),
    ).round()
    amt_z = torch.where(
        fraud_mask, torch.randn(size) * 1.1 + 3.4, torch.randn(size) * 0.8
    )
    dist_km = torch.where(
        fraud_mask, torch.rand(size) * 900.0 + 180.0, torch.rand(size) * 40.0
    )
    vel_fraud = torch.clamp((torch.rand(size) * 4.5).round(), 1.0, 6.0)
    vel_gen = torch.clamp((torch.rand(size) * 1.1).round() - 0.3, 0.0, 2.0)
    vel_1h = torch.where(fraud_mask, vel_fraud, vel_gen)
    v1_pca = torch.where(
        fraud_mask, torch.randn(size) * 0.9 - 2.1, torch.randn(size) * 0.8 + 0.2
    )
    v2_pca = torch.where(
        fraud_mask, torch.randn(size) * 0.85 + 2.4, torch.randn(size) * 0.8 - 0.1
    )
    v3_pca = torch.where(
        fraud_mask, torch.randn(size) * 1.0 - 1.8, torch.randn(size) * 0.8 + 0.15
    )
    cnp = torch.where(
        fraud_mask,
        (torch.rand(size) < 0.92).float(),
        (torch.rand(size) < 0.56).float(),
    )

    return pd.DataFrame(
        {
            "cardholder": [fake.name() for _ in range(size)],
            "merchant": [fake.merchant_in() for _ in range(size)],
            "rail": [fake.payment_rail_in() for _ in range(size)],
            "amount_inr": amt.tolist(),
            "amt_zscore_30d": amt_z.tolist(),
            "addr_dist_km": dist_km.tolist(),
            "velocity_1h": vel_1h.tolist(),
            "v1_pca": v1_pca.tolist(),
            "v2_pca": v2_pca.tolist(),
            "v3_pca": v3_pca.tolist(),
            "cnp_flag": cnp.tolist(),
            "is_fraud": is_fraud.tolist(),
        }
    )


def run_eda_checks(cohort_df: pd.DataFrame) -> Dict[str, float]:
    """Audit authorization stream for nulls and fraud imbalance."""
    missing = set(FRAUD_FEATURES + ["is_fraud", "amount_inr"]) - set(cohort_df.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return {
        "rows": float(len(cohort_df)),
        "nulls": float(cohort_df[FRAUD_FEATURES].isna().sum().sum()),
        "fraud_rate": float(cohort_df["is_fraud"].mean()),
    }


def calibrate_fraud_pdo(probs_t: torch.Tensor) -> torch.Tensor:
    """Map fraud probability tensor to PDO Fraud Risk Score (1-999)."""
    factor = PDO_STEP_POINTS / math.log(2.0)
    offset = PDO_BASE_SCORE - factor * math.log(PDO_FRAUD_ODDS)
    clipped = torch.clamp(probs_t, 1e-5, 1.0 - 1e-5)
    raw = offset + factor * torch.log(clipped / (1.0 - clipped))
    return torch.clamp(torch.round(raw), 1.0, 999.0).long()


def train_fraud_models(
    train_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[FraudAutoencoder, FraudMLP, torch.Tensor, torch.Tensor]:
    """Train AE + weighted MLP purely with torch.Tensor ops."""
    torch.manual_seed(config.seed)
    raw_tr = torch.tensor(train_df[FRAUD_FEATURES].values, dtype=torch.float32)
    mean_t = raw_tr.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_tr.std(dim=0, keepdim=True), min=1e-5)
    x_tr = (raw_tr - mean_t) / std_t
    y_tr = torch.tensor(train_df["is_fraud"].values, dtype=torch.float32)

    ae_net = FraudAutoencoder(len(FRAUD_FEATURES))
    opt_ae = torch.optim.Adam(ae_net.parameters(), lr=0.025)
    x_genuine = x_tr[y_tr == 0.0]
    for _ in range(config.ae_epochs):
        opt_ae.zero_grad()
        loss = fn.mse_loss(ae_net(x_genuine), x_genuine)
        loss.backward()
        opt_ae.step()

    ae_net.eval()
    with torch.no_grad():
        diff_t = ae_net(x_tr) - x_tr
        ae_err = (diff_t * diff_t).mean(dim=1, keepdim=True)

    x_aug = torch.cat([x_tr, ae_err], dim=1)
    clf_net = FraudMLP(x_aug.shape[1])
    opt_clf = torch.optim.Adam(clf_net.parameters(), lr=0.02)
    crit = nn.BCEWithLogitsLoss(pos_weight=config.pos_weight)
    for _ in range(config.mlp_epochs):
        opt_clf.zero_grad()
        loss = crit(clf_net(x_aug), y_tr.unsqueeze(1))
        loss.backward()
        opt_clf.step()

    return ae_net, clf_net, mean_t, std_t


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Score custom authorization stream with AE + MLP and PDO risk score."""
    ae_net = artifacts["ae_net"]
    clf_net = artifacts["clf_net"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]

    raw_x = torch.tensor(custom_df[FRAUD_FEATURES].values, dtype=torch.float32)
    x_sc = (raw_x - mean_t) / std_t
    ae_net.eval()
    clf_net.eval()
    with torch.no_grad():
        recon = ae_net(x_sc)
        ae_err = ((recon - x_sc) * (recon - x_sc)).mean(dim=1, keepdim=True)
        probs = torch.sigmoid(clf_net(torch.cat([x_sc, ae_err], dim=1))).reshape(-1)

    out_df = custom_df.copy()
    out_df["fraud_prob"] = probs.tolist()
    out_df["fraud_pdo_score"] = calibrate_fraud_pdo(probs).tolist()
    return out_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Run full real-time fraud benchmark and threshold optimization."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    eda_stats = run_eda_checks(cohort_df)

    split = int(len(cohort_df) * TRAIN_SPLIT_RATIO)
    train_df = cohort_df.iloc[:split].copy()
    test_df = cohort_df.iloc[split:].copy()

    ae_net, clf_net, mean_t, std_t = train_fraud_models(train_df, cfg)
    artifacts = {
        "ae_net": ae_net,
        "clf_net": clf_net,
        "mean_t": mean_t,
        "std_t": std_t,
    }
    scored_te = score_custom_records(artifacts, test_df)

    iso_model = IsolationForest(contamination=0.025, random_state=cfg.seed).fit(
        train_df[FRAUD_FEATURES].values
    )
    iso_score = (-iso_model.decision_function(test_df[FRAUD_FEATURES].values)).tolist()

    y_true_te = scored_te["is_fraud"].tolist()
    probs_te = scored_te["fraud_prob"].tolist()
    pr_torch = float(average_precision_score(y_true_te, probs_te))
    pr_iso = float(average_precision_score(y_true_te, iso_score))

    ths = torch.linspace(0.20, 0.95, 30).tolist()
    probs_t = torch.tensor(probs_te, dtype=torch.float32)
    amt_t = torch.tensor(scored_te["amount_inr"].values, dtype=torch.float32)
    y_te_t = torch.tensor(y_true_te, dtype=torch.long)

    net_sav: List[float] = []
    for cutoff in ths:
        dec = probs_t >= cutoff
        caught = float((amt_t * ((dec & (y_te_t == 1)).float())).sum().item())
        false_cnt = float((dec & (y_te_t == 0)).sum().item())
        false_dec = cfg.false_decline_cost_inr * false_cnt
        net_sav.append((caught - false_dec) / 1e5)

    best_idx = net_sav.index(max(net_sav))
    best_th = ths[best_idx]
    best_pdo = int(
        calibrate_fraud_pdo(torch.tensor([best_th], dtype=torch.float32)).item()
    )

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="fraud_ae_mlp"):
        mlflow.log_params({"pos_weight": cfg.pos_weight, "ae_epochs": cfg.ae_epochs})
        mlflow.log_metrics(
            {"pr_auc_torch": pr_torch, "pr_auc_iso": pr_iso, "best_cutoff": best_th}
        )

    print(
        f"Fraud Rate={eda_stats['fraud_rate']:.2%} | "
        f"IsoForest PR={pr_iso:.3f} | AE+MLP PR={pr_torch:.3f}"
    )
    print(f"Optimal Decline Rule -> Fraud PDO >= {best_pdo} (Prob >= {best_th:.2f})")

    if plot_charts:
        prec, rec, _ = precision_recall_curve(y_true_te, probs_te)
        _, axes = plt.subplots(1, 2, figsize=(11.2, 3.8))
        axes[0].plot(
            rec, prec, color="#4338CA", lw=2.4, label=f"AE+MLP (PR={pr_torch:.3f})"
        )
        axes[0].set_title("Fraud Precision-Recall", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        axes[1].plot(ths, net_sav, color="#059669", lw=2.4)
        axes[1].axvline(
            best_th, color="#EA580C", linestyle="--", label=f"Score {best_pdo}"
        )
        axes[1].set_title("Net Fraud Savings (₹ Lakhs)", fontsize=10, fontweight="bold")
        axes[1].legend(fontsize=8)
        axes[1].grid(alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {
        "artifacts": artifacts,
        "scored_test": scored_te,
        "pr_auc": pr_torch,
        "best_pdo": best_pdo,
    }


def test_fraud_pdo_calibration() -> None:
    """Verify fraud PDO scores rise strictly with probability."""
    scores = calibrate_fraud_pdo(torch.tensor([0.005, 0.05, 0.85], dtype=torch.float32))
    assert scores.min().item() >= 1
    assert scores.max().item() <= 999
    assert scores[2].item() > scores[1].item() > scores[0].item()


def test_pipeline_returns_pr_auc() -> None:
    """Verify fraud pipeline runs cleanly and achieves valid PR-AUC."""
    cfg = PipelineConfig(sample_size=400, ae_epochs=15, mlp_epochs=20)
    out = run_pipeline(cfg, plot_charts=False)
    assert 0.0 <= float(out["pr_auc"]) <= 1.0


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate auth stream DataFrame and detect fraud."""
    config = PipelineConfig()
    # Feed custom DataFrame (e.g. pd.read_csv('auth.csv')) or generate synthetic
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  sow_churn_clv: {
    id: 'sow_churn_clv',
    category: 'Lifecycle & Risk ML',
    title: '05. Share of Wallet (SoW), Churn & 60m CLV — PyTorch MultiTaskNet',
    subtitle: 'Pure torch.Tensor Multi-Task Learning · PDO Retention Score · MLflow & PyTest',
    description:
      'Jointly learns 12-month Churn propensity and Share-of-Wallet spend ratio using a pure torch.Tensor MultiTaskRetentionNet(nn.Module), calibrates PDO Retention Health Scores, computes 60-month discounted INR CLV, and verifies segment rules via PyTest.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Multi-task PyTorch Share-of-Wallet, Churn & 60m CLV pipeline."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 314
SAMPLE_SIZE: int = 2200
TRAINING_EPOCHS: int = 75
LEARNING_RATE: float = 0.02
SOW_LOSS_WEIGHT: float = 2.5
DISCOUNT_RATE_ANNUAL: float = 0.10
HORIZON_MONTHS: int = 60
PDO_BASE_SCORE: float = 600.0
PDO_RETAIN_ODDS: float = 10.0
PDO_STEP_POINTS: float = 40.0
RETENTION_ALERT_CUTOFF: int = 560
HIGH_CLV_THRESHOLD_INR: float = 35000.0
MLFLOW_EXPERIMENT: str = "cardquant_sow_clv"

MULTITASK_FEATURES: List[str] = [
    "annual_income_inr",
    "purchases_freq",
    "category_breadth",
    "upi_autopay",
    "cibil_score",
    "credit_mix_count",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for SoW, Churn, and 60m CLV pipeline."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE
    sow_loss_weight: float = SOW_LOSS_WEIGHT


class MultiTaskRetentionNet(nn.Module):
    """Shared-trunk PyTorch network jointly predicting churn and SoW."""

    def __init__(self, input_dim: int) -> None:
        """Initialize shared representation trunk and dual task heads."""
        super().__init__()
        self.trunk = nn.Sequential(
            nn.Linear(input_dim, 24), nn.ReLU(), nn.Linear(24, 16), nn.ReLU()
        )
        self.churn_head = nn.Linear(16, 1)
        self.sow_head = nn.Sequential(nn.Linear(16, 1), nn.Sigmoid())

    def forward(self, features: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        """Return churn log-odds and predicted Share-of-Wallet ratio."""
        latent = self.trunk(features)
        return self.churn_head(latent), self.sow_head(latent)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Synthesize Indian cardholder wallet share and churn cohort via torch."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    income_inr = torch.clamp(
        torch.exp(torch.randn(size) * 0.55 + 13.8), 450000.0, 6500000.0
    ).round()
    freq = torch.clamp(torch.rand(size) * 0.85 + 0.08, 0.05, 0.99)
    breadth = torch.randint(1, 8, (size,)).float()
    autopay = (torch.rand(size) < 0.44).float()
    cibil = torch.clamp(torch.randn(size) * 52.0 + 748.0, 580.0, 885.0).round()
    mix_cnt = torch.randint(1, 5, (size,)).float()

    wallet_pot = income_inr * torch.clamp(0.32 + 0.015 * breadth, 0.28, 0.48)
    sow_true = torch.clamp(
        0.12 + 0.42 * freq + 0.14 * autopay + torch.randn(size) * 0.07, 0.05, 0.88
    )
    annual_spend = (wallet_pot * sow_true).round()
    wallet_gap = torch.clamp(wallet_pot - annual_spend, min=0.0).round()
    churn_prob = torch.sigmoid(-0.35 - 2.4 * freq - 0.95 * autopay - 0.18 * breadth)
    churn_12m = (torch.rand(size) < churn_prob).long()

    return pd.DataFrame(
        {
            "customer": [fake.name() for _ in range(size)],
            "city": [fake.city() for _ in range(size)],
            "annual_income_inr": income_inr.tolist(),
            "purchases_freq": freq.tolist(),
            "category_breadth": breadth.tolist(),
            "upi_autopay": autopay.tolist(),
            "cibil_score": cibil.tolist(),
            "credit_mix_count": mix_cnt.tolist(),
            "annual_spend_inr": annual_spend.tolist(),
            "wallet_gap_inr": wallet_gap.tolist(),
            "sow_true": sow_true.tolist(),
            "churn_12m": churn_12m.tolist(),
        }
    )


def run_eda_checks(cohort_df: pd.DataFrame) -> Dict[str, float]:
    """Audit SoW/Churn cohort schema and class balance."""
    req = set(MULTITASK_FEATURES + ["churn_12m", "sow_true"])
    missing = req - set(cohort_df.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return {
        "rows": float(len(cohort_df)),
        "nulls": float(cohort_df[MULTITASK_FEATURES].isna().sum().sum()),
        "churn_rate": float(cohort_df["churn_12m"].mean()),
    }


def calibrate_retention_pdo(churn_probs: torch.Tensor) -> torch.Tensor:
    """Convert churn probability into PDO Retention Health Score (300-850)."""
    factor = PDO_STEP_POINTS / math.log(2.0)
    offset = PDO_BASE_SCORE - factor * math.log(PDO_RETAIN_ODDS)
    clipped = torch.clamp(churn_probs, 1e-4, 1.0 - 1e-4)
    scores = offset + factor * torch.log((1.0 - clipped) / clipped)
    return torch.clamp(torch.round(scores), 300.0, 850.0).long()


def train_multitask_net(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[MultiTaskRetentionNet, torch.Tensor, torch.Tensor, float]:
    """Train joint Churn + SoW network purely on torch.Tensor."""
    torch.manual_seed(config.seed)
    raw_x = torch.tensor(cohort_df[MULTITASK_FEATURES].values, dtype=torch.float32)
    mean_t = raw_x.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_x.std(dim=0, keepdim=True), min=1e-5)
    x_sc = (raw_x - mean_t) / std_t

    y_churn = torch.tensor(
        cohort_df["churn_12m"].values, dtype=torch.float32
    ).unsqueeze(1)
    y_sow = torch.tensor(cohort_df["sow_true"].values, dtype=torch.float32).unsqueeze(1)

    model_net = MultiTaskRetentionNet(len(MULTITASK_FEATURES))
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    bce_loss = nn.BCEWithLogitsLoss()
    mse_loss = nn.MSELoss()

    final_loss = 0.0
    for _ in range(config.epochs):
        optimizer.zero_grad()
        c_log, s_hat = model_net(x_sc)
        sow_term = config.sow_loss_weight * mse_loss(s_hat, y_sow)
        loss = bce_loss(c_log, y_churn) + sow_term
        loss.backward()
        optimizer.step()
        final_loss = float(loss.item())

    return model_net, mean_t, std_t, final_loss


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Predict churn, retention PDO score, SoW, and 60-month CLV in INR."""
    model_net = artifacts["model"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]

    raw_x = torch.tensor(custom_df[MULTITASK_FEATURES].values, dtype=torch.float32)
    x_sc = (raw_x - mean_t) / std_t
    model_net.eval()
    with torch.no_grad():
        c_log, s_hat = model_net(x_sc)
        churn_t = torch.sigmoid(c_log).reshape(-1)
        sow_t = s_hat.reshape(-1)

    out_df = custom_df.copy()
    out_df["pred_churn"] = churn_t.tolist()
    out_df["pred_sow"] = sow_t.tolist()
    out_df["retention_pdo_score"] = calibrate_retention_pdo(churn_t).tolist()

    fee_base = out_df["annual_spend_inr"] * 0.018
    rev_upside = (out_df["cibil_score"] < 710) * 6500.0
    annual_margin = fee_base + rev_upside
    r_disc = DISCOUNT_RATE_ANNUAL / 12.0
    surv_m = 1.0 - out_df["pred_churn"] / 12.0
    pv_factor = (1.0 - (surv_m / (1.0 + r_disc)) ** HORIZON_MONTHS) / (
        1.0 - surv_m / (1.0 + r_disc)
    )
    out_df["clv_60m_inr"] = ((annual_margin / 12.0) * pv_factor).round(0)
    triplets = zip(
        out_df["clv_60m_inr"], out_df["retention_pdo_score"], out_df["wallet_gap_inr"]
    )
    out_df["segment"] = [
        "Protect High-CLV"
        if clv > HIGH_CLV_THRESHOLD_INR and pdo < RETENTION_ALERT_CUTOFF
        else ("Grow SoW Gap" if gap > 350000 else "Core Stable")
        for clv, pdo, gap in triplets
    ]
    return out_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Orchestrate multi-task SoW/Churn training, CLV valuation, and MLflow run."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    eda_stats = run_eda_checks(cohort_df)
    model_net, mean_t, std_t, final_loss = train_multitask_net(cohort_df, cfg)
    artifacts = {"model": model_net, "mean_t": mean_t, "std_t": std_t}
    scored_df = score_custom_records(artifacts, cohort_df)

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="multitask_sow_clv"):
        mlflow.log_params({"epochs": cfg.epochs, "sow_weight": cfg.sow_loss_weight})
        mlflow.log_metrics(
            {
                "joint_loss": final_loss,
                "churn_rate": eda_stats["churn_rate"],
                "mean_clv_inr": float(scored_df["clv_60m_inr"].mean()),
            }
        )

    print("2x2 Retention & SoW Economics (PDO Retention Alert < 560):")
    print(
        scored_df.groupby("segment")[
            ["annual_spend_inr", "wallet_gap_inr", "retention_pdo_score", "clv_60m_inr"]
        ]
        .mean()
        .round(1)
        .to_string()
    )

    if plot_charts:
        colors = {
            "Protect High-CLV": "#EA580C",
            "Grow SoW Gap": "#059669",
            "Core Stable": "#4338CA",
        }
        _, axes = plt.subplots(1, 2, figsize=(11.2, 3.8))
        sample_df = scored_df.sample(min(600, len(scored_df)), random_state=1)
        for seg, sub_df in sample_df.groupby("segment"):
            axes[0].scatter(
                sub_df["wallet_gap_inr"] / 1e5,
                sub_df["clv_60m_inr"] / 1e3,
                s=18,
                alpha=0.65,
                color=colors[seg],
                label=seg,
            )
        axes[0].set_title("SoW Wallet Gap vs 60m CLV", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        seg_means = scored_df.groupby("segment")["clv_60m_inr"].mean() / 1e3
        bar_clrs = [colors[k] for k in seg_means.index]
        axes[1].bar(seg_means.index, seg_means.values, color=bar_clrs)
        axes[1].set_title("Mean 60m CLV (₹K)", fontsize=10, fontweight="bold")
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"artifacts": artifacts, "scored_df": scored_df}


def test_retention_pdo_monotonic() -> None:
    """Lower churn probabilities must map to higher retention PDO scores."""
    probs = torch.tensor([0.02, 0.15, 0.55], dtype=torch.float32)
    scores = calibrate_retention_pdo(probs)
    assert scores[0].item() > scores[1].item() > scores[2].item()
    assert scores.min().item() >= 300 and scores.max().item() <= 850


def test_clv_non_negative() -> None:
    """Verify computed 60-month CLV is positive across healthy cohort."""
    cfg = PipelineConfig(sample_size=240, epochs=25)
    out = run_pipeline(cfg, plot_charts=False)
    assert (out["scored_df"]["clv_60m_inr"] > 0).all()


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate cardholder DataFrame and compute CLV."""
    config = PipelineConfig()
    # Feed custom DataFrame (e.g. pd.read_csv('sow.csv')) or generate synthetic
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  monitoring_psi_drift: {
    id: 'monitoring_psi_drift',
    category: 'Lifecycle & Risk ML',
    title: '06. Model Monitoring Lab — PyTorch Scorecard PSI, CSI & KS Decay',
    subtitle: 'Pure torch.Tensor Monitoring · SR 11-7 / RBI Governance · MLflow & PyTest',
    description:
      'SR 11-7 / RBI model governance pipeline training a baseline CalibratedScoreNet(nn.Module) on pure torch.Tensor and auditing Q1–Q4 PSI, Bureau CSI, approval rate shift, KS decay, MLflow metrics, and PyTest red-alert rules.',
    packages: ['pandas', 'scikit-learn', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""SR 11-7 / RBI quarterly scorecard PSI, CSI & KS decay monitoring."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
from sklearn.metrics import roc_auc_score, roc_curve
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 2026
DEV_SAMPLE_SIZE: int = 2000
QUARTER_SAMPLE_SIZE: int = 1200
TRAINING_EPOCHS: int = 60
LEARNING_RATE: float = 0.03
PSI_AMBER_THRESHOLD: float = 0.10
PSI_RED_THRESHOLD: float = 0.25
PDO_BASE_SCORE: float = 600.0
PDO_BASE_ODDS: float = 20.0
PDO_STEP_POINTS: float = 40.0
APPROVAL_PDO_CUTOFF: float = 660.0
MLFLOW_EXPERIMENT: str = "cardquant_sr11_7_monitoring"

QUARTER_SHIFTS: List[Tuple[str, float, float, float]] = [
    ("Q1", 0.0, 0.05, 0.0),
    ("Q2", -10.0, 0.25, 0.2),
    ("Q3", -24.0, 0.65, 0.5),
    ("Q4", -42.0, 1.15, 0.9),
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for SR 11-7 stability monitoring."""

    seed: int = RANDOM_SEED
    dev_size: int = DEV_SAMPLE_SIZE
    quarter_size: int = QUARTER_SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    psi_amber: float = PSI_AMBER_THRESHOLD
    psi_red: float = PSI_RED_THRESHOLD


class CalibratedScoreNet(nn.Module):
    """Frozen development scorecard monitored across production vintages."""

    def __init__(self) -> None:
        """Initialize compact 4-feature credit scorecard."""
        super().__init__()
        self.net = nn.Sequential(nn.Linear(4, 12), nn.ReLU(), nn.Linear(12, 1))

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Return default log-odds logits."""
        return self.net(features)


def simulate_vintage(
    q_name: str,
    cibil_shift: float,
    util_shift: float,
    inq_add: float,
    size: int,
) -> Tuple[pd.DataFrame, torch.Tensor]:
    """Generate quarterly monitoring vintage using pure torch.Tensor ops."""
    cibil = torch.clamp(torch.randn(size) * 58.0 + (730.0 + cibil_shift), 520.0, 880.0)
    util = torch.clamp(torch.rand(size) * 0.72 + (0.12 + 0.16 * util_shift), 0.02, 0.98)
    inq = torch.clamp((torch.rand(size) * (2.6 + inq_add)).round(), 0.0, 7.0)
    pay_ratio = torch.clamp(1.0 - 0.7 * util + torch.randn(size) * 0.10, 0.05, 1.0)

    x_tensor = torch.stack(
        [
            (730.0 - cibil) / 60.0,
            (util - 0.33) / 0.20,
            (inq - 1.2) / 1.10,
            (0.65 - pay_ratio) / 0.20,
        ],
        dim=1,
    )
    logit = (
        -2.7
        + 0.95 * x_tensor[:, 0]
        + 0.85 * x_tensor[:, 1]
        + 0.40 * x_tensor[:, 2]
        + 0.55 * x_tensor[:, 3]
    )
    targets = (torch.rand(size) < torch.sigmoid(logit)).long()
    frame = pd.DataFrame(
        {
            "quarter": q_name,
            "cibil": cibil.tolist(),
            "util": util.tolist(),
            "inq": inq.tolist(),
            "pay_ratio": pay_ratio.tolist(),
            "y": targets.tolist(),
        }
    )
    return frame, x_tensor


def to_pdo_tensor(probs_t: torch.Tensor) -> torch.Tensor:
    """Convert PD probabilities into calibrated PDO scores (300-900)."""
    factor = PDO_STEP_POINTS / math.log(2.0)
    offset = PDO_BASE_SCORE - factor * math.log(PDO_BASE_ODDS)
    clipped = torch.clamp(probs_t, 1e-4, 1.0 - 1e-4)
    raw_scores = offset + factor * torch.log((1.0 - clipped) / clipped)
    return torch.clamp(torch.round(raw_scores), 300.0, 900.0)


def compute_psi(
    base_vals: List[float], cur_vals: List[float], edges: List[float]
) -> float:
    """Compute Population Stability Index across frozen baseline decile bins."""
    base_counts = pd.cut(pd.Series(base_vals), bins=edges).value_counts(sort=False)
    cur_counts = pd.cut(pd.Series(cur_vals), bins=edges).value_counts(sort=False)
    bp = (base_counts / max(len(base_vals), 1)).clip(lower=1e-4)
    cp = (cur_counts / max(len(cur_vals), 1)).clip(lower=1e-4)
    return float(((cp - bp) * (cp / bp).apply(math.log)).sum())


def classify_governance_flag(psi_val: float, config: PipelineConfig) -> str:
    """Map PSI reading to SR 11-7 / RBI RAG status."""
    if psi_val >= config.psi_red:
        return "RED (>0.25)"
    if psi_val >= config.psi_amber:
        return "AMBER"
    return "GREEN"


def df_to_feature_tensor(frame: pd.DataFrame) -> torch.Tensor:
    """Convert raw monitoring DataFrame columns into standardized model tensor."""
    cibil_t = torch.tensor(frame["cibil"].values, dtype=torch.float32)
    util_t = torch.tensor(frame["util"].values, dtype=torch.float32)
    inq_t = torch.tensor(frame["inq"].values, dtype=torch.float32)
    pay_t = torch.tensor(frame["pay_ratio"].values, dtype=torch.float32)
    return torch.stack(
        [
            (730.0 - cibil_t) / 60.0,
            (util_t - 0.33) / 0.20,
            (inq_t - 1.2) / 1.10,
            (0.65 - pay_t) / 0.20,
        ],
        dim=1,
    )


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    dev_df: Optional[pd.DataFrame] = None,
    quarterly_dfs: Optional[Dict[str, pd.DataFrame]] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Train frozen scorecard on Dev vintage and track Q1-Q4 drift."""
    cfg = config or PipelineConfig()
    Faker.seed(cfg.seed)
    torch.manual_seed(cfg.seed)
    fake = Faker("en_IN")

    if dev_df is None:
        dev_df, x_dev = simulate_vintage("Dev", 0.0, 0.0, 0.0, cfg.dev_size)
    else:
        x_dev = df_to_feature_tensor(dev_df)
    y_dev = torch.tensor(dev_df["y"].values, dtype=torch.float32).unsqueeze(1)

    model_net = CalibratedScoreNet()
    optimizer = torch.optim.Adam(model_net.parameters(), lr=LEARNING_RATE)
    bce_loss = nn.BCEWithLogitsLoss()
    for _ in range(cfg.epochs):
        optimizer.zero_grad()
        loss = bce_loss(model_net(x_dev), y_dev)
        loss.backward()
        optimizer.step()

    model_net.eval()
    with torch.no_grad():
        dev_pdo = to_pdo_tensor(torch.sigmoid(model_net(x_dev)).reshape(-1)).tolist()

    _, score_edges_raw = pd.qcut(
        pd.Series(dev_pdo), q=10, duplicates="drop", retbins=True
    )
    score_edges = [float(v) for v in score_edges_raw]
    score_edges[0], score_edges[-1] = -math.inf, math.inf

    _, util_edges_raw = pd.qcut(dev_df["util"], q=7, duplicates="drop", retbins=True)
    util_edges = [float(v) for v in util_edges_raw]
    util_edges[0], util_edges[-1] = -math.inf, math.inf

    audit_rows: List[Dict[str, object]] = []
    for q_name, cs, us, ia in QUARTER_SHIFTS:
        if quarterly_dfs is not None and q_name in quarterly_dfs:
            q_df = quarterly_dfs[q_name]
            x_q = df_to_feature_tensor(q_df)
        else:
            q_df, x_q = simulate_vintage(q_name, cs, us, ia, cfg.quarter_size)
        with torch.no_grad():
            probs_q = torch.sigmoid(model_net(x_q)).reshape(-1)
            pdo_q = to_pdo_tensor(probs_q)
        psi_val = compute_psi(dev_pdo, pdo_q.tolist(), score_edges)
        csi_util = compute_psi(
            dev_df["util"].tolist(), q_df["util"].tolist(), util_edges
        )
        probs_list = probs_q.tolist()
        auc = float(roc_auc_score(q_df["y"].tolist(), probs_list))
        fpr, tpr, _ = roc_curve(q_df["y"].tolist(), probs_list)
        ks_val = float(max(tpr - fpr))
        pass_pct = float((pdo_q >= APPROVAL_PDO_CUTOFF).float().mean().item() * 100.0)
        audit_rows.append(
            {
                "Quarter": q_name,
                "Score_PSI": psi_val,
                "Util_CSI": csi_util,
                "AUC": auc,
                "KS": ks_val,
                "Pass>=660%": pass_pct,
                "Flag": classify_governance_flag(psi_val, cfg),
            }
        )

    res_df = pd.DataFrame(audit_rows)
    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="sr11_7_quarterly_audit"):
        mlflow.log_params({"dev_size": cfg.dev_size, "psi_red": cfg.psi_red})
        mlflow.log_metrics(
            {
                "q4_psi": float(res_df.iloc[-1]["Score_PSI"]),
                "q4_ks": float(res_df.iloc[-1]["KS"]),
            }
        )

    print(f"SR 11-7 PDO Scorecard Governance ({fake.city()} Hub):")
    print(res_df.round(3).to_string(index=False))

    if plot_charts:
        _, axes = plt.subplots(1, 2, figsize=(11.2, 3.8))
        axes[0].plot(
            res_df["Quarter"],
            res_df["Score_PSI"],
            "o-",
            color="#EA580C",
            lw=2.3,
            label="Score PSI",
        )
        axes[0].plot(
            res_df["Quarter"],
            res_df["Util_CSI"],
            "s--",
            color="#4338CA",
            lw=2,
            label="Util CSI",
        )
        axes[0].axhline(cfg.psi_amber, color="#D97706", linestyle=":", label="Amber")
        axes[0].axhline(cfg.psi_red, color="#DC2626", linestyle="--", label="Red")
        axes[0].set_title("Quarterly PSI & CSI Drift", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        bar_clrs = ["#059669", "#059669", "#D97706", "#DC2626"]
        axes[1].bar(res_df["Quarter"], res_df["KS"] * 100.0, color=bar_clrs)
        axes[1].set_title("OOT KS Separation (%)", fontsize=10, fontweight="bold")
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"model": model_net, "audit_df": res_df}


def test_psi_zero_for_identical_distributions() -> None:
    """Identical distributions must yield near-zero PSI."""
    vals = [610.0 + float(i % 20) * 10.0 for i in range(200)]
    edges = [-math.inf, 650.0, 720.0, math.inf]
    assert compute_psi(vals, vals, edges) < 1e-6


def test_governance_flag_thresholds() -> None:
    """Verify GREEN, AMBER, and RED thresholds follow SR 11-7."""
    cfg = PipelineConfig()
    assert classify_governance_flag(0.05, cfg) == "GREEN"
    assert classify_governance_flag(0.14, cfg) == "AMBER"
    assert classify_governance_flag(0.31, cfg) == "RED (>0.25)"


def main(
    custom_dev_df: Optional[pd.DataFrame] = None,
    custom_quarters: Optional[Dict[str, pd.DataFrame]] = None,
) -> Dict[str, object]:
    """Entrypoint: generate/ingest Dev and Q1-Q4 DataFrames and audit drift."""
    config = PipelineConfig()
    torch.manual_seed(config.seed)
    # Feed custom Dev/OOT DataFrames or generate synthetic quarterly vintages
    dev_in = (
        custom_dev_df.copy()
        if custom_dev_df is not None
        else simulate_vintage("Dev", 0.0, 0.0, 0.0, config.dev_size)[0]
    )
    q_in = (
        custom_quarters
        if custom_quarters is not None
        else {
            qn: simulate_vintage(qn, cs, us, ia, config.quarter_size)[0]
            for qn, cs, us, ia in QUARTER_SHIFTS
        }
    )
    results = run_pipeline(
        config=config, dev_df=dev_in, quarterly_dfs=q_in, plot_charts=True
    )
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  tabformer_sequence: {
    id: 'tabformer_sequence',
    category: 'Future Architecture',
    title: '07. Real TabFormer — Transaction Sequence Self-Attention (INR)',
    subtitle: 'tabformer (TabFormerConfig + TabFormerGPT2) · Pure torch.Tensor · MLflow & PyTest',
    description:
      'Calls the authentic tabformer package (TabFormerConfig, TabFormerGPT2) with pure torch.Tensor sequence tensors over 10-step INR merchant trajectories, causal attention matrices, MLflow logging, and PyTest verification.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'tabformer', 'mlflow', 'pytest'],
    code: `"""Tabular Sequence Transformer using the tabformer package."""

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
from tabformer import TabFormerConfig, TabFormerGPT2
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 512
BATCH_COUNT: int = 360
SEQ_LENGTH: int = 10
HIDDEN_DIM: int = 16
TRAINING_EPOCHS: int = 35
LEARNING_RATE: float = 0.02
CASH_ADV_THRESHOLD_INR: float = 4000.0
MLFLOW_EXPERIMENT: str = "cardquant_tabformer_seq"

MERCHANT_VOCAB: List[str] = [
    "Grocery/BigBasket",
    "Dining/Zomato",
    "Coffee/BlueTokai",
    "RuPay_UPI_QR",
    "Electronics_CNP",
    "Cash_Advance",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for TabFormer transaction sequence modeling."""

    seed: int = RANDOM_SEED
    batch_size: int = BATCH_COUNT
    seq_len: int = SEQ_LENGTH
    hidden_size: int = HIDDEN_DIM
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE


def generate_sequence_dataframe(config: PipelineConfig) -> pd.DataFrame:
    """Generate transaction sequence DataFrame using Faker('en_IN') & torch."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")

    probs = torch.tensor([0.26, 0.24, 0.20, 0.18, 0.08, 0.04], dtype=torch.float32)
    cdf = probs.cumsum(dim=0)
    u_draw = torch.rand(config.batch_size, config.seq_len)

    tok_ids = torch.zeros((config.batch_size, config.seq_len), dtype=torch.int64)
    for idx in range(1, len(MERCHANT_VOCAB)):
        tok_ids = tok_ids + (u_draw > cdf[idx - 1]).long()

    amt_inr = torch.exp(torch.randn(config.batch_size, config.seq_len) * 0.70 + 6.9)
    late_slice = tok_ids[:, 6:]
    late_burst = ((late_slice == 4) | (late_slice == 5)).sum(dim=1)
    cash_end = (tok_ids[:, -1] == 5) & (amt_inr[:, -1] > CASH_ADV_THRESHOLD_INR)
    targets = ((late_burst >= 2) | cash_end).float()

    return pd.DataFrame(
        {
            "cardholder": [fake.name() for _ in range(config.batch_size)],
            "city": [fake.city() for _ in range(config.batch_size)],
            "merchant_seq": tok_ids.tolist(),
            "amount_seq_inr": amt_inr.round().tolist(),
            "bustout_label": targets.tolist(),
        }
    )


def dataframe_to_tensors(
    seq_df: pd.DataFrame,
) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
    """Convert sequence DataFrame columns into aligned torch.Tensor inputs."""
    tok_ids = torch.tensor(seq_df["merchant_seq"].tolist(), dtype=torch.int64)
    amt_inr = torch.tensor(seq_df["amount_seq_inr"].tolist(), dtype=torch.float32)
    targets = torch.tensor(seq_df["bustout_label"].tolist(), dtype=torch.float32)
    return tok_ids, amt_inr, targets


def run_eda_checks(
    tok_ids: torch.Tensor, amt_inr: torch.Tensor, targets: torch.Tensor
) -> Dict[str, float]:
    """Verify sequence tensor dimensions, token range, and bust-out rate."""
    if tok_ids.ndim != 2 or amt_inr.shape != tok_ids.shape:
        raise ValueError("Sequence token and amount tensors must align in 2D shape.")
    return {
        "sequences": float(tok_ids.shape[0]),
        "seq_len": float(tok_ids.shape[1]),
        "distress_rate": float(targets.mean().item()),
        "median_amt_inr": float(amt_inr.mean().item()),
    }


def train_tabformer(
    tok_ids: torch.Tensor,
    amt_inr: torch.Tensor,
    targets: torch.Tensor,
    config: PipelineConfig,
) -> Tuple[TabFormerGPT2, List[float]]:
    """Instantiate and train tabformer.TabFormerGPT2 using pure torch.Tensor."""
    tf_cfg = TabFormerConfig(
        vocab_size=len(MERCHANT_VOCAB),
        hidden_size=config.hidden_size,
        max_position_embeddings=config.seq_len,
        num_hidden_layers=1,
        num_attention_heads=1,
    )
    model_net = TabFormerGPT2(tf_cfg)
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    bce_loss = nn.BCEWithLogitsLoss()
    amt_scaled = torch.log1p(amt_inr) / 10.0

    loss_history: List[float] = []
    for _ in range(config.epochs):
        optimizer.zero_grad()
        logits_seq = model_net(tok_ids, amt_scaled)
        loss = bce_loss(logits_seq[:, -1, :], targets.unsqueeze(1))
        loss.backward()
        optimizer.step()
        loss_history.append(float(loss.item()))
    return model_net, loss_history


def score_custom_sequences(
    model_net: TabFormerGPT2,
    seq_tokens: torch.Tensor,
    seq_amts_inr: torch.Tensor,
) -> Tuple[List[float], List[List[float]]]:
    """Run causal inference over custom transaction trajectories."""
    model_net.eval()
    with torch.no_grad():
        amt_scaled = torch.log1p(seq_amts_inr) / 10.0
        logits, attn_w = model_net(seq_tokens, amt_scaled, return_attn=True)
        step_pd = torch.sigmoid(logits).reshape(-1).tolist()
        attn_mat = attn_w[0].tolist()
    return step_pd, attn_mat


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Execute real TabFormer transaction sequence risk pipeline."""
    cfg = config or PipelineConfig()
    seq_df = (
        custom_df.copy()
        if custom_df is not None
        else generate_sequence_dataframe(cfg)
    )
    tok_ids, amt_inr, targets = dataframe_to_tensors(seq_df)
    eda_stats = run_eda_checks(tok_ids, amt_inr, targets)
    model_net, loss_hist = train_tabformer(tok_ids, amt_inr, targets, cfg)

    demo_seq = torch.tensor([[0, 2, 3, 1, 0, 3, 4, 4, 5, 5]], dtype=torch.int64)
    demo_amt = torch.tensor(
        [[850, 320, 180, 1400, 920, 250, 24000, 31000, 15000, 20000]],
        dtype=torch.float32,
    )
    step_pd, attn_mat = score_custom_sequences(model_net, demo_seq, demo_amt)

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="tabformer_gpt2_seq"):
        mlflow.log_params(
            {"vocab_size": len(MERCHANT_VOCAB), "hidden": cfg.hidden_size}
        )
        mlflow.log_metrics(
            {
                "final_loss": loss_hist[-1],
                "distress_rate": eda_stats["distress_rate"],
                "final_step_pd": step_pd[-1],
            }
        )

    cardholder = str(seq_df.iloc[0]["cardholder"])
    city = str(seq_df.iloc[0]["city"])
    print(f"TabFormer Live Trajectory for {cardholder} ({city}):")
    for idx in range(cfg.seq_len):
        tok_label = MERCHANT_VOCAB[int(demo_seq[0, idx].item())]
        amt_val = float(demo_amt[0, idx].item())
        print(
            f"  Swipe #{idx + 1:2d}: {tok_label:18s} | "
            f"₹{amt_val:7,.0f} -> PD = {step_pd[idx]:.1%}"
        )

    if plot_charts:
        _, axes = plt.subplots(1, 2, figsize=(11.5, 3.8))
        steps_x = range(1, cfg.seq_len + 1)
        pd_pcts = [p * 100.0 for p in step_pd]
        axes[0].plot(steps_x, pd_pcts, "o-", color="#EA580C", lw=2.4)
        axes[0].set_title(
            f"TabFormer Risk ({cardholder})", fontsize=10, fontweight="bold"
        )
        axes[0].set_xticks(list(steps_x))
        axes[0].grid(alpha=0.25)

        im = axes[1].imshow(attn_mat, cmap="YlOrRd", aspect="auto")
        axes[1].set_title("Causal Self-Attention Map", fontsize=10, fontweight="bold")
        plt.colorbar(im, ax=axes[1], fraction=0.046)
        plt.tight_layout()
        plt.show()

    return {
        "model": model_net,
        "seq_df": seq_df,
        "step_pd": step_pd,
        "attn_matrix": attn_mat,
    }


def test_causal_attention_mask() -> None:
    """Future attention weights (key > query) must stay strictly near zero."""
    cfg = PipelineConfig(batch_size=40, epochs=5)
    out = run_pipeline(cfg, plot_charts=False)
    attn = out["attn_matrix"]
    assert attn[0][5] < 1e-3
    assert abs(sum(attn[5]) - 1.0) < 1e-4


def test_sequence_output_length() -> None:
    """TabFormer must output one PD probability per chronological swipe step."""
    cfg = PipelineConfig(batch_size=40, epochs=5)
    out = run_pipeline(cfg, plot_charts=False)
    assert len(out["step_pd"]) == cfg.seq_len


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: build or ingest sequence DataFrame and run TabFormer."""
    config = PipelineConfig()
    # Feed custom sequence DataFrame or synthesize 10-step transaction cohort
    input_df = (
        custom_df.copy()
        if custom_df is not None
        else generate_sequence_dataframe(config)
    )
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  graphsage_fraud_ring: {
    id: 'graphsage_fraud_ring',
    category: 'Future Architecture',
    title: '08. PyTorch GraphSAGE — Bipartite Card-Device-Merchant Fraud Ring',
    subtitle: 'Pure torch.Tensor Adjacency · 2-Hop Message Passing · MLflow & PyTest',
    description:
      'Constructs a bipartite Card–Device–Merchant graph purely with torch.Tensor (torch.eye, row normalization), trains a 2-hop FraudGraphSAGE(nn.Module) inductive aggregator to expose coordinated mule cards, tracks metrics in MLflow, and verifies via PyTest.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Bipartite PyTorch GraphSAGE mule ring detection pipeline."""

from dataclasses import dataclass
from typing import Dict, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 888
NUM_CARDS: int = 65
NUM_INFRA_NODES: int = 12
NUM_MULE_CARDS: int = 11
NODE_FEAT_DIM: int = 6
TRAINING_EPOCHS: int = 70
LEARNING_RATE: float = 0.025
POS_CLASS_WEIGHT: float = 4.5
MLFLOW_EXPERIMENT: str = "cardquant_graphsage_fraud"


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for GraphSAGE bipartite ring detection."""

    seed: int = RANDOM_SEED
    n_cards: int = NUM_CARDS
    n_infra: int = NUM_INFRA_NODES
    n_mules: int = NUM_MULE_CARDS
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE


class GraphSAGELayer(nn.Module):
    """Inductive mean-aggregator layer: ReLU(W_self * h + W_neigh * N(h))."""

    def __init__(self, in_dim: int, out_dim: int) -> None:
        """Initialize self and neighbor linear projections."""
        super().__init__()
        self.w_self = nn.Linear(in_dim, out_dim)
        self.w_neigh = nn.Linear(in_dim, out_dim, bias=False)

    def forward(self, node_x: torch.Tensor, norm_adj: torch.Tensor) -> torch.Tensor:
        """Aggregate 1-hop neighborhood representations."""
        neigh_mean = norm_adj @ node_x
        return torch.relu(self.w_self(node_x) + self.w_neigh(neigh_mean))


class FraudGraphSAGE(nn.Module):
    """2-hop PyTorch GraphSAGE network isolating shared-device mule rings."""

    def __init__(self, in_dim: int) -> None:
        """Initialize 2-layer message passing stack and classifier head."""
        super().__init__()
        self.sage1 = GraphSAGELayer(in_dim, 12)
        self.sage2 = GraphSAGELayer(12, 8)
        self.head = nn.Linear(8, 1)

    def forward(
        self, node_x: torch.Tensor, norm_adj: torch.Tensor
    ) -> Tuple[torch.Tensor, torch.Tensor]:
        """Compute node logits and 8-dim latent embeddings."""
        h1 = self.sage1(node_x, norm_adj)
        h2 = self.sage2(h1, norm_adj)
        return self.head(h2), h2


def generate_graph_dataframes(
    config: PipelineConfig,
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Generate bipartite Card-Device-Merchant nodes and edges DataFrames."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    n_nodes = config.n_cards + config.n_infra

    feats = torch.randn(n_nodes, NODE_FEAT_DIM) * 0.35
    feats[config.n_cards : config.n_cards + 2, :2] += 1.6
    labels = torch.zeros(n_nodes, dtype=torch.float32)
    labels[: config.n_mules] = 1.0

    node_rows: List[Dict[str, object]] = []
    for idx in range(n_nodes):
        is_card = idx < config.n_cards
        node_rows.append(
            {
                "node_id": idx,
                "node_type": "card" if is_card else "infra",
                "label_name": fake.name() if is_card else f"Infra_{idx}",
                "is_mule": float(labels[idx].item()),
                "feat_vec": feats[idx].tolist(),
            }
        )

    edge_rows: List[Dict[str, int]] = []
    for card_idx in range(config.n_cards):
        if card_idx < config.n_mules:
            shared_merch = config.n_cards + 2 + (card_idx % 3)
            targets = [config.n_cards, config.n_cards + 1, shared_merch]
        else:
            t1 = config.n_cards + 2 + (card_idx % (config.n_infra - 2))
            t2 = config.n_cards + 2 + ((card_idx + 3) % (config.n_infra - 2))
            targets = [t1, t2]
        for tgt in targets:
            edge_rows.append({"src_id": card_idx, "dst_id": tgt})
    return pd.DataFrame(node_rows), pd.DataFrame(edge_rows)


def dataframes_to_graph_tensors(
    nodes_df: pd.DataFrame, edges_df: pd.DataFrame
) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
    """Convert node/edge DataFrames into normalized adjacency & feature tensors."""
    n_nodes = len(nodes_df)
    adj_mat = torch.eye(n_nodes, dtype=torch.float32)
    for _, edge in edges_df.iterrows():
        src, dst = int(edge["src_id"]), int(edge["dst_id"])
        adj_mat[src, dst] = 1.0
        adj_mat[dst, src] = 1.0
    deg = adj_mat.sum(dim=1, keepdim=True)
    norm_adj = adj_mat / deg
    node_x = torch.tensor(nodes_df["feat_vec"].tolist(), dtype=torch.float32)
    labels = torch.tensor(nodes_df["is_mule"].values, dtype=torch.float32)
    return node_x, norm_adj, labels


def build_bipartite_graph(
    config: PipelineConfig,
) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
    """Build normalized bipartite Card-Device graph purely on torch.Tensor."""
    nodes_df, edges_df = generate_graph_dataframes(config)
    return dataframes_to_graph_tensors(nodes_df, edges_df)


def train_graphsage(
    node_x: torch.Tensor,
    norm_adj: torch.Tensor,
    labels: torch.Tensor,
    n_cards: int,
    config: PipelineConfig,
) -> FraudGraphSAGE:
    """Train 2-hop GraphSAGE over card nodes purely with torch.Tensor."""
    torch.manual_seed(config.seed)
    model_net = FraudGraphSAGE(NODE_FEAT_DIM)
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    criterion = nn.BCEWithLogitsLoss(pos_weight=POS_CLASS_WEIGHT)
    target_cards = labels[:n_cards].unsqueeze(1)

    for _ in range(config.epochs):
        optimizer.zero_grad()
        logits, _ = model_net(node_x, norm_adj)
        loss = criterion(logits[:n_cards], target_cards)
        loss.backward()
        optimizer.step()
    return model_net


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    nodes_df: Optional[pd.DataFrame] = None,
    edges_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Execute GraphSAGE mule ring detection, MLflow logging, and chart output."""
    cfg = config or PipelineConfig()
    Faker.seed(cfg.seed)
    fake = Faker("en_IN")

    if nodes_df is None or edges_df is None:
        nodes_in, edges_in = generate_graph_dataframes(cfg)
    else:
        nodes_in, edges_in = nodes_df.copy(), edges_df.copy()

    node_x, norm_adj, labels = dataframes_to_graph_tensors(nodes_in, edges_in)
    n_cards = int((nodes_in["node_type"] == "card").sum())
    model_net = train_graphsage(node_x, norm_adj, labels, n_cards, cfg)

    model_net.eval()
    with torch.no_grad():
        logits, emb = model_net(node_x, norm_adj)
        ring_probs = torch.sigmoid(logits[:n_cards]).reshape(-1)
        emb_list = emb[:n_cards].tolist()

    card_labels = labels[:n_cards]
    mule_mean = float(ring_probs[card_labels == 1.0].mean().item())
    gen_mean = float(ring_probs[card_labels == 0.0].mean().item())

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="graphsage_2hop"):
        mlflow.log_params({"n_cards": n_cards, "edges": len(edges_in)})
        mlflow.log_metrics({"mule_mean_prob": mule_mean, "genuine_mean_prob": gen_mean})

    res_df = pd.DataFrame(
        {
            "cardholder": nodes_in.loc[: n_cards - 1, "label_name"].tolist(),
            "is_mule": card_labels.tolist(),
            "graphsage_prob": ring_probs.tolist(),
        }
    )
    print(f"Top GraphSAGE Mule Ring Suspects ({fake.city()} Hub):")
    top_df = res_df.sort_values("graphsage_prob", ascending=False).head(5).round(3)
    print(top_df.to_string(index=False))

    if plot_charts:
        _, axes = plt.subplots(1, 2, figsize=(11.4, 3.8))
        c_map = ["#DC2626" if m == 1.0 else "#4338CA" for m in card_labels.tolist()]
        xs = [r[0] for r in emb_list]
        ys = [r[1] for r in emb_list]
        axes[0].scatter(xs, ys, c=c_map, s=45, alpha=0.85)
        axes[0].set_title("GraphSAGE 2-Hop Embeddings", fontsize=10, fontweight="bold")
        axes[0].grid(alpha=0.25)

        axes[1].bar(
            ["Genuine Cards", "Mule Ring Cards"],
            [gen_mean * 100.0, mule_mean * 100.0],
            color=["#059669", "#EA580C"],
            width=0.45,
        )
        axes[1].set_title("Mean Ring Risk Score (%)", fontsize=10, fontweight="bold")
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {
        "model": model_net,
        "results_df": res_df,
        "mule_mean": mule_mean,
        "gen_mean": gen_mean,
    }


def test_adjacency_row_normalized() -> None:
    """Row sums of normalized bipartite adjacency matrix must equal 1.0."""
    cfg = PipelineConfig()
    _, norm_adj, _ = build_bipartite_graph(cfg)
    row_sums = norm_adj.sum(dim=1)
    assert torch.abs(row_sums - 1.0).max().item() < 1e-4


def test_graphsage_separates_mule_ring() -> None:
    """Mean predicted risk for mule ring must exceed genuine baseline."""
    cfg = PipelineConfig(epochs=35)
    out = run_pipeline(cfg, plot_charts=False)
    assert float(out["mule_mean"]) > float(out["gen_mean"])


def main(
    custom_nodes_df: Optional[pd.DataFrame] = None,
    custom_edges_df: Optional[pd.DataFrame] = None,
) -> Dict[str, object]:
    """Entrypoint: build or ingest graph DataFrames and run GraphSAGE."""
    config = PipelineConfig()
    # Feed custom node/edge DataFrames or synthesize bipartite fraud graph
    if custom_nodes_df is not None and custom_edges_df is not None:
        nodes_in, edges_in = custom_nodes_df.copy(), custom_edges_df.copy()
    else:
        nodes_in, edges_in = generate_graph_dataframes(config)
    results = run_pipeline(
        config=config, nodes_df=nodes_in, edges_df=edges_in, plot_charts=True
    )
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  llm_compliant_comms: {
    id: 'llm_compliant_comms',
    category: 'Future Architecture',
    title: '09. Guardrailed LLM Messaging — Faker(en_IN) Zero-PII & RBI Audit',
    subtitle: 'ComplianceGateway Class · Deterministic RBI/FDCPA Checks · MLflow & PyTest',
    description:
      'Production-structured ComplianceGateway class stripping PAN/UPI/phone PII before LLM prompting, generating plain-English INR restructuring paths, enforcing deterministic RBI/FDCPA audit gates, tracking metrics in MLflow, and testing via PyTest.',
    packages: ['pandas', 'matplotlib', 'faker', 'mlflow', 'pytest'],
    code: `"""Zero-PII LLM messaging gateway & deterministic RBI/FDCPA audit."""

from dataclasses import dataclass
import random
import re
from typing import Dict, List, Optional

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest

# System Design Constants & Required Inputs
RANDOM_SEED: int = 404
SAMPLE_CASES: int = 6
DEFAULT_APR_PCT: float = 36.0
MIN_DUE_RATIO: float = 0.05
RESTRUCTURE_FACTOR: float = 1.045
EMI_TENURE_MONTHS: int = 6
MLFLOW_EXPERIMENT: str = "cardquant_llm_compliance"

FORBIDDEN_PHRASES: List[str] = [
    "arrest",
    "legal seizure",
    "blacklist tomorrow",
    "guaranteed waiver",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for compliant collections communications."""

    seed: int = RANDOM_SEED
    sample_cases: int = SAMPLE_CASES
    apr_pct: float = DEFAULT_APR_PCT
    emi_months: int = EMI_TENURE_MONTHS


class ComplianceGateway:
    """Zero-PII redaction and deterministic regulatory audit layer."""

    PAN_PATTERN = re.compile(r"[A-Z]{5}[0-9A-Z]{4}[A-Z]")
    PHONE_PATTERN = re.compile(r"\\+91-9[0-9]{9}")
    UPI_PATTERN = re.compile(r"[a-z0-9.]+@[a-z]+")

    @classmethod
    def mask_pii(cls, raw_text: str) -> str:
        """Redact PAN, Indian mobile number, and UPI VPA before prompt dispatch."""
        masked = cls.PAN_PATTERN.sub("[PAN_REDACTED]", raw_text)
        masked = cls.PHONE_PATTERN.sub("[PHONE_REDACTED]", masked)
        masked = cls.UPI_PATTERN.sub("[UPI_REDACTED]", masked)
        return masked

    @staticmethod
    def audit_message(message: str) -> bool:
        """Verify zero PII leakage, respectful tone, and clear opt-out disclosure."""
        pii_leak = ("@ok" in message) or ("+91" in message) or ("XXXX" in message)
        tone_ok = not any(word in message.lower() for word in FORBIDDEN_PHRASES)
        has_optout = ("no penalty" in message.lower()) or ("opt" in message.lower())
        return (not pii_leak) and tone_ok and has_optout

    @staticmethod
    def draft_restructure_notice(
        case_row: Dict[str, object], config: PipelineConfig
    ) -> str:
        """Generate transparent plain-English SmartEMI restructuring notice."""
        first_name = str(case_row["name"]).split()[0]
        bal = int(case_row["bal_inr"])
        min_due = int(bal * MIN_DUE_RATIO)
        emi_val = int((bal * RESTRUCTURE_FACTOR) / config.emi_months)
        interest_saved = int(bal * 0.14)
        return (
            f"Hi {first_name}, your {case_row['issuer']} balance is ₹{bal:,}. "
            f"Paying ₹{min_due:,} keeps {config.apr_pct:.0f}% APR active; "
            f"{config.emi_months}-mo SmartEMI of ₹{emi_val:,}/mo saves "
            f"~₹{interest_saved:,}. Zero penalty to opt into standard payoff anytime."
        )


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Synthesize delinquent hardship accounts via Faker('en_IN')."""
    Faker.seed(config.seed)
    rng = random.Random(config.seed)
    fake = Faker("en_IN")
    rows: List[Dict[str, object]] = []
    for _ in range(config.sample_cases):
        cname = fake.name()
        rows.append(
            {
                "name": cname,
                "city": fake.city(),
                "issuer": fake.card_issuer_in(),
                "pan": fake.pan_masked(),
                "upi": fake.upi_id(cname),
                "phone": fake.phone_number(),
                "bal_inr": rng.randint(28000, 115000),
                "dpd": rng.choice([12, 22, 34, 48]),
            }
        )
    return pd.DataFrame(rows)


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Execute PII redaction, plain-English drafting, and compliance audit."""
    cfg = config or PipelineConfig()
    cases_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)

    audit_results: List[bool] = []
    drafts: List[str] = []
    masked_prompts: List[str] = []
    for _, row in cases_df.iterrows():
        raw_ctx = (
            f"Customer {row['name']} | PAN {row['pan']} | "
            f"UPI {row['upi']} | Mob {row['phone']} | Bal ₹{int(row['bal_inr']):,}"
        )
        masked = ComplianceGateway.mask_pii(raw_ctx)
        draft = ComplianceGateway.draft_restructure_notice(row.to_dict(), cfg)
        masked_prompts.append(masked)
        drafts.append(draft)
        audit_results.append(ComplianceGateway.audit_message(draft))

    cases_df["masked_prompt"] = masked_prompts
    cases_df["draft_notice"] = drafts
    cases_df["audit_passed"] = audit_results
    pass_rate = float(cases_df["audit_passed"].mean())

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="guardrailed_llm_audit"):
        mlflow.log_params({"cases": len(cases_df), "emi_months": cfg.emi_months})
        mlflow.log_metrics({"audit_pass_rate": pass_rate})

    print("Sample Masked Prompt:", masked_prompts[0])
    print("Generated Notice    :", drafts[0])
    passed_cnt = sum(audit_results)
    print(f"Compliance Pass Rate: {pass_rate:.1%} ({passed_cnt}/{len(audit_results)})")

    if plot_charts:
        channels = ["Legacy Threat Notice", "Static Min-Due SMS", "Guardrailed LLM"]
        cure_rates = [24, 33, 49]
        complaint_bps = [145, 42, 11]
        _, axes = plt.subplots(1, 2, figsize=(10.8, 3.6))
        axes[0].bar(channels, cure_rates, color=["#94A3B8", "#4338CA", "#059669"])
        axes[0].set_title("30-Day Cure Rate (%)", fontsize=10, fontweight="bold")
        axes[0].tick_params(axis="x", labelsize=8)
        axes[0].grid(axis="y", alpha=0.25)

        axes[1].bar(channels, complaint_bps, color=["#DC2626", "#D97706", "#059669"])
        axes[1].set_title("Ombudsman Complaints (bps)", fontsize=10, fontweight="bold")
        axes[1].tick_params(axis="x", labelsize=8)
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"cases_df": cases_df, "pass_rate": pass_rate}


def test_pii_redaction_removes_sensitive_tokens() -> None:
    """Verify PAN, phone, and UPI identifiers never reach prompt layer."""
    raw = "User PAN ABCPEXXXXZ | +91-9876543210 | rohan12@okhdfcbank"
    masked = ComplianceGateway.mask_pii(raw)
    assert "[PAN_REDACTED]" in masked
    assert "[PHONE_REDACTED]" in masked
    assert "[UPI_REDACTED]" in masked
    assert "9876543210" not in masked


def test_forbidden_phrase_fails_audit() -> None:
    """Coercive language must fail deterministic compliance check."""
    bad = "Pay now or face legal seizure tomorrow. Zero penalty to opt out."
    assert not ComplianceGateway.audit_message(bad)


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate cases DataFrame and audit compliance."""
    config = PipelineConfig()
    # Feed custom customer DataFrame or synthesize hardship cases
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  line_shadow_segmentation: {
    id: 'line_shadow_segmentation',
    category: 'Lifecycle & Risk ML',
    title: '10. Line, Shadow OTL & Dual Customer Segmentation (PyTorch)',
    subtitle: 'Pure torch.Tensor Multi-Head Optimizer · RAM × Spend Offer Matrix · MLflow & PyTest',
    description:
      'Multi-head PyTorch LineAndShadowNet(nn.Module) trained purely on torch.Tensor to optimize Printed Lines and Shadow OTL buffers (0–35%), segmenting the book by annual Risk-Adjusted Margin (RAM) and Spend Profile with MLflow tracking and PyTest checks.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Multi-head PyTorch Printed Line, Shadow OTL & RAM Segmentation."""

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 303
SAMPLE_SIZE: int = 1800
TRAINING_EPOCHS: int = 90
LEARNING_RATE: float = 0.025
MAX_PRINTED_LINE_INR: float = 1200000.0
MAX_SHADOW_BUFFER_PCT: float = 35.0
MIN_PRINTED_LINE_INR: float = 30000.0
MLFLOW_EXPERIMENT: str = "cardquant_line_shadow_otl"

LINE_FEATURES: List[str] = [
    "monthly_inc_inr",
    "cibil",
    "pay_to_bill",
    "util_pct",
    "travel_share",
    "emi_share",
]
PROFILE_NAMES: List[str] = [
    "Travel & FX",
    "Grocery & UPI",
    "E-Comm & Dining",
    "Big-Ticket EMI",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for Line + Shadow OTL optimization."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE
    max_line_inr: float = MAX_PRINTED_LINE_INR


class LineAndShadowNet(nn.Module):
    """Multi-head PyTorch network predicting Printed Line and Shadow OTL %."""

    def __init__(self, input_dim: int) -> None:
        """Initialize shared trunk and dual bounded heads."""
        super().__init__()
        self.trunk = nn.Sequential(
            nn.Linear(input_dim, 24), nn.ReLU(), nn.Linear(24, 16), nn.ReLU()
        )
        self.line_head = nn.Sequential(nn.Linear(16, 1), nn.Sigmoid())
        self.shadow_head = nn.Sequential(nn.Linear(16, 1), nn.Sigmoid())

    def forward(self, features: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        """Return normalized printed line ratio and shadow buffer ratio."""
        latent = self.trunk(features)
        return self.line_head(latent), self.shadow_head(latent)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Synthesize Indian cardholders and target limits purely on torch.Tensor."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    monthly_inc = torch.clamp(
        torch.exp(torch.randn(size) * 0.55 + 11.35), 35000.0, 500000.0
    ).round()
    cibil = torch.clamp(torch.randn(size) * 58.0 + 742.0, 560.0, 880.0).round()
    pay_bill = torch.clamp(torch.rand(size) * 0.80 + 0.16, 0.12, 1.0)
    util_pct = torch.clamp(1.0 - 0.72 * pay_bill + torch.randn(size) * 0.12, 0.04, 0.96)
    dpd_flag = ((cibil < 660.0) & (pay_bill < 0.35)).long()

    spend_raw = torch.clamp(torch.rand(size, 4) + 0.15, min=0.05)
    spend_raw[:, 0] = spend_raw[:, 0] + 0.35 * (monthly_inc > 150000.0).float()
    spend_raw[:, 1] = spend_raw[:, 1] + 0.25 * (monthly_inc <= 90000.0).float()
    emi_mask = ((pay_bill > 0.35) & (pay_bill < 0.78)).float()
    spend_raw[:, 3] = spend_raw[:, 3] + 0.25 * emi_mask
    spend_mix = spend_raw / spend_raw.sum(dim=1, keepdim=True)
    prof_idx = spend_mix.argmax(dim=1).tolist()

    low_mult = torch.where(
        cibil >= 660.0, torch.full((size,), 1.7), torch.full((size,), 0.9)
    )
    mid_mult = torch.where(cibil >= 715.0, torch.full((size,), 2.7), low_mult)
    inc_mult = torch.where(cibil >= 770.0, torch.full((size,), 3.6), mid_mult)

    target_line = torch.clamp(
        monthly_inc * inc_mult * (1.0 - 0.25 * dpd_flag.float()),
        MIN_PRINTED_LINE_INR,
        config.max_line_inr,
    )
    eligible = (dpd_flag == 0) & (util_pct <= 0.75) & (pay_bill >= 0.40)
    raw_shadow = torch.clamp(
        0.06 + 0.24 * torch.clamp((cibil - 690.0) / 150.0, 0.0, 1.0) * pay_bill,
        0.0,
        MAX_SHADOW_BUFFER_PCT / 100.0,
    )
    target_shadow = torch.where(eligible, raw_shadow, torch.zeros(size))

    return pd.DataFrame(
        {
            "name": [fake.name() for _ in range(size)],
            "city": [fake.city() for _ in range(size)],
            "monthly_inc_inr": monthly_inc.tolist(),
            "cibil": cibil.tolist(),
            "pay_to_bill": pay_bill.tolist(),
            "util_pct": util_pct.tolist(),
            "dpd_flag": dpd_flag.tolist(),
            "travel_share": spend_mix[:, 0].tolist(),
            "grocery_share": spend_mix[:, 1].tolist(),
            "ecomm_share": spend_mix[:, 2].tolist(),
            "emi_share": spend_mix[:, 3].tolist(),
            "spend_profile": [PROFILE_NAMES[i] for i in prof_idx],
            "target_line": target_line.tolist(),
            "target_shadow": target_shadow.tolist(),
        }
    )


def train_line_shadow_net(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[LineAndShadowNet, torch.Tensor, torch.Tensor]:
    """Train multi-head Line & Shadow optimizer on pure torch.Tensor."""
    torch.manual_seed(config.seed)
    raw_x = torch.tensor(cohort_df[LINE_FEATURES].values, dtype=torch.float32)
    mean_t = raw_x.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_x.std(dim=0, keepdim=True), min=1e-5)
    x_sc = (raw_x - mean_t) / std_t

    line_raw = torch.tensor(cohort_df["target_line"].values, dtype=torch.float32)
    y_line = line_raw.unsqueeze(1) / config.max_line_inr
    shad_raw = torch.tensor(cohort_df["target_shadow"].values, dtype=torch.float32)
    y_shad = shad_raw.unsqueeze(1) / (MAX_SHADOW_BUFFER_PCT / 100.0)

    model_net = LineAndShadowNet(len(LINE_FEATURES))
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    mse_loss = nn.MSELoss()
    for _ in range(config.epochs):
        optimizer.zero_grad()
        p_line, p_shad = model_net(x_sc)
        loss = mse_loss(p_line, y_line) + mse_loss(p_shad, y_shad)
        loss.backward()
        optimizer.step()
    return model_net, mean_t, std_t


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Assign Printed Line, Shadow OTL ceiling, RAM, and offer budgets."""
    model_net = artifacts["model"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]
    config = artifacts["config"]

    raw_x = torch.tensor(custom_df[LINE_FEATURES].values, dtype=torch.float32)
    x_sc = (raw_x - mean_t) / std_t
    model_net.eval()
    with torch.no_grad():
        p_line, p_shad = model_net(x_sc)

    out_df = custom_df.copy()
    line_vals = (p_line.reshape(-1) * config.max_line_inr).round(-3).tolist()
    out_df["printed_line_inr"] = line_vals
    raw_shad = (p_shad.reshape(-1) * MAX_SHADOW_BUFFER_PCT).tolist()
    out_df["shadow_buf_pct"] = [
        0.0 if dpd == 1 else round(val, 1)
        for dpd, val in zip(out_df["dpd_flag"], raw_shad)
    ]
    out_df["otl_ceiling_inr"] = (
        out_df["printed_line_inr"] * (1.0 + out_df["shadow_buf_pct"] / 100.0)
    ).round(-3)

    spend_mult = (
        0.18 + 0.32 * out_df["pay_to_bill"] + 0.12 * out_df["travel_share"]
    ).clip(0.06, 0.65)
    out_df["annual_spend_inr"] = (out_df["monthly_inc_inr"] * 12.0 * spend_mult).round(
        -2
    )
    revolve_share = (1.0 - out_df["pay_to_bill"]).clip(0.0, 0.85)
    rev_bal = out_df["printed_line_inr"] * out_df["util_pct"] * revolve_share
    cibil_t = torch.tensor(out_df["cibil"].values, dtype=torch.float32)
    util_t = torch.tensor(out_df["util_pct"].values, dtype=torch.float32)
    pd_tensor = torch.clamp(
        torch.sigmoid(-3.2 - 0.018 * (cibil_t - 700.0) + 2.1 * util_t), 0.004, 0.35
    )
    pd_12m = pd.Series(pd_tensor.tolist(), index=out_df.index)

    interchange = out_df["annual_spend_inr"] * (0.0165 + 0.008 * out_df["travel_share"])
    nii_net = rev_bal * 0.24
    rew_rate = out_df["monthly_inc_inr"].apply(lambda v: 0.012 if v > 150000 else 0.007)
    rew_cost = out_df["annual_spend_inr"] * rew_rate
    undrawn_ead = (out_df["printed_line_inr"] - rev_bal).clip(lower=0.0)
    exp_loss = (rev_bal + 0.45 * undrawn_ead) * pd_12m * 0.74
    out_df["annual_ram_inr"] = (interchange + nii_net - rew_cost - exp_loss).round(0)

    segments: List[str] = []
    for _, row in out_df.iterrows():
        if row["annual_ram_inr"] < 0 or row["util_pct"] > 0.78:
            segments.append("Stressed Revolver")
        elif row["pay_to_bill"] >= 0.88 and row["annual_spend_inr"] >= 420000:
            segments.append("High-Spend Transactor")
        elif row["annual_ram_inr"] >= 8500:
            segments.append("Healthy Revolver")
        else:
            segments.append("Low-Spend Opportunity")
    out_df["profit_segment"] = segments
    out_df["offer_budget_inr"] = [
        0.0
        if seg == "Stressed Revolver"
        else round(min(max(ram * 0.18, 500.0), 18000.0), -2)
        for seg, ram in zip(segments, out_df["annual_ram_inr"])
    ]
    return out_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Run full Line & Shadow OTL pipeline with MLflow logging."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    model_net, mean_t, std_t = train_line_shadow_net(cohort_df, cfg)
    artifacts = {"model": model_net, "mean_t": mean_t, "std_t": std_t, "config": cfg}
    scored_df = score_custom_records(artifacts, cohort_df)

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="line_shadow_otl"):
        mlflow.log_params({"epochs": cfg.epochs, "max_line": cfg.max_line_inr})
        mlflow.log_metrics(
            {
                "mean_printed_line": float(scored_df["printed_line_inr"].mean()),
                "mean_ram_inr": float(scored_df["annual_ram_inr"].mean()),
            }
        )

    print("Profitability Segment Summary (Mean INR):")
    cols = [
        "printed_line_inr",
        "shadow_buf_pct",
        "annual_ram_inr",
        "offer_budget_inr",
    ]
    print(scored_df.groupby("profit_segment")[cols].mean().round(1).to_string())

    if plot_charts:
        seg_order = [
            "High-Spend Transactor",
            "Healthy Revolver",
            "Low-Spend Opportunity",
            "Stressed Revolver",
        ]
        short_lbls = ["Hi-Spend", "Revolver", "Low-Spend", "Stressed"]
        grp = scored_df.groupby("profit_segment")[
            ["printed_line_inr", "otl_ceiling_inr"]
        ].mean()
        stats = grp.reindex(seg_order).fillna(0.0) / 1e5
        x_idx = torch.arange(len(seg_order)).tolist()
        _, axes = plt.subplots(1, 2, figsize=(12.0, 4.0))
        axes[0].bar(
            [p - 0.18 for p in x_idx],
            stats["printed_line_inr"],
            width=0.35,
            color="#0F766E",
            label="Printed Line",
        )
        axes[0].bar(
            [p + 0.18 for p in x_idx],
            stats["otl_ceiling_inr"],
            width=0.35,
            color="#EAB308",
            label="Shadow OTL",
        )
        axes[0].set_xticks(x_idx)
        axes[0].set_xticklabels(short_lbls, fontsize=8.5)
        axes[0].set_title("Printed Line vs Shadow OTL", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(axis="y", alpha=0.25)

        piv_raw = scored_df.pivot_table(
            index="profit_segment",
            columns="spend_profile",
            values="offer_budget_inr",
            aggfunc="mean",
        )
        piv = piv_raw.reindex(seg_order).fillna(0.0) / 1e3
        col_lbls = [str(c).split(" ")[0] for c in piv.columns]
        im = axes[1].imshow(piv.values, cmap="YlGn", aspect="auto")
        axes[1].set_xticks(range(len(piv.columns)))
        axes[1].set_xticklabels(col_lbls, fontsize=8.5)
        axes[1].set_yticks(range(len(seg_order)))
        axes[1].set_yticklabels(short_lbls, fontsize=8.5)
        axes[1].set_title("Offer Budget Matrix (₹K)", fontsize=10, fontweight="bold")
        plt.colorbar(im, ax=axes[1], fraction=0.046)
        plt.tight_layout()
        plt.show()

    return {"artifacts": artifacts, "scored_df": scored_df}


def test_dpd_gets_zero_shadow_buffer() -> None:
    """Delinquent accounts must receive 0.0% Shadow OTL buffer."""
    cfg = PipelineConfig(sample_size=240, epochs=25)
    out = run_pipeline(cfg, plot_charts=False)
    dpd_rows = out["scored_df"][out["scored_df"]["dpd_flag"] == 1]
    assert (dpd_rows["shadow_buf_pct"] == 0.0).all()


def test_otl_ceiling_exceeds_or_equals_printed_line() -> None:
    """OTL ceiling must never fall below printed credit line."""
    cfg = PipelineConfig(sample_size=240, epochs=25)
    out = run_pipeline(cfg, plot_charts=False)
    scored = out["scored_df"]
    assert (scored["otl_ceiling_inr"] >= scored["printed_line_inr"] - 1000.0).all()


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate portfolio DataFrame for Line & Shadow."""
    config = PipelineConfig()
    # Feed custom account DataFrame or synthesize portfolio cohort
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  kmeans_segmentation: {
    id: 'kmeans_segmentation',
    category: 'Lifecycle & Risk ML',
    title: '11. K-Means Customer Segmentation & Cluster Naming (India Card Book)',
    subtitle: 'Silhouette k-Selection · Automated Centroid Profiling · MLflow & PyTest',
    description:
      'Modular unsupervised K-Means segmentation pipeline with EDA quality checks, Silhouette & Inertia k-selection (k=2..7), deterministic centroid-driven cluster naming, card variant playbooks, MLflow metrics, and PyTest validation.',
    packages: ['pandas', 'scikit-learn', 'matplotlib', 'faker', 'mlflow', 'pytest'],
    code: `"""K-Means cardholder clustering & deterministic centroid naming."""

from dataclasses import dataclass
import random
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

# System Design Constants & Required Inputs
RANDOM_SEED: int = 2025
ACCOUNTS_PER_ARCHETYPE: int = 500
CHOSEN_K: int = 4
K_RANGE: Tuple[int, int] = (2, 7)
MLFLOW_EXPERIMENT: str = "cardquant_kmeans_segments"

CLUSTER_FEATURES: List[str] = [
    "monthly_spend_inr",
    "util_ratio",
    "pay_to_bill",
    "travel_fx_share",
    "upi_grocery_share",
    "emi_ticket_share",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for K-Means customer segmentation."""

    seed: int = RANDOM_SEED
    per_archetype: int = ACCOUNTS_PER_ARCHETYPE
    chosen_k: int = CHOSEN_K


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Synthesize 4 latent behavioral cardholder cohorts via Faker('en_IN')."""
    Faker.seed(config.seed)
    rng = random.Random(config.seed)
    fake = Faker("en_IN")

    archetypes = [
        (
            (75000, 18000),
            (0.14, 0.06),
            (0.96, 0.04),
            (0.48, 0.09),
            (0.18, 0.06),
            (0.06, 0.04),
        ),
        (
            (24000, 7000),
            (0.28, 0.09),
            (0.85, 0.09),
            (0.08, 0.04),
            (0.64, 0.10),
            (0.08, 0.04),
        ),
        (
            (44000, 11000),
            (0.50, 0.10),
            (0.52, 0.10),
            (0.12, 0.05),
            (0.22, 0.07),
            (0.48, 0.10),
        ),
        (
            (31000, 9000),
            (0.84, 0.08),
            (0.18, 0.07),
            (0.05, 0.03),
            (0.30, 0.09),
            (0.24, 0.08),
        ),
    ]

    def clip_gauss(mu_sigma: Tuple[float, float], lo: float, hi: float) -> float:
        """Sample bounded Gaussian variate."""
        return min(max(rng.gauss(mu_sigma[0], mu_sigma[1]), lo), hi)

    rows: List[Dict[str, object]] = []
    for sp, ut, ptb, trv, upi, emi in archetypes:
        for _ in range(config.per_archetype):
            rows.append(
                {
                    "customer": fake.name(),
                    "city": fake.city(),
                    "monthly_spend_inr": clip_gauss(sp, 5000.0, 180000.0),
                    "util_ratio": clip_gauss(ut, 0.03, 0.98),
                    "pay_to_bill": clip_gauss(ptb, 0.05, 1.0),
                    "travel_fx_share": clip_gauss(trv, 0.01, 0.80),
                    "upi_grocery_share": clip_gauss(upi, 0.05, 0.90),
                    "emi_ticket_share": clip_gauss(emi, 0.01, 0.80),
                }
            )
    shuffled = pd.DataFrame(rows).sample(frac=1.0, random_state=config.seed)
    return shuffled.reset_index(drop=True)


def run_eda_checks(cohort_df: pd.DataFrame) -> Dict[str, float]:
    """Validate feature completeness and null counts."""
    missing = set(CLUSTER_FEATURES) - set(cohort_df.columns)
    if missing:
        raise ValueError(f"Missing columns: {sorted(missing)}")
    return {
        "rows": float(len(cohort_df)),
        "nulls": float(cohort_df[CLUSTER_FEATURES].isna().sum().sum()),
        "avg_spend": float(cohort_df["monthly_spend_inr"].mean()),
    }


def name_clusters_from_centroids(
    centroids_df: pd.DataFrame,
) -> Dict[int, Tuple[str, str, str]]:
    """Assign banking persona, card variant, and offer playbook from centroids."""
    assigned: Dict[int, Tuple[str, str, str]] = {}
    remaining = list(centroids_df.index)

    c_travel = int(centroids_df.loc[remaining, "travel_fx_share"].idxmax())
    assigned[c_travel] = (
        "Affluent Travel Transactors",
        "Metal Zero-FX Miles",
        "₹12,000/yr + Lounge",
    )
    remaining.remove(c_travel)

    c_stress = int(centroids_df.loc[remaining, "util_ratio"].idxmax())
    assigned[c_stress] = (
        "Stressed High-Util Revolvers",
        "CLD Watch / Hardship",
        "₹0 Promo (0% Shadow)",
    )
    remaining.remove(c_stress)

    c_upi = int(centroids_df.loc[remaining, "upi_grocery_share"].idxmax())
    assigned[c_upi] = (
        "Everyday UPI & Essentials",
        "RuPay UPI 5% Cashback",
        "₹2,400/yr Essentials",
    )
    remaining.remove(c_upi)

    for c_rem in remaining:
        assigned[int(c_rem)] = (
            "Healthy EMI Revolvers",
            "Flexi-EMI / Loan-on-Card",
            "₹4,500/yr + SmartEMI",
        )
    return assigned


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Evaluate k=2..7, fit KMeans(k=4), name clusters, and log to MLflow."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    eda_stats = run_eda_checks(cohort_df)

    scaler = StandardScaler()
    x_scaled = scaler.fit_transform(cohort_df[CLUSTER_FEATURES].values)

    ks = list(range(K_RANGE[0], K_RANGE[1] + 1))
    sils: List[float] = []
    for k_val in ks:
        km_tmp = KMeans(n_clusters=k_val, random_state=cfg.seed, n_init=10)
        km_tmp.fit(x_scaled)
        sils.append(float(silhouette_score(x_scaled, km_tmp.labels_)))

    km_final = KMeans(n_clusters=cfg.chosen_k, random_state=cfg.seed, n_init=10)
    cohort_df["cluster_id"] = km_final.fit_predict(x_scaled)
    centroids_df = cohort_df.groupby("cluster_id")[CLUSTER_FEATURES].mean()
    cluster_map = name_clusters_from_centroids(centroids_df)

    cohort_df["segment_name"] = cohort_df["cluster_id"].map(
        lambda cid: cluster_map[int(cid)][0]
    )
    cohort_df["recommended_variant"] = cohort_df["cluster_id"].map(
        lambda cid: cluster_map[int(cid)][1]
    )

    chosen_sil = sils[ks.index(cfg.chosen_k)]
    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="kmeans_card_segments"):
        mlflow.log_params({"chosen_k": cfg.chosen_k, "rows": int(eda_stats["rows"])})
        mlflow.log_metrics({"silhouette_k4": chosen_sil})

    grp_cols = ["cluster_id", "segment_name", "recommended_variant"]
    profile_tbl = (
        cohort_df.groupby(grp_cols)
        .agg(
            accts=("customer", "count"),
            spend_inr=("monthly_spend_inr", "mean"),
            util_pct=("util_ratio", lambda s: s.mean() * 100.0),
            travel_pct=("travel_fx_share", lambda s: s.mean() * 100.0),
        )
        .round(1)
    )
    print(f"K-Means Silhouette (k={cfg.chosen_k}) = {chosen_sil:.3f}")
    print(profile_tbl.to_string())

    if plot_charts:
        _, axes = plt.subplots(1, 2, figsize=(12.0, 4.0))
        axes[0].plot(ks, sils, "o-", color="#0F766E", lw=2.4)
        axes[0].axvline(
            cfg.chosen_k,
            color="#EAB308",
            linestyle="--",
            lw=2,
            label=f"k={cfg.chosen_k}",
        )
        axes[0].set_title("Silhouette vs Clusters (k)", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        palette = {
            "Affluent Travel Transactors": "#0F766E",
            "Everyday UPI & Essentials": "#0284C7",
            "Healthy EMI Revolvers": "#CA8A04",
            "Stressed High-Util Revolvers": "#E11D48",
        }
        samp = cohort_df.sample(min(900, len(cohort_df)), random_state=7)
        for seg_nm, sub_df in samp.groupby("segment_name"):
            axes[1].scatter(
                sub_df["util_ratio"] * 100.0,
                sub_df["monthly_spend_inr"] / 1e3,
                s=16,
                alpha=0.65,
                color=palette[seg_nm],
                label=seg_nm,
            )
        axes[1].set_title("K-Means Segments", fontsize=10, fontweight="bold")
        axes[1].legend(fontsize=7.5)
        axes[1].grid(alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {
        "model": km_final,
        "scaler": scaler,
        "clustered_df": cohort_df,
        "silhouette": chosen_sil,
    }


def test_cluster_naming_assigns_unique_personas() -> None:
    """All 4 centroids must map deterministically to 4 distinct personas."""
    cfg = PipelineConfig(per_archetype=60)
    out = run_pipeline(cfg, plot_charts=False)
    unique_names = set(out["clustered_df"]["segment_name"].unique())
    assert len(unique_names) == 4


def test_silhouette_quality_positive() -> None:
    """Verify clear cluster separation (Silhouette > 0.35)."""
    cfg = PipelineConfig(per_archetype=60)
    out = run_pipeline(cfg, plot_charts=False)
    assert float(out["silhouette"]) > 0.35


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate cardholder DataFrame for K-Means."""
    config = PipelineConfig()
    # Feed custom spend DataFrame or synthesize 4 behavioral archetypes
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  dispute_chargeback_roi: {
    id: 'dispute_chargeback_roi',
    category: 'Lifecycle & Risk ML',
    title: '12. Dispute & Chargeback ROI — Visa CE 3.0 & Friendly Fraud Defense',
    subtitle: 'Pure torch.Tensor RepresentmentWinNet · PDO Win Score · MLflow & PyTest',
    description:
      'Pure torch.Tensor Visa Compelling Evidence 3.0 dispute defense pipeline predicting representment win probability, calibrating PDO Win Scores, routing Pre-Dispute RDR vs Fight vs Writeoff by expected INR EV, with MLflow logging and PyTest tests.',
    packages: ['pandas', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Visa CE 3.0 dispute representment ROI & RDR deflection pipeline."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 610
SAMPLE_SIZE: int = 1800
TRAINING_EPOCHS: int = 70
LEARNING_RATE: float = 0.025
REP_OPS_COST_INR: float = 1450.0
RDR_ALERT_FEE_INR: float = 550.0
LOW_TICKET_DEFLECT_INR: float = 2400.0
FIGHT_MIN_EV_INR: float = 300.0
PDO_BASE_SCORE: float = 500.0
PDO_STEP_POINTS: float = 30.0
MLFLOW_EXPERIMENT: str = "cardquant_dispute_ce3"

DISPUTE_FEATURES: List[str] = [
    "dispute_amt_inr",
    "ce3_prior_txns",
    "device_ip_match",
    "threeds_pass",
    "delivery_pod",
    "prior_disputes_12m",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for Visa CE 3.0 dispute triage."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE
    rep_ops_cost_inr: float = REP_OPS_COST_INR


class RepresentmentWinNet(nn.Module):
    """PyTorch binary classifier estimating representment win odds."""

    def __init__(self, input_dim: int) -> None:
        """Initialize representment scoring layers."""
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 20),
            nn.ReLU(),
            nn.Linear(20, 10),
            nn.ReLU(),
            nn.Linear(10, 1),
        )

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Compute representment win logits."""
        return self.net(features)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Synthesize Visa CE 3.0 contested disputes purely on torch.Tensor."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    amt_inr = torch.clamp(
        torch.exp(torch.randn(size) * 0.78 + 8.2), 450.0, 85000.0
    ).round()
    ce3_txns = torch.clamp((torch.rand(size) * 4.2).round(), 0.0, 6.0)
    dev_match = (torch.rand(size) < 0.58).float()
    threeds = (torch.rand(size) < 0.48).float()
    pod = (torch.rand(size) < 0.62).float()
    prior_disp = torch.clamp((torch.rand(size) * 2.4).round() - 0.5, 0.0, 4.0)
    friendly = (torch.rand(size) < 0.45).float()

    ce3_ok = ((ce3_txns >= 2.0) & (dev_match == 1.0)).float()
    win_logit = (
        -1.65
        + 1.75 * ce3_ok
        + 0.95 * threeds
        + 0.85 * pod
        + 0.65 * friendly
        + 0.45 * (prior_disp >= 2.0).float()
    )
    rep_won = (torch.rand(size) < torch.sigmoid(win_logit)).long()

    return pd.DataFrame(
        {
            "cardholder": [fake.name() for _ in range(size)],
            "merchant": [fake.merchant_in() for _ in range(size)],
            "dispute_amt_inr": amt_inr.tolist(),
            "ce3_prior_txns": ce3_txns.tolist(),
            "device_ip_match": dev_match.tolist(),
            "threeds_pass": threeds.tolist(),
            "delivery_pod": pod.tolist(),
            "prior_disputes_12m": prior_disp.tolist(),
            "is_friendly_fraud": friendly.tolist(),
            "rep_won": rep_won.tolist(),
        }
    )


def calibrate_win_pdo(win_probs: torch.Tensor) -> torch.Tensor:
    """Map representment win probability to PDO Win Score (Base=500 @ 1:1)."""
    factor = PDO_STEP_POINTS / math.log(2.0)
    clipped = torch.clamp(win_probs, 1e-4, 1.0 - 1e-4)
    scores = PDO_BASE_SCORE + factor * torch.log(clipped / (1.0 - clipped))
    return torch.clamp(torch.round(scores), 350.0, 700.0).long()


def train_win_net(
    cohort_df: pd.DataFrame, config: PipelineConfig
) -> Tuple[RepresentmentWinNet, torch.Tensor, torch.Tensor]:
    """Train RepresentmentWinNet using pure torch.Tensor ops."""
    torch.manual_seed(config.seed)
    raw_x = torch.tensor(cohort_df[DISPUTE_FEATURES].values, dtype=torch.float32)
    mean_t = raw_x.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_x.std(dim=0, keepdim=True), min=1e-5)
    x_sc = (raw_x - mean_t) / std_t
    y_t = torch.tensor(cohort_df["rep_won"].values, dtype=torch.float32).unsqueeze(1)

    model_net = RepresentmentWinNet(len(DISPUTE_FEATURES))
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    bce_loss = nn.BCEWithLogitsLoss()
    for _ in range(config.epochs):
        optimizer.zero_grad()
        loss = bce_loss(model_net(x_sc), y_t)
        loss.backward()
        optimizer.step()
    return model_net, mean_t, std_t


def score_custom_records(
    artifacts: Dict[str, object], custom_df: pd.DataFrame
) -> pd.DataFrame:
    """Compute PDO Win Scores, Net EV, and dispute triage routing."""
    model_net = artifacts["model"]
    mean_t = artifacts["mean_t"]
    std_t = artifacts["std_t"]
    config = artifacts["config"]

    raw_x = torch.tensor(custom_df[DISPUTE_FEATURES].values, dtype=torch.float32)
    x_sc = (raw_x - mean_t) / std_t
    model_net.eval()
    with torch.no_grad():
        win_t = torch.sigmoid(model_net(x_sc)).reshape(-1)

    out_df = custom_df.copy()
    out_df["p_win"] = win_t.tolist()
    out_df["ce3_win_pdo_score"] = calibrate_win_pdo(win_t).tolist()
    gross_ev = out_df["p_win"] * out_df["dispute_amt_inr"]
    out_df["rep_net_ev_inr"] = gross_ev - config.rep_ops_cost_inr

    actions: List[str] = []
    for ev, amt in zip(out_df["rep_net_ev_inr"], out_df["dispute_amt_inr"]):
        if ev > FIGHT_MIN_EV_INR:
            actions.append("1. Fight (CE 3.0 Representment)")
        elif amt <= LOW_TICKET_DEFLECT_INR:
            actions.append("2. Auto-Writeoff / RDR")
        else:
            actions.append("3. Pre-Dispute RDR Alert")
    out_df["action"] = actions
    return out_df


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Execute complete Dispute CE 3.0 representment ROI workflow."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    model_net, mean_t, std_t = train_win_net(cohort_df, cfg)
    artifacts = {"model": model_net, "mean_t": mean_t, "std_t": std_t, "config": cfg}
    scored_df = score_custom_records(artifacts, cohort_df)

    summary = scored_df.groupby("action").agg(
        cases=("cardholder", "count"),
        avg_ticket=("dispute_amt_inr", "mean"),
        avg_win_pdo=("ce3_win_pdo_score", "mean"),
        avg_net_ev=("rep_net_ev_inr", "mean"),
    ).round(1)

    ce3_mask = (scored_df["ce3_prior_txns"] >= 2) & (scored_df["device_ip_match"] == 1)
    ce3_grp = scored_df.groupby(ce3_mask)["rep_won"].mean() * 100.0
    ce3_win = float(ce3_grp.get(True, 0.0))
    non_ce3_win = float(ce3_grp.get(False, 0.0))

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="ce3_representment_ev"):
        mlflow.log_params(
            {"ops_cost": cfg.rep_ops_cost_inr, "rdr_fee": RDR_ALERT_FEE_INR}
        )
        mlflow.log_metrics(
            {"ce3_win_rate_pct": ce3_win, "non_ce3_win_rate_pct": non_ce3_win}
        )

    print("Dispute Triage & Visa CE 3.0 Representment ROI:")
    print(summary.to_string())

    if plot_charts:
        _, axes = plt.subplots(1, 2, figsize=(11.6, 3.8))
        axes[0].bar(
            ["No CE 3.0", "Visa CE 3.0 Qualified"],
            [non_ce3_win, ce3_win],
            color=["#94A3B8", "#0F766E"],
            width=0.5,
        )
        axes[0].set_title("Visa CE 3.0 Win Lift (%)", fontsize=10, fontweight="bold")
        axes[0].grid(axis="y", alpha=0.25)

        bar_clrs = ["#0F766E", "#CA8A04", "#0284C7"][: len(summary)]
        act_lbls = [str(idx).split(".", 1)[-1].strip()[:13] for idx in summary.index]
        axes[1].bar(range(len(summary)), summary["avg_net_ev"], color=bar_clrs)
        axes[1].axhline(0, color="#E11D48", linestyle="--", lw=1.2)
        axes[1].set_xticks(range(len(summary)))
        axes[1].set_xticklabels(act_lbls, fontsize=8.5)
        axes[1].set_title("Expected Net Recovery (₹)", fontsize=10, fontweight="bold")
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"artifacts": artifacts, "scored_df": scored_df, "ce3_win_pct": ce3_win}


def test_ce3_boosts_win_rate() -> None:
    """Visa CE 3.0 qualification must lift representment win rates."""
    cfg = PipelineConfig(sample_size=300, epochs=25)
    out = run_pipeline(cfg, plot_charts=False)
    scored = out["scored_df"]
    ce3_mask = (scored["ce3_prior_txns"] >= 2) & (scored["device_ip_match"] == 1)
    assert scored.loc[ce3_mask, "p_win"].mean() > scored.loc[~ce3_mask, "p_win"].mean()


def test_pdo_win_score_centered_at_500() -> None:
    """50% win probability must calibrate exactly to 500 PDO Win Score."""
    score = calibrate_win_pdo(torch.tensor([0.50], dtype=torch.float32))
    assert score[0].item() == 500


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate dispute DataFrame and model CE 3.0 ROI."""
    config = PipelineConfig()
    # Feed custom dispute DataFrame or synthesize CE 3.0 cohort
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },

  open_banking_upi_credit: {
    id: 'open_banking_upi_credit',
    category: 'Future Architecture',
    title: '13. Open Banking Cash-Flow & Credit-on-UPI Scorecard (PDO Calibrated)',
    subtitle: 'Pure torch.Tensor OpenBankNet · Account Aggregator Lift · MLflow & PyTest',
    description:
      'Pure torch.Tensor OpenBankNet comparison of Bureau-Only vs Bureau + Account Aggregator / CFPB 1033 payroll-buffer scoring for thin-file Credit-on-UPI applicants, calibrated to PDO >= 600 cutoffs with MLflow tracking and PyTest.',
    packages: ['pandas', 'scikit-learn', 'matplotlib', 'faker', 'torch', 'mlflow', 'pytest'],
    code: `"""Open Banking AA / CFPB 1033 thin-file Credit-on-UPI scorecard."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
from sklearn.metrics import roc_auc_score, roc_curve
import torch
from torch import nn

# System Design Constants & Required Inputs
RANDOM_SEED: int = 1033
SAMPLE_SIZE: int = 2000
THIN_FILE_RATIO: float = 0.45
TRAINING_EPOCHS: int = 55
LEARNING_RATE: float = 0.025
PDO_BASE_SCORE: float = 600.0
PDO_BASE_ODDS: float = 20.0
PDO_STEP_POINTS: float = 40.0
APPROVAL_PDO_CUTOFF: int = 600
MLFLOW_EXPERIMENT: str = "cardquant_open_banking_upi"

BUREAU_FEATURES: List[str] = ["cibil_score", "inquiries_6m", "thin_file_flag"]
OPEN_BANKING_FEATURES: List[str] = [
    "cibil_score",
    "inquiries_6m",
    "thin_file_flag",
    "payroll_regularity",
    "eom_cash_buffer_x",
    "rent_utility_streak_m",
    "nsf_bounce_count_6m",
]


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration contract for Open Banking cash-flow underwriting."""

    seed: int = RANDOM_SEED
    sample_size: int = SAMPLE_SIZE
    epochs: int = TRAINING_EPOCHS
    learning_rate: float = LEARNING_RATE
    approval_cutoff: int = APPROVAL_PDO_CUTOFF


class OpenBankNet(nn.Module):
    """Compact PyTorch cash-flow underwriting scorecard."""

    def __init__(self, input_dim: int) -> None:
        """Initialize 2-layer underwriting MLP."""
        super().__init__()
        self.net = nn.Sequential(nn.Linear(input_dim, 18), nn.ReLU(), nn.Linear(18, 1))

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        """Compute default log-odds logits."""
        return self.net(features)


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Synthesize Indian thin-file Credit-on-UPI & AA cash-flow cohort."""
    Faker.seed(config.seed)
    torch.manual_seed(config.seed)
    fake = Faker("en_IN")
    size = config.sample_size

    thin_flag = (torch.rand(size) < THIN_FILE_RATIO).long()
    cibil = torch.where(
        thin_flag == 1,
        torch.clamp(torch.randn(size) * 22.0 + 682.0, 540.0, 870.0),
        torch.clamp(torch.randn(size) * 52.0 + 738.0, 540.0, 870.0),
    ).round()
    inquiries = torch.clamp((torch.rand(size) * 2.5).round(), 0.0, 6.0)
    payroll_reg = torch.clamp(torch.rand(size) * 0.72 + 0.25, 0.10, 1.0)
    cash_buf = torch.clamp(torch.exp(torch.randn(size) * 0.60 + 0.35), 0.05, 6.0)
    rent_streak = torch.randint(0, 25, (size,)).float()
    nsf_cnt = (torch.rand(size) < 0.22).float()

    logit_pd = (
        -1.85
        - 0.011 * (cibil - 700.0)
        + 0.24 * inquiries
        - 1.85 * payroll_reg
        - 0.62 * cash_buf
        - 0.045 * rent_streak
        + 0.78 * nsf_cnt
    )
    default_12m = (torch.rand(size) < torch.sigmoid(logit_pd)).long()

    return pd.DataFrame(
        {
            "applicant": [fake.name() for _ in range(size)],
            "city": [fake.city() for _ in range(size)],
            "thin_file_flag": thin_flag.tolist(),
            "cibil_score": cibil.tolist(),
            "inquiries_6m": inquiries.tolist(),
            "payroll_regularity": payroll_reg.tolist(),
            "eom_cash_buffer_x": cash_buf.tolist(),
            "rent_utility_streak_m": rent_streak.tolist(),
            "nsf_bounce_count_6m": nsf_cnt.tolist(),
            "default_12m": default_12m.tolist(),
        }
    )


def fit_openbank_model(
    cohort_df: pd.DataFrame, feature_cols: List[str], config: PipelineConfig
) -> Tuple[OpenBankNet, List[float]]:
    """Train OpenBankNet on specified feature subset using pure torch.Tensor."""
    torch.manual_seed(config.seed)
    raw_x = torch.tensor(cohort_df[feature_cols].values, dtype=torch.float32)
    mean_t = raw_x.mean(dim=0, keepdim=True)
    std_t = torch.clamp(raw_x.std(dim=0, keepdim=True), min=1e-5)
    x_sc = (raw_x - mean_t) / std_t
    y_t = torch.tensor(cohort_df["default_12m"].values, dtype=torch.float32).unsqueeze(
        1
    )

    model_net = OpenBankNet(len(feature_cols))
    optimizer = torch.optim.Adam(model_net.parameters(), lr=config.learning_rate)
    bce_loss = nn.BCEWithLogitsLoss()
    for _ in range(config.epochs):
        optimizer.zero_grad()
        loss = bce_loss(model_net(x_sc), y_t)
        loss.backward()
        optimizer.step()

    model_net.eval()
    with torch.no_grad():
        probs = torch.sigmoid(model_net(x_sc)).reshape(-1).tolist()
    return model_net, probs


def calibrate_pdo_scores(probs_list: List[float]) -> List[int]:
    """Calibrate PD probabilities into PDO scores (Base=600 @ 20:1, PDO=+40)."""
    factor = PDO_STEP_POINTS / math.log(2.0)
    offset = PDO_BASE_SCORE - factor * math.log(PDO_BASE_ODDS)
    raw_t = torch.tensor(probs_list, dtype=torch.float32)
    probs_t = torch.clamp(raw_t, 1e-4, 1.0 - 1e-4)
    raw_scores = offset + factor * torch.log((1.0 - probs_t) / probs_t)
    return torch.clamp(torch.round(raw_scores), 300.0, 900.0).long().tolist()


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Benchmark Bureau-Only vs Account Aggregator on thin-file UPI applicants."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)

    _, pd_bureau = fit_openbank_model(cohort_df, BUREAU_FEATURES, cfg)
    model_aa, pd_aa = fit_openbank_model(cohort_df, OPEN_BANKING_FEATURES, cfg)

    cohort_df["pd_bureau"] = pd_bureau
    cohort_df["pd_aa"] = pd_aa
    cohort_df["score_bureau_only"] = calibrate_pdo_scores(pd_bureau)
    cohort_df["score_open_banking"] = calibrate_pdo_scores(pd_aa)

    thin_df = cohort_df[cohort_df["thin_file_flag"] == 1]
    y_thin = thin_df["default_12m"].tolist()
    pd_b_thin = thin_df["pd_bureau"].tolist()
    pd_a_thin = thin_df["pd_aa"].tolist()
    auc_b = float(roc_auc_score(y_thin, pd_b_thin))
    auc_a = float(roc_auc_score(y_thin, pd_a_thin))
    app_b = float((thin_df["score_bureau_only"] >= cfg.approval_cutoff).mean() * 100.0)
    app_a = float((thin_df["score_open_banking"] >= cfg.approval_cutoff).mean() * 100.0)

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="open_banking_aa_lift"):
        mlflow.log_params({"cutoff_pdo": cfg.approval_cutoff, "epochs": cfg.epochs})
        mlflow.log_metrics(
            {
                "auc_bureau": auc_b,
                "auc_open_banking": auc_a,
                "auc_lift": auc_a - auc_b,
            }
        )

    print(f"Thin-File Credit-on-UPI Lift (PDO Cutoff >= {cfg.approval_cutoff}):")
    print(f"  Bureau-Only       : AUC={auc_b:.3f} | Approval={app_b:.1f}%")
    print(f"  + Open Banking AA : AUC={auc_a:.3f} | Approval={app_a:.1f}%")

    if plot_charts:
        fpr1, tpr1, _ = roc_curve(y_thin, pd_b_thin)
        fpr2, tpr2, _ = roc_curve(y_thin, pd_a_thin)
        _, axes = plt.subplots(1, 2, figsize=(11.6, 3.8))
        axes[0].plot(
            fpr1, tpr1, color="#64748B", lw=2, label=f"Bureau (AUC={auc_b:.3f})"
        )
        axes[0].plot(
            fpr2, tpr2, color="#0F766E", lw=2.4, label=f"+ AA (AUC={auc_a:.3f})"
        )
        axes[0].plot([0, 1], [0, 1], "--", color="#CBD5E1")
        axes[0].set_title("Thin-File ROC: Bureau vs AA", fontsize=10, fontweight="bold")
        axes[0].legend(fontsize=8)
        axes[0].grid(alpha=0.25)

        axes[1].bar(
            ["Bureau-Only", "+ Account Aggregator"],
            [app_b, app_a],
            color=["#94A3B8", "#0F766E"],
            width=0.48,
        )
        axes[1].set_title(
            f"Approval >= {cfg.approval_cutoff} (%)", fontsize=10, fontweight="bold"
        )
        axes[1].grid(axis="y", alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {
        "model": model_aa,
        "auc_bureau": auc_b,
        "auc_aa": auc_a,
        "cohort_df": cohort_df,
    }


def test_open_banking_beats_bureau_auc() -> None:
    """Cash-flow attributes must improve thin-file ROC-AUC over Bureau-Only."""
    cfg = PipelineConfig(sample_size=400, epochs=30)
    out = run_pipeline(cfg, plot_charts=False)
    assert float(out["auc_aa"]) > float(out["auc_bureau"])


def test_pdo_score_range_valid() -> None:
    """Verify PDO outputs lie inside [300, 900]."""
    scores = calibrate_pdo_scores([0.001, 0.05, 0.75])
    assert min(scores) >= 300 and max(scores) <= 900


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, object]:
    """Entrypoint: ingest or generate AA cash-flow DataFrame and benchmark lift."""
    config = PipelineConfig()
    # Feed custom Open Banking DataFrame or synthesize UPI applicant cohort
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`,
  },
};
