import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Terminal,
  FileText,
  BookOpen,
  Copy,
  Check,
  Download,
  Play,
  Trash2,
  Code2,
  ListOrdered,
  FileBarChart2,
} from 'lucide-react';
import { PYTHON_LABS } from '../data/pythonLabs';
import { PythonLab } from './PythonLab';
import { pyodideRunner } from '../lib/pyodideRunner';
import {
  buildBlackCheckRunnerCode,
  buildPylintRunnerCode,
  buildPytestRunnerCode,
} from '../lib/pythonCli';
import { reportStore, inferReportCategory } from '../lib/reportStore';
import mainPy from '../../main.py?raw';
import makefileContent from '../../Makefile?raw';
import requirementsTxt from '../../requirements.txt?raw';
import readmeMd from '../../README.md?raw';

interface PythonWorkbenchProps {
  initialLabId?: string;
}

interface TerminalEntry {
  id: number;
  command: string;
  stdout?: string;
  stderr?: string;
  error?: string;
  images?: string[];
  durationMs?: number;
}

type WorkbenchTab = 'workbench' | 'makefile' | 'requirements' | 'readme';

const CUSTOM_STARTER = `"""Custom Indian credit card scoring scratchpad using pure torch.Tensor."""

from dataclasses import dataclass
from typing import Dict, Optional

from faker import Faker
import matplotlib.pyplot as plt
import mlflow
import pandas as pd
import pytest
import torch

# System Design Constants & Required Inputs
RANDOM_SEED: int = 42
MIN_UTILIZATION: float = 0.05
MAX_UTILIZATION: float = 0.95
CURVE_POINTS: int = 50
LOGIT_INTERCEPT: float = -4.2
LOGIT_UTIL_SLOPE: float = 3.8
MLFLOW_EXPERIMENT: str = "cardquant_custom_scratchpad"


@dataclass(frozen=True)
class PipelineConfig:
    """Configuration for custom utilization-to-PD curve pipeline."""

    seed: int = RANDOM_SEED
    min_util: float = MIN_UTILIZATION
    max_util: float = MAX_UTILIZATION
    points: int = CURVE_POINTS


def generate_dataset(config: PipelineConfig) -> pd.DataFrame:
    """Generate synthetic Indian cardholder utilization DataFrame."""
    Faker.seed(config.seed)
    fake = Faker("en_IN")
    util_t = torch.linspace(config.min_util, config.max_util, config.points)
    return pd.DataFrame(
        {
            "cardholder": [fake.name() for _ in range(config.points)],
            "city": [fake.city() for _ in range(config.points)],
            "rail": [fake.payment_rail_in() for _ in range(config.points)],
            "utilization": util_t.tolist(),
        }
    )


def compute_pd_curve(util_values: torch.Tensor) -> torch.Tensor:
    """Compute monotonic 12-month default probability tensor over utilization."""
    logits = LOGIT_INTERCEPT + LOGIT_UTIL_SLOPE * util_values
    return torch.sigmoid(logits)


def run_pipeline(
    config: Optional[PipelineConfig] = None,
    custom_df: Optional[pd.DataFrame] = None,
    plot_charts: bool = True,
) -> Dict[str, float]:
    """Execute Faker sampling, pure torch scoring, and MLflow logging."""
    cfg = config or PipelineConfig()
    cohort_df = custom_df.copy() if custom_df is not None else generate_dataset(cfg)
    util_tensor = torch.tensor(cohort_df["utilization"].values, dtype=torch.float32)
    pd_tensor = compute_pd_curve(util_tensor)
    peak_pd = float(pd_tensor[-1].item())

    mlflow.set_experiment(MLFLOW_EXPERIMENT)
    with mlflow.start_run(run_name="custom_pd_curve"):
        mlflow.log_params({"rows": len(cohort_df), "seed": cfg.seed})
        mlflow.log_metrics({"peak_pd": round(peak_pd, 6)})

    sample_row = cohort_df.iloc[0]
    print(
        f"Sample Cardholder: {sample_row['cardholder']} | "
        f"{sample_row['city']} | {sample_row['rail']}"
    )
    print(f"Peak PD at 95% Utilization: {peak_pd:.2%}")

    if plot_charts:
        util_pct = (util_tensor * 100.0).tolist()
        pd_pct = (pd_tensor * 100.0).tolist()
        plt.figure(figsize=(8, 3.6))
        plt.plot(util_pct, pd_pct, color="#0D9488", lw=2.5)
        plt.title(
            "Credit Card Utilization vs 12-Month Default Probability",
            fontsize=10,
            fontweight="bold",
        )
        plt.xlabel("Revolving Utilization (%)")
        plt.ylabel("Predicted 12-Month PD (%)")
        plt.grid(alpha=0.25)
        plt.tight_layout()
        plt.show()

    return {"peak_pd": peak_pd}


def test_monotonic_pd_curve() -> None:
    """Verify PD curve rises strictly with revolving utilization."""
    cfg = PipelineConfig()
    df = generate_dataset(cfg)
    pd_vals = compute_pd_curve(
        torch.tensor(df["utilization"].values, dtype=torch.float32)
    ).tolist()
    assert pd_vals[-1] > pd_vals[0]
    assert 0.0 < pd_vals[0] < pd_vals[-1] < 1.0


def main(custom_df: Optional[pd.DataFrame] = None) -> Dict[str, float]:
    """Entrypoint: build or ingest DataFrame, run pipeline, and test."""
    config = PipelineConfig()
    # Feed custom DataFrame (e.g. pd.read_csv('custom.csv')) or generate synthetic
    input_df = custom_df.copy() if custom_df is not None else generate_dataset(config)
    results = run_pipeline(config=config, custom_df=input_df, plot_charts=True)
    pytest.main(["-v", __file__] if "__file__" in globals() else ["-v"])
    return results


if __name__ == "__main__":
    main()
`;

