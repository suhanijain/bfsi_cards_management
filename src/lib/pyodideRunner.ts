export interface PythonRunOptions {
  files?: Record<string, string>;
  argv?: string[];
}

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  images: string[];
  durationMs: number;
  error?: string;
}

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'running' | 'error';

type StatusListener = (status: RuntimeStatus, detail?: string) => void;

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const PYODIDE_SCRIPT_URL = `${PYODIDE_INDEX_URL}pyodide.js`;

interface PyodideInstance {
  loadPackage: (pkgs: string | string[]) => Promise<void>;
  loadPackagesFromImports: (code: string) => Promise<void>;
  runPythonAsync: (code: string) => Promise<any>;
  globals: { set: (key: string, value: unknown) => void };
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const SHIMMED_PACKAGES = new Set(['torch', 'faker', 'tabformer', 'mlflow', 'pytest']);

function detectPackages(code: string, explicitPackages?: string[]): string[] {
  const rawExplicit = explicitPackages ?? [];
  const pkgSet = new Set(rawExplicit.filter((p) => !SHIMMED_PACKAGES.has(p)));
  if (rawExplicit.includes('torch') || rawExplicit.includes('tabformer')) {
    pkgSet.add('numpy');
  }
  const checks: [string, RegExp][] = [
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

function loadScriptTag(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && typeof window.loadPyodide === 'function') {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (typeof window.loadPyodide === 'function') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide CDN script')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Pyodide runtime from jsDelivr CDN'));
    document.head.appendChild(script);
  });
}

class PyodideManager {
  private worker: Worker | null = null;
  private workerDisabled = false;
  private workerVerified = false;
  private status: RuntimeStatus = 'idle';
  private detail = 'Click Run Python to initialize in-browser runtime';
  private listeners = new Set<StatusListener>();
  private pending = new Map<number, { resolve: (r: PythonRunResult) => void; reject: (e: Error) => void }>();
  private nextId = 1;

  // Main-thread fallback state
  private mainPy: PyodideInstance | null = null;
  private mainInitPromise: Promise<PyodideInstance> | null = null;
  private mainLoadedPackages = new Set<string>();
  private mainMplConfigured = false;
  private mainQueue: Promise<void> = Promise.resolve();

  private setStatus(status: RuntimeStatus, detail: string) {
    this.status = status;
    this.detail = detail;
    this.listeners.forEach((fn) => fn(this.status, this.detail));
  }

  subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status, this.detail);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getStatus(): { status: RuntimeStatus; detail: string } {
    return { status: this.status, detail: this.detail };
  }

  private async getWorkerIfSupported(): Promise<Worker | null> {
    if (this.workerDisabled || typeof Worker === 'undefined') return null;
    if (this.worker && this.workerVerified) return this.worker;

    try {
      const worker = new Worker('/pyodide-worker.js');
      const pingOk = await new Promise<boolean>((resolve) => {
        const timer = window.setTimeout(() => resolve(false), 3000);

        const onMessage = (event: MessageEvent) => {
          const data = event.data || {};
          if (data.type === 'pong') {
            window.clearTimeout(timer);
            worker.removeEventListener('message', onMessage);
            worker.removeEventListener('error', onError);
            resolve(true);
          }
        };

        const onError = () => {
          window.clearTimeout(timer);
          worker.removeEventListener('message', onMessage);
          worker.removeEventListener('error', onError);
          resolve(false);
        };

        worker.addEventListener('message', onMessage);
        worker.addEventListener('error', onError);
        worker.postMessage({ id: -1, type: 'ping' });
      });

      if (!pingOk) {
        worker.terminate();
        this.workerDisabled = true;
        return null;
      }

      worker.onmessage = (event) => {
        const data = event.data || {};
        if (data.type === 'status') {
          this.setStatus(data.status, data.detail || '');
          return;
        }
        if (data.type === 'init_error') {
          // Worker couldn't importScripts cross-origin Pyodide; disable worker and fallback seamlessly
          this.workerDisabled = true;
          const handler = data.id != null ? this.pending.get(data.id) : undefined;
          if (handler) {
            this.pending.delete(data.id);
            handler.reject(new Error('WORKER_FALLBACK:' + (data.error || 'Worker init failed')));
          }
          return;
        }
        if (data.type === 'result' && data.id != null) {
          const handler = this.pending.get(data.id);
          if (handler) {
            this.pending.delete(data.id);
            handler.resolve(data.result);
          }
        }
      };

      worker.onerror = (err) => {
        this.workerDisabled = true;
        const msg = err?.message || 'Worker error';
        this.pending.forEach((handler, key) => {
          this.pending.delete(key);
          handler.reject(new Error('WORKER_FALLBACK:' + msg));
        });
        worker.terminate();
        this.worker = null;
        this.workerVerified = false;
      };

      this.worker = worker;
      this.workerVerified = true;
      return worker;
    } catch {
      this.workerDisabled = true;
      return null;
    }
  }

  private async ensureMainPyodide(): Promise<PyodideInstance> {
    if (this.mainPy) return this.mainPy;
    if (this.mainInitPromise) return this.mainInitPromise;

    this.mainInitPromise = (async () => {
      this.setStatus('loading', 'Loading Pyodide WebAssembly core...');
      await loadScriptTag(PYODIDE_SCRIPT_URL);
      if (typeof window.loadPyodide !== 'function') {
        throw new Error('Pyodide loader not found on window after script load.');
      }
      const py = await window.loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      await py.runPythonAsync(`
import sys, io, base64, warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
warnings.filterwarnings("ignore", category=FutureWarning)
_captured_images = []
_mpl_ready = False
`);
      const shimsResp = await fetch('/pyodide-shims.py', { cache: 'no-store' });
      if (!shimsResp.ok) {
        throw new Error('Failed to load Faker/PyTorch runtime shims (/pyodide-shims.py)');
      }
      const shimsSrc = await shimsResp.text();
      await py.runPythonAsync(shimsSrc);
      this.mainPy = py;
      this.setStatus('ready', 'Python 3.12 ready (PyTorch, TabFormer, MLflow, PyTest active)');
      return py;
    })();

    try {
      return await this.mainInitPromise;
    } catch (err) {
      this.mainInitPromise = null;
      this.mainPy = null;
      throw err;
    }
  }

  private async runOnMainThread(
    code: string,
    packages?: string[],
    options?: PythonRunOptions
  ): Promise<PythonRunResult> {
    let resultOut: PythonRunResult = {
      stdout: '',
      stderr: '',
      images: [],
      durationMs: 0,
      error: 'Unknown error',
    };

    const task = this.mainQueue.then(async () => {
      const start = performance.now();
      try {
        const py = await this.ensureMainPyodide();
        const needed = detectPackages(code, packages).filter((p) => !this.mainLoadedPackages.has(p));
        if (needed.length > 0) {
          this.setStatus('loading', `Loading packages: ${needed.join(', ')}...`);
          await py.loadPackage(needed);
          needed.forEach((p) => this.mainLoadedPackages.add(p));
        }

        try {
          const filteredForImports = code.replace(/^.*\b(torch|faker|tabformer|mlflow|pytest)\b.*$/gm, '');
          if (filteredForImports.trim()) {
            await py.loadPackagesFromImports(filteredForImports);
          }
        } catch {
          // Ignore optional non-Pyodide warnings
        }

        if ((this.mainLoadedPackages.has('matplotlib') || /\bmatplotlib\b/.test(code)) && !this.mainMplConfigured) {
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
          this.mainMplConfigured = true;
        }

        this.setStatus('running', 'Executing Python script...');
        const filesJson = JSON.stringify(options?.files || {});
        const argvList =
          options?.argv && options.argv.length > 0 ? options.argv : ['main.py'];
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

        let runErr: string | undefined;
        try {
          await py.runPythonAsync(code);
          await py.runPythonAsync(`
if _mpl_ready and plt.get_fignums():
    _custom_show()
`);
        } catch (err: any) {
          runErr = err?.message ? String(err.message) : String(err);
        } finally {
          await py.runPythonAsync(`
sys.stdout = _orig_stdout
sys.stderr = _orig_stderr
`);
        }

        const stdout = await py.runPythonAsync('_stdout_buf.getvalue()');
        const stderr = await py.runPythonAsync('_stderr_buf.getvalue()');
        const imagesProxy = await py.runPythonAsync('_captured_images');
        const images = Array.from(imagesProxy.toJs() as Iterable<string>);
        imagesProxy.destroy();

        this.setStatus('ready', 'Python 3.12 ready');
        resultOut = {
          stdout: String(stdout || ''),
          stderr: String(stderr || ''),
          images: Array.isArray(images) ? images : [],
          durationMs: Math.round(performance.now() - start),
          error: runErr,
        };
      } catch (err: any) {
        const msg = err?.message ? String(err.message) : String(err);
        this.setStatus('error', `Runtime error: ${msg}`);
        resultOut = {
          stdout: '',
          stderr: '',
          images: [],
          durationMs: Math.round(performance.now() - start),
          error: msg,
        };
      }
    });

    this.mainQueue = task.catch(() => {});
    await task;
    return resultOut;
  }

  async warmup(): Promise<void> {
    try {
      const worker = await this.getWorkerIfSupported();
      if (worker) {
        worker.postMessage({ id: 0, type: 'warmup' });
      } else {
        await this.ensureMainPyodide();
      }
    } catch {
      // Warmup failures shouldn't throw unhandled rejections; run() handles retry & feedback
    }
  }

  async run(
    code: string,
    packages?: string[],
    options?: PythonRunOptions
  ): Promise<PythonRunResult> {
    const worker = await this.getWorkerIfSupported();
    if (!worker) {
      return this.runOnMainThread(code, packages, options);
    }

    const id = this.nextId++;
    try {
      const res = await new Promise<PythonRunResult>((resolve, reject) => {
        const timeoutId = window.setTimeout(() => {
          if (this.pending.has(id)) {
            this.pending.delete(id);
            reject(new Error('WORKER_FALLBACK:Execution timed out in worker'));
          }
        }, 60000);

        this.pending.set(id, {
          resolve: (r) => {
            window.clearTimeout(timeoutId);
            resolve(r);
          },
          reject: (e) => {
            window.clearTimeout(timeoutId);
            reject(e);
          },
        });
        worker.postMessage({
          id,
          type: 'run',
          code,
          packages,
          files: options?.files,
          argv: options?.argv,
        });
      });
      return res;
    } catch (err: any) {
      const msg = err?.message ? String(err.message) : String(err);
      if (msg.startsWith('WORKER_FALLBACK:')) {
        if (this.worker) {
          this.worker.terminate();
          this.worker = null;
          this.workerVerified = false;
        }
        this.workerDisabled = true;
        return this.runOnMainThread(code, packages, options);
      }
      return {
        stdout: '',
        stderr: '',
        images: [],
        durationMs: 0,
        error: msg,
      };
    }
  }

  resetRuntime(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.workerVerified = false;
    }
    this.pending.forEach((p) =>
      p.resolve({
        stdout: '',
        stderr: '',
        images: [],
        durationMs: 0,
        error: 'Execution cancelled — runtime restarted.',
      })
    );
    this.pending.clear();
    this.setStatus('idle', 'Runtime reset. Click Run Python to initialize.');
  }
}

export const pyodideRunner = new PyodideManager();
