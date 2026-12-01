let pyodide = null;
let initPromise = null;
let mplConfigured = false;
const loadedPackages = new Set();

const SHIMMED_PACKAGES = new Set(['torch', 'faker', 'tabformer', 'mlflow', 'pytest']);

function detectPackages(code, explicitPackages) {
  const rawExplicit = Array.isArray(explicitPackages) ? explicitPackages : [];
  const pkgSet = new Set(rawExplicit.filter((p) => !SHIMMED_PACKAGES.has(p)));
  if (rawExplicit.includes('torch') || rawExplicit.includes('tabformer')) {
    pkgSet.add('numpy');
  }
  const checks = [
    ['numpy', /\b(numpy|np|torch|tabformer)\b/],
    ['pandas', /\b(pandas|pd)\b/],
    ['scipy', /\bscipy\b/],
    ['scikit-learn', /\bsklearn\b/],
    ['matplotlib', /\bmatplotlib\b/],
  ];
  for (const [pkg, regex] of checks) {
    if (regex.test(code)) pkgSet.add(pkg);
  }
  return Array.from(pkgSet);
}

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading', detail: 'Loading Pyodide WebAssembly core...' });
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    pyodide = await loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
    });

    await pyodide.runPythonAsync(`
import sys, io, base64, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
warnings.filterwarnings("ignore", category=FutureWarning)
_captured_images = []
_mpl_ready = False
`);

    const shimsResp = await fetch('/pyodide-shims.py', { cache: 'no-store' });
    if (!shimsResp.ok) {
      throw new Error('Failed to load runtime shims (/pyodide-shims.py)');
    }
    const shimsSrc = await shimsResp.text();
    await pyodide.runPythonAsync(shimsSrc);

    self.postMessage({ type: 'status', status: 'ready', detail: 'Python 3.12 ready (PyTorch, TabFormer, MLflow, PyTest active)' });
    return pyodide;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    pyodide = null;
    throw err;
  }
}

async function ensurePackagesForCode(py, code, explicitPackages) {
  const needed = detectPackages(code, explicitPackages).filter((p) => !loadedPackages.has(p));
  if (needed.length > 0) {
    self.postMessage({
      type: 'status',
      status: 'loading',
      detail: 'Loading packages: ' + needed.join(', ') + '...'
    });
    await py.loadPackage(needed);
    needed.forEach((p) => loadedPackages.add(p));
  }

  try {
    const filteredForImports = code.replace(/^.*\b(torch|faker|tabformer|mlflow|pytest)\b.*$/gm, '');
    if (filteredForImports.trim()) {
      await py.loadPackagesFromImports(filteredForImports);
    }
  } catch (_) {
    // Ignore optional non-Pyodide warnings
  }

  if ((loadedPackages.has('matplotlib') || /\bmatplotlib\b/.test(code)) && !mplConfigured) {
    await py.runPythonAsync(`
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

def _custom_show(*args, **kwargs):
    global _captured_images
    for fig_num in plt.get_fignums():
        fig = plt.figure(fig_num)
        buf = io.BytesIO()
        fig.savefig(buf, format='png', dpi=135, bbox_inches='tight', facecolor='white')
        buf.seek(0)
        _captured_images.append('data:image/png;base64,' + base64.b64encode(buf.read()).decode('ascii'))
    plt.close('all')

plt.show = _custom_show
_mpl_ready = True
`);
    mplConfigured = true;
  }
}

self.onmessage = async (event) => {
  const { id, type, code, packages, files, argv } = event.data || {};

  if (type === 'ping') {
    self.postMessage({ id, type: 'pong' });
    return;
  }

  if (type === 'warmup') {
    try {
      await ensurePyodide();
      self.postMessage({ id, type: 'warmup_done' });
    } catch (err) {
      self.postMessage({ id, type: 'init_error', error: err && err.message ? err.message : String(err) });
    }
    return;
  }

  if (type === 'run') {
    const start = performance.now();
    try {
      const py = await ensurePyodide();
      await ensurePackagesForCode(py, code, packages);

      self.postMessage({ type: 'status', status: 'running', detail: 'Executing Python script...' });

      const filesJson = JSON.stringify(files || {});
      const argvList = Array.isArray(argv) && argv.length > 0 ? argv : ['main.py'];
      const argvJson = JSON.stringify(argvList);
      py.globals.set('_cq_files_json', filesJson);
      py.globals.set('_cq_argv_json', argvJson);

      await py.runPythonAsync(`
import importlib as _cq_importlib
import json as _cq_json
import os as _cq_os
import sys as _cq_sys

_CQ_REPO = "/tmp/cardquant_repo"
_cq_os.makedirs(_CQ_REPO, exist_ok=True)
_cq_files_map = _cq_json.loads(_cq_files_json)
for _cq_rel, _cq_content in _cq_files_map.items():
    _cq_full = _cq_os.path.join(_CQ_REPO, _cq_rel)
    _cq_parent = _cq_os.path.dirname(_cq_full)
    if _cq_parent:
        _cq_os.makedirs(_cq_parent, exist_ok=True)
    with open(_cq_full, "w", encoding="utf-8") as _cq_f:
        _cq_f.write(_cq_content)
if _CQ_REPO not in _cq_sys.path:
    _cq_sys.path.insert(0, _CQ_REPO)
_cq_os.chdir(_CQ_REPO)
for _cq_mod in list(_cq_sys.modules.keys()):
    if _cq_mod == "src" or _cq_mod.startswith("src."):
        del _cq_sys.modules[_cq_mod]
_cq_importlib.invalidate_caches()
_cq_sys.argv = _cq_json.loads(_cq_argv_json)

_captured_images = []
_stdout_buf = io.StringIO()
_stderr_buf = io.StringIO()
_orig_stdout = sys.stdout
_orig_stderr = sys.stderr
sys.stdout = _stdout_buf
sys.stderr = _stderr_buf
if _mpl_ready:
    plt.close('all')
`);

      let runErr = null;
      try {
        await py.runPythonAsync(code);
        await py.runPythonAsync(`
if _mpl_ready and plt.get_fignums():
    _custom_show()
`);
      } catch (err) {
        runErr = err && err.message ? err.message : String(err);
      } finally {
        await py.runPythonAsync(`
sys.stdout = _orig_stdout
sys.stderr = _orig_stderr
`);
      }

      const stdout = await py.runPythonAsync('_stdout_buf.getvalue()');
      const stderr = await py.runPythonAsync('_stderr_buf.getvalue()');
      const imagesProxy = await py.runPythonAsync('_captured_images');
      const images = Array.from(imagesProxy.toJs());
      imagesProxy.destroy();

      const durationMs = Math.round(performance.now() - start);
      self.postMessage({ type: 'status', status: 'ready', detail: 'Python 3.12 ready' });
      self.postMessage({
        id,
        type: 'result',
        result: {
          stdout: String(stdout || ''),
          stderr: String(stderr || ''),
          images: Array.isArray(images) ? images : [],
          durationMs,
          error: runErr || undefined,
        }
      });
    } catch (err) {
      const durationMs = Math.round(performance.now() - start);
      const errMsg = err && err.message ? err.message : String(err);
      self.postMessage({ type: 'init_error', id, error: errMsg });
      self.postMessage({ type: 'status', status: 'error', detail: 'Worker runtime error: ' + errMsg });
      self.postMessage({
        id,
        type: 'result',
        result: {
          stdout: '',
          stderr: '',
          images: [],
          durationMs,
          error: errMsg,
        }
      });
    }
  }
};