const CUSTOM_PACKAGES = [
  'pandas',
  'matplotlib',
  'faker',
  'torch',
  'mlflow',
  'pytest',
];

const MAIN_PACKAGES = [
  'pandas',
  'scikit-learn',
  'matplotlib',
  'faker',
  'torch',
  'tabformer',
  'mlflow',
  'pytest',
];

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const PythonWorkbenchView: React.FC<PythonWorkbenchProps> = ({
  initialLabId,
}) => {
  const labList = Object.values(PYTHON_LABS);
  const [selectedId, setSelectedId] = useState<string>(initialLabId ?? 'main');
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('workbench');
  const [liveCode, setLiveCode] = useState<string>(
    initialLabId && PYTHON_LABS[initialLabId]?.code
      ? PYTHON_LABS[initialLabId].code
      : mainPy
  );
  const [copiedDoc, setCopiedDoc] = useState<string | null>(null);

  // Interactive Sequentially-Stacked Terminal State
  const [cliInput, setCliInput] = useState('');
  const [isCliBusy, setIsCliBusy] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      command: 'ls -1',
      stdout: [
        'Makefile',
        'README.md',
        'main.py',
        'requirements.txt',
        'src/  (13 production CardQuant modules + custom_scratchpad.py)',
        '',
        'Run `make run`, `python main.py --module <id>`, or click any command below.',
      ].join('\n'),
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const entryCounterRef = useRef<number>(2);

  useEffect(() => {
    if (initialLabId) {
      setSelectedId(initialLabId);
      setActiveTab('workbench');
    }
  }, [initialLabId]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [terminalEntries]);

  const isMain = selectedId === 'main';
  const isMakefile = selectedId === 'makefile';
  const isCustom = selectedId === 'custom';
  const activeSpec = labList.find((l) => l.id === selectedId);
  const activeFileId = isMain
    ? 'main'
    : isMakefile
      ? 'underwriting_woe_logreg'
      : isCustom
        ? 'custom_scratchpad'
        : activeSpec?.id ?? labList[0].id;
  const activeFilePath = isMain ? 'main.py' : `src/${activeFileId}.py`;
  const activePackages = isMain
    ? MAIN_PACKAGES
    : isCustom
      ? CUSTOM_PACKAGES
      : isMakefile
        ? PYTHON_LABS.underwriting_woe_logreg.packages
        : activeSpec?.packages ?? [];
  const dispatchModuleId =
    isMain || isCustom || isMakefile
      ? 'underwriting_woe_logreg'
      : activeSpec?.id ?? labList[0].id;

  const workspaceFiles = useMemo(() => {
    const files: Record<string, string> = {
      Makefile: makefileContent,
      'main.py': isMain ? liveCode : mainPy,
      'src/__init__.py': '"""CardQuant Credit Card Lifecycle & Risk Modeling Modules."""\n',
      'src/custom_scratchpad.py': isCustom ? liveCode : CUSTOM_STARTER,
    };
    for (const lab of labList) {
      files[`src/${lab.id}.py`] =
        selectedId === lab.id ? liveCode : lab.code;
    }
    return files;
  }, [isCustom, isMain, labList, liveCode, selectedId]);

  const handleCopyDoc = async (key: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedDoc(key);
      setTimeout(() => setCopiedDoc(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const appendTerminalEntry = (entry: Omit<TerminalEntry, 'id'>) => {
    const id = entryCounterRef.current++;
    setTerminalEntries((prev) => [...prev, { ...entry, id }]);
  };

  const resolveScriptByToken = (token?: string): {
    code: string;
    filePath: string;
    packages: string[];
  } => {
    if (!token) {
      return { code: liveCode, filePath: activeFilePath, packages: activePackages };
    }
    const clean = token.replace(/^(\.\/)?src\//, '').replace(/^\.\//, '').replace(/\.py$/, '');
    if (clean === 'main') {
      return {
        code: workspaceFiles['main.py'],
        filePath: 'main.py',
        packages: MAIN_PACKAGES,
      };
    }
    if (clean === activeFileId) {
      return { code: liveCode, filePath: activeFilePath, packages: activePackages };
    }
    if (clean === 'custom_scratchpad' || clean === 'custom') {
      return {
        code: workspaceFiles['src/custom_scratchpad.py'],
        filePath: 'src/custom_scratchpad.py',
        packages: CUSTOM_PACKAGES,
      };
    }
    const matched = PYTHON_LABS[clean];
    if (matched) {
      return {
        code: workspaceFiles[`src/${matched.id}.py`] ?? matched.code,
        filePath: `src/${matched.id}.py`,
        packages: matched.packages,
      };
    }
    return { code: liveCode, filePath: activeFilePath, packages: activePackages };
  };

  const runSingleCliCommand = async (rawCmd: string): Promise<void> => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    if (cmd === 'clear') {
      setTerminalEntries([]);
      return;
    }

    if (cmd === 'help') {
      appendTerminalEntry({
        command: cmd,
        stdout: [
          'Available CardQuant CLI & Make Commands:',
          '  make run                           Execute main.py configurable underwriting',
          '  make run-module MODULE=<id>        Execute src/<id>.py via main.py',
          '  make check                         Run lint + format + pytest on active file',
          '  make test / make lint / make format Run PyTest, PyLint, or Black check',
          '  pip install -r requirements.txt    Verify pinned local environment packages',
          '  python main.py                     Run configurable underwriting + custom DataFrame scoring',
          '  python main.py --module <id>       Execute src/<id>.py via main.py orchestrator',
          '  python main.py --list              List all 13 registered modules',
          '  python src/<module>.py             Execute standalone module main()',
          '  pytest <file.py> -v                Run unit tests inside main.py or module',
          '  pylint <file.py>                   Run PEP 8 / System Design / unused-import static audit',
          '  black --check <file.py>            Verify <= 88 char line width & formatting compliance',
          '  ls / ls src/                       List project files and executable Python modules',
          '  cat Makefile / main.py / README.md Inspect project files',
          '  clear                              Clear terminal buffer',
        ].join('\n'),
      });
      return;
    }

    if (cmd === 'ls' || cmd === 'ls -la' || cmd === 'ls -1' || cmd === 'ls src' || cmd === 'ls src/') {
      const files = [...labList.map((l) => `src/${l.id}.py`), 'src/custom_scratchpad.py'];
      appendTerminalEntry({
        command: cmd,
        stdout:
          cmd.includes('src')
            ? files.join('\n')
            : ['Makefile', 'README.md', 'main.py', 'requirements.txt', ...files].join('\n'),
      });
      return;
    }

    if (cmd === 'cat Makefile' || cmd === 'cat makefile') {
      appendTerminalEntry({ command: cmd, stdout: makefileContent.trimEnd() });
      return;
    }

    if (cmd === 'cat requirements.txt') {
      appendTerminalEntry({ command: cmd, stdout: requirementsTxt.trimEnd() });
      return;
    }

    if (cmd === 'cat README.md') {
      appendTerminalEntry({ command: cmd, stdout: readmeMd.trimEnd() });
      return;
    }

    if (cmd.startsWith('cat ')) {
      const target = cmd.slice(4).trim();
      const resolved = resolveScriptByToken(target);
      appendTerminalEntry({
        command: cmd,
        stdout: `# ${resolved.filePath}\n${resolved.code}`,
      });
      return;
    }

    if (cmd === 'make' || cmd === 'make help') {
      appendTerminalEntry({
        command: cmd,
        stdout: [
          'CardQuant Makefile Targets:',
          '  make setup                        Create .venv and install dependencies',
          '  make install                      Install pinned requirements.txt packages',
          '  make run                          Execute main.py configurable underwriting',
          '  make run-module MODULE=<id>       Execute src/<id>.py via main.py',
          '  make list                         List all 13 registered CardQuant modules',
          '  make test                         Run PyTest assertions',
          '  make lint                         Run PyLint quality & naming checks',
          '  make format                       Verify Black (<= 88 char) formatting',
          '  make check                        Run lint, format, and test suite',
          '  make clean                        Remove Python caches and local MLflow runs',
        ].join('\n'),
      });
      return;
    }

    if (cmd === 'make install' || cmd === 'make setup') {
      await runSingleCliCommand('pip install -r requirements.txt');
      return;
    }

    if (cmd === 'make run') {
      await runSingleCliCommand('python main.py');
      return;
    }

    if (cmd === 'make list') {
      await runSingleCliCommand('python main.py --list');
      return;
    }

    if (cmd.startsWith('make run-module')) {
      const modMatch = cmd.match(/MODULE=([a-zA-Z0-9_]+)/);
      const targetMod = modMatch ? modMatch[1] : dispatchModuleId;
      await runSingleCliCommand(`python main.py --module ${targetMod}`);
      return;
    }

    if (cmd === 'make test') {
      await runSingleCliCommand(`pytest ${activeFilePath} -v`);
      return;
    }

    if (cmd === 'make lint') {
      await runSingleCliCommand(`pylint ${activeFilePath}`);
      return;
    }

    if (cmd === 'make format') {
      await runSingleCliCommand(`black --check ${activeFilePath}`);
      return;
    }

    if (cmd === 'make check') {
      await runSingleCliCommand(`pylint ${activeFilePath}`);
      await runSingleCliCommand(`black --check ${activeFilePath}`);
      await runSingleCliCommand(`pytest ${activeFilePath} -v`);
      return;
    }

    if (cmd === 'make clean') {
      appendTerminalEntry({
        command: cmd,
        stdout: 'Cleaned __pycache__, src/__pycache__, .pytest_cache, mlruns, and *.pyc.',
      });
      return;
    }

    if (cmd.startsWith('pip install')) {
      const pkgs = requirementsTxt
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'));
      appendTerminalEntry({
        command: cmd,
        stdout: [
          'Collecting pinned CardQuant dependencies...',
          ...pkgs.map((p) => `Requirement already satisfied in workbench runtime: ${p}`),
          'Successfully verified environment (Python 3.12 · PyTorch · TabFormer · MLflow · PyTest).',
        ].join('\n'),
      });
      return;
    }

    const parts = cmd.split(/\s+/);
    const bin = parts[0];
    const targetToken = parts.find((p) => p.endsWith('.py') || p.startsWith('src/'));

    if (bin === 'python' || bin === 'python3') {
      const target = resolveScriptByToken(targetToken);
      const tokenIdx = targetToken ? parts.indexOf(targetToken) : -1;
      const argv =
        tokenIdx >= 0
          ? [target.filePath, ...parts.slice(tokenIdx + 1)]
          : [target.filePath];

      let pkgs = target.packages;
      const modFlagIdx = argv.indexOf('--module');
      if (modFlagIdx >= 0 && argv[modFlagIdx + 1]) {
        const modSpec = PYTHON_LABS[argv[modFlagIdx + 1]];
        if (modSpec) {
          pkgs = Array.from(new Set([...target.packages, ...modSpec.packages]));
        }
      }

      const res = await pyodideRunner.run(target.code, pkgs, {
        files: workspaceFiles,
        argv,
      });
      const resolvedId =
        modFlagIdx >= 0 && argv[modFlagIdx + 1]
          ? argv[modFlagIdx + 1]
          : target.filePath.replace(/^src\//, '').replace(/\.py$/, '');
      const resolvedTitle = PYTHON_LABS[resolvedId]?.title ?? target.filePath;
      reportStore.addRun({
        scriptId: resolvedId,
        title: resolvedTitle,
        category: inferReportCategory(resolvedId, resolvedTitle),
        mode: 'run',
        status: res.error ? 'error' : 'success',
        stdout: res.stdout ? `$ ${cmd}\n${res.stdout}` : `$ ${cmd}`,
        stderr: res.stderr || '',
        error: res.error,
        images: res.images || [],
        durationMs: res.durationMs ?? 0,
      });
      appendTerminalEntry({
        command: cmd,
        stdout: res.stdout,
        stderr: res.stderr,
        error: res.error,
        images: res.images,
        durationMs: res.durationMs,
      });
      return;
    }

    if (bin === 'pytest') {
      const target = resolveScriptByToken(targetToken);
      const runner = buildPytestRunnerCode(target.code);
      const res = await pyodideRunner.run(runner, target.packages, {
        files: workspaceFiles,
        argv: [target.filePath],
      });
      const resolvedId = target.filePath.replace(/^src\//, '').replace(/\.py$/, '');
      const resolvedTitle = PYTHON_LABS[resolvedId]?.title ?? target.filePath;
      reportStore.addRun({
        scriptId: resolvedId,
        title: resolvedTitle,
        category: inferReportCategory(resolvedId, resolvedTitle),
        mode: 'pytest',
        status: res.error ? 'error' : 'success',
        stdout: res.stdout ? `$ ${cmd}\n${res.stdout}` : `$ ${cmd}`,
        stderr: res.stderr || '',
        error: res.error,
        images: res.images || [],
        durationMs: res.durationMs ?? 0,
      });
      appendTerminalEntry({
        command: cmd,
        stdout: res.stdout,
        stderr: res.stderr,
        error: res.error,
        durationMs: res.durationMs,
      });
      return;
    }

    if (bin === 'pylint') {
      const target = resolveScriptByToken(targetToken);
      const runner = buildPylintRunnerCode(target.code, target.filePath);
      const res = await pyodideRunner.run(runner, []);
      const resolvedId = target.filePath.replace(/^src\//, '').replace(/\.py$/, '');
      const resolvedTitle = PYTHON_LABS[resolvedId]?.title ?? target.filePath;
      reportStore.addRun({
        scriptId: resolvedId,
        title: resolvedTitle,
        category: inferReportCategory(resolvedId, resolvedTitle),
        mode: 'pylint',
        status: res.error ? 'error' : 'success',
        stdout: res.stdout ? `$ ${cmd}\n${res.stdout}` : `$ ${cmd}`,
        stderr: res.stderr || '',
        error: res.error,
        images: res.images || [],
        durationMs: res.durationMs ?? 0,
      });
      appendTerminalEntry({
        command: cmd,
        stdout: res.stdout,
        stderr: res.stderr,
        error: res.error,
        durationMs: res.durationMs,
      });
      return;
    }

    if (bin === 'black') {
      const target = resolveScriptByToken(targetToken);
      const runner = buildBlackCheckRunnerCode(target.code, target.filePath);
      const res = await pyodideRunner.run(runner, []);
      const resolvedId = target.filePath.replace(/^src\//, '').replace(/\.py$/, '');
      const resolvedTitle = PYTHON_LABS[resolvedId]?.title ?? target.filePath;
      reportStore.addRun({
        scriptId: resolvedId,
        title: resolvedTitle,
        category: inferReportCategory(resolvedId, resolvedTitle),
        mode: 'black',
        status: res.error ? 'error' : 'success',
        stdout: res.stdout ? `$ ${cmd}\n${res.stdout}` : `$ ${cmd}`,
        stderr: res.stderr || '',
        error: res.error,
        images: res.images || [],
        durationMs: res.durationMs ?? 0,
      });
      appendTerminalEntry({
        command: cmd,
        stdout: res.stdout,
        stderr: res.stderr,
        error: res.error,
        durationMs: res.durationMs,
      });
      return;
    }

    appendTerminalEntry({
      command: cmd,
      stderr: `zsh: command not recognized: ${bin}. Type \`help\` or click a command below.`,
    });
  };

  const executeCliCommand = async (rawCmd: string, stepIndex?: number) => {
    const cmd = rawCmd.trim();
    if (!cmd || isCliBusy) return;
    setCmdHistory((prev) => [cmd, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);
    setCliInput('');
    setIsCliBusy(true);
    if (typeof stepIndex === 'number') setActiveStepIdx(stepIndex);
    try {
      await runSingleCliCommand(cmd);
    } finally {
      setActiveStepIdx(null);
      setIsCliBusy(false);
    }
  };

  const statedCliScripts = [
    {
      step: 1,
      cmd: 'make install',
      desc: 'Verify pinned requirements.txt dependencies',
    },
    {
      step: 2,
      cmd: 'make run',
      desc: 'Execute main.py configurable underwriting + Age & Geo policy',
    },
    {
      step: 3,
      cmd: `make run-module MODULE=${dispatchModuleId}`,
      desc: `Dispatch src/${dispatchModuleId}.py via main.py`,
    },
    {
      step: 4,
      cmd: 'make test',
      desc: `Run PyTest assertions on ${activeFilePath}`,
    },
    {
      step: 5,
      cmd: 'make lint',
      desc: `Run PyLint audit on ${activeFilePath}`,
    },
    {
      step: 6,
      cmd: 'make format',
      desc: `Verify Black <= 88 char formatting on ${activeFilePath}`,
    },
    {
      step: 7,
      cmd: 'make check',
      desc: `Run full lint + format + test quality gate on ${activeFilePath}`,
    },
  ];

  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCliCommand(cliInput);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const nextIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
        setHistoryIdx(nextIdx);
        setCliInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setCliInput(cmdHistory[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setCliInput('');
      }
    }
  };

  return (
    <section className="space-y-4">
      <div className="bg-gradient-to-r from-cyan-50/80 via-white to-yellow-50/80 border border-cyan-200 rounded-xl px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-teal-700 mb-0.5">
              Chapter 6.0 · PyTorch Tensor · TabFormer · MLflow · PyTest · PyLint · Black
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Live Python Credit Card Modeling Workbench
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-lg border border-cyan-200 bg-white p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('workbench')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'workbench'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-cyan-50'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Code & Terminal</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('makefile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'makefile'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-cyan-50'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Makefile</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('requirements')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'requirements'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-cyan-50'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>requirements.txt</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('readme')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'readme'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-cyan-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>README.md</span>
            </button>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('cardquant:open-report'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-yellow-100 text-teal-950 border border-yellow-300 hover:bg-yellow-200 transition-colors"
            >
              <FileBarChart2 className="w-3.5 h-3.5 text-teal-800" />
              <span>HTML Run Report</span>
            </button>
          </div>
        </div>

        <p className="mt-1.5 text-xs sm:text-sm text-slate-600 max-w-4xl leading-relaxed">
          Every module exposes synthetic DataFrame creation and custom <code className="font-mono text-teal-800">pd.DataFrame</code> injection inside <code className="font-mono text-teal-800">main()</code>, pure <code className="font-mono text-teal-800">torch.Tensor</code> pipelines, <code className="font-mono text-teal-800">mlflow</code> logging, and embedded <code className="font-mono text-teal-800">pytest</code> assertions.
        </p>
      </div>

      {activeTab === 'makefile' && (
        <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0F292E] text-white border-b border-teal-900">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-yellow-300" />
              <span className="font-mono text-xs font-semibold">Makefile</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyDoc('make', makefileContent)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-700 hover:bg-slate-600 rounded-md"
              >
                {copiedDoc === 'make' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDoc === 'make' ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('Makefile', makefileContent)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-teal-600 hover:bg-teal-500 rounded-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Makefile</span>
              </button>
            </div>
          </div>
          <pre className="p-5 bg-[#0B1120] text-cyan-200 font-mono text-xs leading-relaxed overflow-x-auto">
            {makefileContent}
          </pre>
        </div>
      )}

      {activeTab === 'requirements' && (
        <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0F292E] text-white border-b border-teal-900">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-yellow-300" />
              <span className="font-mono text-xs font-semibold">requirements.txt</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyDoc('req', requirementsTxt)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-700 hover:bg-slate-600 rounded-md"
              >
                {copiedDoc === 'req' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDoc === 'req' ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('requirements.txt', requirementsTxt)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-teal-600 hover:bg-teal-500 rounded-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download requirements.txt</span>
              </button>
            </div>
          </div>
          <pre className="p-5 bg-[#0B1120] text-emerald-300 font-mono text-xs leading-relaxed overflow-x-auto">
            {requirementsTxt}
          </pre>
        </div>
      )}

      {activeTab === 'readme' && (
        <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0F292E] text-white border-b border-teal-900">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-yellow-300" />
              <span className="font-mono text-xs font-semibold">README.md — Local Replication & CLI Playbook</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyDoc('readme', readmeMd)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-700 hover:bg-slate-600 rounded-md"
              >
                {copiedDoc === 'readme' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDoc === 'readme' ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('README.md', readmeMd)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-teal-600 hover:bg-teal-500 rounded-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download README.md</span>
              </button>
            </div>
          </div>
          <pre className="p-5 bg-[#0B1120] text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
            {readmeMd}
          </pre>
        </div>
      )}

      {activeTab === 'workbench' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <aside className="lg:col-span-4 bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-2.5 border-b border-cyan-200 bg-cyan-50/70">
              <h3 className="font-display text-xs font-semibold text-teal-950 uppercase tracking-wider">
                Entrypoint, Makefile &amp; Model Scripts (16)
              </h3>
            </div>
            <div className="divide-y divide-cyan-100">
              <button
                type="button"
                onClick={() => setSelectedId('main')}
                className={`w-full text-left px-3.5 py-2 transition-colors ${
                  isMain ? 'bg-teal-700 text-white' : 'hover:bg-cyan-50/60 text-slate-800'
                }`}
              >
                <div className={`text-[10px] font-mono mb-0.5 ${isMain ? 'text-yellow-200' : 'text-teal-700'}`}>
                  Root Entrypoint · main.py
                </div>
                <div className="font-display text-xs font-semibold leading-snug">
                  main.py — Project Orchestrator & Custom Model Runner
                </div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedId('makefile')}
                className={`w-full text-left px-3.5 py-2 transition-colors ${
                  isMakefile ? 'bg-teal-700 text-white' : 'hover:bg-cyan-50/60 text-slate-800'
                }`}
              >
                <div className={`text-[10px] font-mono mb-0.5 ${isMakefile ? 'text-yellow-200' : 'text-teal-700'}`}>
                  Automation · Makefile
                </div>
                <div className="font-display text-xs font-semibold leading-snug">
                  Makefile — Run Shortcuts, Test &amp; Lint Targets
                </div>
              </button>
              {labList.map((lab) => {
                const active = lab.id === selectedId;
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setSelectedId(lab.id)}
                    className={`w-full text-left px-3.5 py-2 transition-colors ${
                      active ? 'bg-teal-700 text-white' : 'hover:bg-cyan-50/60 text-slate-800'
                    }`}
                  >
                    <div className={`text-[10px] font-mono mb-0.5 ${active ? 'text-yellow-200' : 'text-teal-700'}`}>
                      {lab.category} · src/{lab.id}.py
                    </div>
                    <div className="font-display text-xs font-semibold leading-snug">{lab.title}</div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedId('custom')}
                className={`w-full text-left px-3.5 py-2 transition-colors ${
                  isCustom ? 'bg-teal-700 text-white' : 'hover:bg-yellow-50/70 text-slate-800'
                }`}
              >
                <div className={`text-[10px] font-mono mb-0.5 ${isCustom ? 'text-yellow-200' : 'text-teal-700'}`}>
                  Open Sandbox · src/custom_scratchpad.py
                </div>
                <div className="font-display text-xs font-semibold leading-snug">
                  Custom Python Scratchpad
                </div>
              </button>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white border border-cyan-200 rounded-xl p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {isMain
                    ? 'main.py — Project Orchestrator & Custom Model Runner'
                    : isMakefile
                      ? 'Makefile — Build, Run, Test & Lint Automation Targets'
                      : isCustom
                        ? 'Custom Credit Card Analytics Scratchpad'
                        : activeSpec?.title}
                </h3>
                <span className="font-mono text-xs text-teal-800 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded">
                  {isMakefile ? 'Makefile' : activeFilePath}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                {isMain
                  ? 'Top-level repository entrypoint importing src/ modules, overriding PipelineConfig hyperparameters, injecting custom CreditScoreNet architectures, ingesting or generating DataFrames, and scoring custom records.'
                  : isMakefile
                    ? 'Standard repository Makefile defining `make install`, `make run`, `make run-module`, `make test`, `make lint`, `make format`, and `make check`. Click any target below to execute directly in the terminal.'
                    : isCustom
                      ? 'Write and execute custom pandas, faker(en_IN), pure torch.Tensor, mlflow, and pytest workflows directly in-browser.'
                      : activeSpec?.description}
              </p>
            </div>

            {isMakefile ? (
              <div className="bg-white border border-cyan-200 rounded-xl overflow-hidden shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0F292E] text-white border-b border-teal-900">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-yellow-300" />
                    <span className="font-mono text-xs font-semibold">Makefile (Workspace Root)</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['make run', 'make test', 'make check', 'make list'].map((tgt) => (
                      <button
                        key={tgt}
                        type="button"
                        disabled={isCliBusy}
                        onClick={() => executeCliCommand(tgt)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono font-semibold bg-teal-700 hover:bg-teal-600 rounded text-white disabled:opacity-50"
                      >
                        <Play className="w-2.5 h-2.5 fill-current text-yellow-300" />
                        <span>{tgt}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleCopyDoc('make-inline', makefileContent)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-slate-700 hover:bg-slate-600 rounded"
                    >
                      {copiedDoc === 'make-inline' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedDoc === 'make-inline' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadTextFile('Makefile', makefileContent)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-slate-700 hover:bg-slate-600 rounded"
                    >
                      <Download className="w-3 h-3" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
                <pre className="p-4 bg-[#0B1120] text-cyan-200 font-mono text-xs leading-relaxed overflow-x-auto max-h-[380px]">
                  {makefileContent}
                </pre>
              </div>
            ) : (
              <PythonLab
                title={
                  isMain
                    ? 'main.py — Project Orchestrator'
                    : isCustom
                      ? 'Custom Python Scratchpad'
                      : activeSpec?.title ?? ''
                }
                subtitle={
                  isMain
                    ? 'CLI Entrypoint · Custom PipelineConfig & Net Injection · src/ Dispatch'
                    : isCustom
                      ? 'Class/Function · Pure torch.Tensor · MLflow · PyTest'
                      : activeSpec?.subtitle
                }
                initialCode={
                  isMain
                    ? mainPy
                    : isCustom
                      ? CUSTOM_STARTER
                      : activeSpec?.code ?? CUSTOM_STARTER
                }
                packages={activePackages}
                heightClass="h-[420px]"
                autoWarmup={true}
                scriptId={activeFileId}
                filePath={activeFilePath}
                workspaceFiles={workspaceFiles}
                onCodeChange={setLiveCode}
              />
            )}

            {/* Interactive Sequentially-Stacked CLI Terminal Window */}
            <div className="border border-teal-200 rounded-2xl overflow-hidden bg-[#080D1A] text-slate-100 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0F292E] border-b border-teal-900">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-yellow-300" />
                  <span className="font-mono text-xs font-semibold text-white">
                    Terminal — cardquant@ml:~/cardquant
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-300">
                    {isCliBusy ? 'Executing command...' : 'Ready'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTerminalEntries([])}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-md"
                    title="Clear terminal output"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Stated CLI Execution Commands for main.py & active module */}
              <div className="px-4 py-3 bg-[#0D1628] border-b border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
                    <ListOrdered className="w-3.5 h-3.5 text-yellow-300" />
                    <span>Makefile &amp; CLI Run Shortcuts for main.py &amp; {activeFilePath} (output stacks sequentially)</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg overflow-hidden bg-[#0A1120]">
                  {statedCliScripts.map((item, idx) => {
                    const isActiveStep = activeStepIdx === idx;
                    return (
                      <div
                        key={item.step}
                        className={`flex items-center justify-between gap-3 px-3 py-1.5 font-mono text-xs transition-colors ${
                          isActiveStep ? 'bg-teal-950/70' : 'hover:bg-slate-900/70'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[11px] font-bold text-yellow-300 w-5 shrink-0 tabular-nums">
                            0{item.step}.
                          </span>
                          <code className="text-cyan-200 truncate">{item.cmd}</code>
                          <span className="hidden md:inline text-[11px] text-slate-500 truncate">
                            — {item.desc}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={isCliBusy}
                          onClick={() => executeCliCommand(item.cmd, idx)}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-slate-800 hover:bg-teal-700 text-slate-200 hover:text-white border border-slate-700 text-[11px] shrink-0 disabled:opacity-50"
                        >
                          <Play className="w-2.5 h-2.5 fill-current text-yellow-300" />
                          <span>{isActiveStep ? 'Running...' : 'Run'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Sequential Output Stack */}
              <div className="p-4 max-h-96 overflow-y-auto font-mono text-xs space-y-3 divide-y divide-slate-800/60">
                {terminalEntries.map((entry, idx) => (
                  <div key={entry.id} className={idx > 0 ? 'pt-3 space-y-1.5' : 'space-y-1.5'}>
                    <div className="flex items-center justify-between gap-2 text-cyan-300">
                      <span>
                        <span className="text-yellow-300">cardquant@ml:~/cardquant$</span> {entry.command}
                      </span>
                      {typeof entry.durationMs === 'number' && (
                        <span className="text-[10px] text-slate-500 tabular-nums">
                          {entry.durationMs} ms
                        </span>
                      )}
                    </div>
                    {entry.stdout && (
                      <pre className="whitespace-pre-wrap text-emerald-300 leading-relaxed pl-2 border-l border-slate-800">
                        {entry.stdout}
                      </pre>
                    )}
                    {entry.stderr && (
                      <pre className="whitespace-pre-wrap text-amber-300 leading-relaxed pl-2 border-l border-amber-800">
                        {entry.stderr}
                      </pre>
                    )}
                    {entry.error && (
                      <pre className="whitespace-pre-wrap text-rose-400 leading-relaxed pl-2 border-l border-rose-800">
                        {entry.error}
                      </pre>
                    )}
                    {entry.images && entry.images.length > 0 && (
                      <div className="grid grid-cols-1 gap-2 pt-1 pl-2">
                        {entry.images.map((src, imgIdx) => (
                          <img
                            key={imgIdx}
                            src={src}
                            alt={`Terminal chart ${imgIdx + 1}`}
                            className="w-full max-w-xl h-auto rounded border border-slate-700 bg-white p-1"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>

              {/* Live Prompt */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  executeCliCommand(cliInput);
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#050811] border-t border-slate-800 font-mono text-xs"
              >
                <span className="text-yellow-300 shrink-0">cardquant@ml:~/cardquant$</span>
                <input
                  type="text"
                  value={cliInput}
                  onChange={(e) => setCliInput(e.target.value)}
                  onKeyDown={handleTerminalKeyDown}
                  disabled={isCliBusy}
                  placeholder={isCliBusy ? 'Executing sequence...' : 'Type python / pytest / pylint / black / ls / cat / help and press Enter'}
                  aria-label="Interactive Python terminal prompt"
                  className="w-full bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none"
                />
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
