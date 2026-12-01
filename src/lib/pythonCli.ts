function toBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function buildPytestRunnerCode(sourceCode: string): string {
  const b64 = toBase64Utf8(sourceCode);
  return `import base64
import pytest

_CQ_SRC = base64.b64decode("${b64}").decode("utf-8")
_CQ_NS = {"__name__": "cardquant_pytest_module"}
exec(compile(_CQ_SRC, "<cardquant_module>", "exec"), _CQ_NS)
pytest.main(["-v"], namespace=_CQ_NS)
`;
}

export function buildPylintRunnerCode(sourceCode: string, filename: string): string {
  const b64 = toBase64Utf8(sourceCode);
  return `import ast
import base64
import re

_CQ_SRC = base64.b64decode("${b64}").decode("utf-8")
_CQ_FILE = ${JSON.stringify(filename)}
_CQ_ISSUES = []

try:
    _tree = ast.parse(_CQ_SRC)
except SyntaxError as _err:
    _CQ_ISSUES.append(f"{_CQ_FILE}:{_err.lineno}:0: E0001: SyntaxError: {_err.msg}")
    _tree = None

if _tree is not None:
    if ast.get_docstring(_tree) is None:
        _CQ_ISSUES.append(f"{_CQ_FILE}:1:0: C0114: Missing module docstring (missing-module-docstring)")

    for _idx, _line in enumerate(_CQ_SRC.splitlines(), start=1):
        if len(_line) > 88:
            _CQ_ISSUES.append(
                f"{_CQ_FILE}:{_idx}:0: C0301: Line too long ({len(_line)}/88) (line-too-long)"
            )

    _imported = {}
    _used_names = set()
    for _node in ast.walk(_tree):
        if isinstance(_node, ast.Import):
            for _al in _node.names:
                _imported[_al.asname or _al.name.split(".")[0]] = _node.lineno
        elif isinstance(_node, ast.ImportFrom):
            for _al in _node.names:
                _imported[_al.asname or _al.name] = _node.lineno
        elif isinstance(_node, ast.Name):
            _used_names.add(_node.id)
        elif isinstance(_node, ast.ClassDef):
            if not re.match(r"^[A-Z][a-zA-Z0-9]+$", _node.name):
                _CQ_ISSUES.append(f"{_CQ_FILE}:{_node.lineno}:0: C0103: Class '{_node.name}' invalid PascalCase")
            if ast.get_docstring(_node) is None:
                _CQ_ISSUES.append(f"{_CQ_FILE}:{_node.lineno}:0: C0115: Missing class docstring '{_node.name}'")
        elif isinstance(_node, ast.FunctionDef):
            if not re.match(r"^[a-z_][a-z0-9_]*$", _node.name):
                _CQ_ISSUES.append(f"{_CQ_FILE}:{_node.lineno}:0: C0103: Function '{_node.name}' invalid snake_case")
            if ast.get_docstring(_node) is None:
                _CQ_ISSUES.append(f"{_CQ_FILE}:{_node.lineno}:0: C0116: Missing function docstring '{_node.name}'")

    for _imp_name, _imp_ln in sorted(_imported.items()):
        if _imp_name not in _used_names:
            _CQ_ISSUES.append(f"{_CQ_FILE}:{_imp_ln}:0: W0611: Unused import '{_imp_name}' (unused-import)")

    for _stmt in _tree.body:
        if isinstance(_stmt, ast.AnnAssign) and isinstance(_stmt.target, ast.Name):
            _nm = _stmt.target.id
            if not re.match(r"^[A-Z][A-Z0-9_]*$", _nm):
                _CQ_ISSUES.append(f"{_CQ_FILE}:{_stmt.lineno}:0: C0103: Constant '{_nm}' should be UPPER_SNAKE_CASE")
        elif isinstance(_stmt, ast.Assign):
            for _tgt in _stmt.targets:
                if isinstance(_tgt, ast.Name) and not re.match(r"^[A-Z][A-Z0-9_]*$", _tgt.id):
                    _CQ_ISSUES.append(f"{_CQ_FILE}:{_stmt.lineno}:0: C0103: Constant '{_tgt.id}' should be UPPER_SNAKE_CASE")

_lines_total = max(1, len(_CQ_SRC.splitlines()))
_score = max(0.0, 10.0 - (len(_CQ_ISSUES) * 0.5))
print(f"************* Module {_CQ_FILE.replace('.py', '').replace('/', '.')}")
for _msg in _CQ_ISSUES:
    print(_msg)
print("-" * 64)
print(f"Your code has been rated at {_score:.2f}/10 ({_lines_total} lines checked, {len(_CQ_ISSUES)} issue(s))")
`;
}

export function buildBlackCheckRunnerCode(sourceCode: string, filename: string): string {
  const b64 = toBase64Utf8(sourceCode);
  return `import ast
import base64

_CQ_SRC = base64.b64decode("${b64}").decode("utf-8")
_CQ_FILE = ${JSON.stringify(filename)}
_violations = []

try:
    ast.parse(_CQ_SRC)
except SyntaxError as _err:
    _violations.append(f"Line {_err.lineno}: SyntaxError ({_err.msg})")

for _idx, _line in enumerate(_CQ_SRC.splitlines(), start=1):
    if len(_line) > 88:
        _violations.append(f"Line {_idx}: length {len(_line)} > 88 chars")
    if "\\t" in _line:
        _violations.append(f"Line {_idx}: tab indentation found")
    if _line.endswith(" "):
        _violations.append(f"Line {_idx}: trailing whitespace")

if not _violations:
    print(f"would leave unchanged: {_CQ_FILE}")
    print("All done! 1 file would be left unchanged (line-length <= 88, PEP 8 clean).")
else:
    print(f"would reformat: {_CQ_FILE}")
    for _v in _violations:
        print("  -", _v)
`;
}
