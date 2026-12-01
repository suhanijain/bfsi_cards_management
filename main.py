"""CardQuant top-level orchestrator for custom modeling and src/ modules."""

import argparse
import importlib
from typing import Dict, Optional, Sequence, Tuple

import pandas as pd
import pytest

from src.underwriting_woe_logreg import (
    CreditScoreNet,
    PipelineConfig,
    generate_dataset,
    run_pipeline,
    score_custom_records,
)

# System Design Constants & Module Registry
DEFAULT_MODULE: str = "underwriting_woe_logreg"
CUSTOM_HIDDEN_DIMS: Tuple[int, ...] = (48, 24)
CUSTOM_DROPOUT_RATE: float = 0.20
CUSTOM_EPOCHS: int = 20
CUSTOM_LEARNING_RATE: float = 0.01
CUSTOM_CIBIL_FLOOR: float = 650.0
CUSTOM_DTI_CAP: float = 0.48
CUSTOM_MIN_AGE: int = 21
CUSTOM_MAX_AGE: int = 68

MODULE_REGISTRY: Tuple[str, ...] = (
    "underwriting_woe_logreg",
    "portfolio_ecl_ccf",
    "collections_survival",
    "fraud_realtime_anomaly",
    "sow_churn_clv",
    "monitoring_psi_drift",
    "tabformer_sequence",
    "graphsage_fraud_ring",
    "llm_compliant_comms",
    "line_shadow_segmentation",
    "kmeans_segmentation",
    "dispute_chargeback_roi",
    "open_banking_upi_credit",
)


def list_modules() -> None:
    """Print all registered CardQuant modeling pipeline modules."""
    print("Registered CardQuant modules (src/<module_id>.py):")
    for idx, mod_id in enumerate(MODULE_REGISTRY, start=1):
        print(f"  {idx:02d}. {mod_id}")


def build_custom_underwriting_config() -> PipelineConfig:
    """Construct an un-hardcoded underwriting PipelineConfig override."""
    return PipelineConfig(
        epochs=CUSTOM_EPOCHS,
        learning_rate=CUSTOM_LEARNING_RATE,
        hidden_dims=CUSTOM_HIDDEN_DIMS,
        dropout_rate=CUSTOM_DROPOUT_RATE,
        min_cibil_floor=CUSTOM_CIBIL_FLOOR,
        max_dti_cap=CUSTOM_DTI_CAP,
        min_age=CUSTOM_MIN_AGE,
        max_age=CUSTOM_MAX_AGE,
    )


def run_underwriting_custom_example(
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, object]:
    """Run underwriting with custom config, DataFrame input, and net injection."""
    config = build_custom_underwriting_config()
    # Feed external DataFrame (e.g. pd.read_csv('apps.csv')) or generate synthetic
    cohort_df = (
        custom_df.copy() if custom_df is not None else generate_dataset(config)
    )
    custom_net = CreditScoreNet(
        input_dim=len(config.model_features),
        hidden_dims=config.hidden_dims,
        dropout_rate=config.dropout_rate,
    )
    print(
        f"[main.py] Running CreditScoreNet(hidden_dims={config.hidden_dims}, "
        f"dropout={config.dropout_rate}) on {len(cohort_df)} rows"
    )
    artifacts = run_pipeline(
        config=config,
        custom_df=cohort_df,
        pytorch_model=custom_net,
        plot_charts=plot_charts,
    )

    sample_applicants = cohort_df.iloc[:4].copy()
    scored_df = score_custom_records(artifacts, sample_applicants)
    cols = [
        "name",
        "applicant_age",
        "geo_zone",
        "cibil_score",
        "dti_ratio",
        "pred_pd",
        "pdo_score",
        "policy_decision",
    ]
    print("\nOut-of-sample custom applicant scoring via score_custom_records():")
    print(scored_df[cols].round(4).to_string(index=False))
    return artifacts


def execute_module(module_id: str) -> object:
    """Import src.<module_id> dynamically and invoke its main() entrypoint."""
    if module_id not in MODULE_REGISTRY:
        raise ValueError(
            f"Unknown module '{module_id}'. Valid modules: {', '.join(MODULE_REGISTRY)}"
        )
    mod = importlib.import_module(f"src.{module_id}")
    mod = importlib.reload(mod)
    print(f"[main.py] Dispatching src/{module_id}.py -> main()")
    return mod.main()


def parse_args(argv: Optional[Sequence[str]] = None) -> argparse.Namespace:
    """Parse CLI arguments for module selection and listing."""
    parser = argparse.ArgumentParser(
        description="CardQuant orchestrator for configurable credit card models."
    )
    parser.add_argument(
        "--module",
        type=str,
        default=None,
        help="Optional src/<module_id>.py module name to execute.",
    )
    parser.add_argument(
        "--list",
        action="store_true",
        help="List all available CardQuant modeling modules.",
    )
    return parser.parse_args(argv)


def test_module_registry_complete() -> None:
    """Verify all 13 CardQuant modules are registered without duplicates."""
    assert len(MODULE_REGISTRY) == 13
    assert len(set(MODULE_REGISTRY)) == 13
    assert DEFAULT_MODULE in MODULE_REGISTRY


def test_custom_underwriting_config_override() -> None:
    """Verify PipelineConfig supports custom hidden_dims and policy cutoffs."""
    cfg = build_custom_underwriting_config()
    assert cfg.hidden_dims == CUSTOM_HIDDEN_DIMS
    assert cfg.dropout_rate == CUSTOM_DROPOUT_RATE
    assert cfg.min_cibil_floor == CUSTOM_CIBIL_FLOOR


def main(argv: Optional[Sequence[str]] = None) -> object:
    """Entrypoint: dispatch --list, --module <id>, or configurable underwriting."""
    args = parse_args(argv)
    if args.list:
        list_modules()
        return None
    if args.module:
        return execute_module(args.module)
    result = run_underwriting_custom_example(plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return result


if __name__ == "__main__":
    main()
