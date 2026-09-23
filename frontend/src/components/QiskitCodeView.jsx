import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Copy, Check, Play, RotateCcw, ArrowRightLeft, AlertTriangle } from 'lucide-react';

/**
 * Generate Qiskit Python code from the circuit state array.
 * Strictly generates the standard Qiskit code format shown in the reference image:
 *
 * from qiskit import QuantumCircuit
 *
 * qc = QuantumCircuit(2)
 * qc.h(0)
 * qc.cx(0, 1)
 * qc.measure_all()
 */
function circuitToQiskit(circuit) {
  const sorted = [...circuit].sort((a, b) => a.step - b.step);

  const lines = [
    'from qiskit import QuantumCircuit',
    '',
    'qc = QuantumCircuit(2)',
  ];

  if (sorted.length === 0) {
    lines.push('# Wire is empty — place gates on the workbench');
  } else {
    for (const gate of sorted) {
      if (gate.type === 'H') {
        lines.push(`qc.h(${gate.target})`);
      } else if (gate.type === 'X') {
        lines.push(`qc.x(${gate.target})`);
      } else if (gate.type === 'Y') {
        lines.push(`qc.y(${gate.target})`);
      } else if (gate.type === 'Z') {
        lines.push(`qc.z(${gate.target})`);
      } else if (gate.type === 'S') {
        lines.push(`qc.s(${gate.target})`);
      } else if (gate.type === 'T') {
        lines.push(`qc.t(${gate.target})`);
      } else if (gate.type === 'CNOT') {
        lines.push(`qc.cx(${gate.control}, ${gate.target})`);
      } else if (gate.type === 'SWAP') {
        lines.push(`qc.swap(${gate.control ?? 0}, ${gate.target ?? 1})`);
      } else if (gate.type === 'RX') {
        lines.push(`qc.rx(3.14159/2, ${gate.target})`);
      } else if (gate.type === 'RY') {
        lines.push(`qc.ry(3.14159/2, ${gate.target})`);
      } else if (gate.type === 'RZ') {
        lines.push(`qc.rz(3.14159/2, ${gate.target})`);
      } else if (gate.type === 'MEASURE') {
        lines.push(`qc.measure(${gate.target}, ${gate.target})`);
      }
    }
  }

  lines.push('qc.measure_all()');
  return lines.join('\n');
}

/**
 * Parse Qiskit code back into circuit gate array.
 * Returns { gates: Array, warnings: string[] }
 */
function parseQiskitToCircuit(code) {
  const lines = code.split('\n');
  const gates = [];
  const warnings = [];
  let stepCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Skip empty lines, comments, imports, setup and measure_all lines
    if (!line || line.startsWith('#') || line.startsWith('from ') || line.startsWith('import ')) continue;
    if (line.startsWith('qc = ') || line.startsWith('qc.measure_all') || line.startsWith('print') || line.startsWith('simulator') || line.startsWith('result')) continue;

    // Single qubit standard gates: h, x, y, z, s, t
    const singleMatch = line.match(/^qc\.(h|x|y|z|s|t)\(\s*(\d+)\s*\)/i);
    if (singleMatch) {
      const type = singleMatch[1].toUpperCase();
      const target = parseInt(singleMatch[2], 10);
      if ((target === 0 || target === 1) && stepCounter < 4) {
        gates.push({ type, target, step: stepCounter++ });
        continue;
      } else {
        warnings.push(`Line ${i + 1}: qubit index ${target} out of range (0-1) or maximum 4 steps exceeded`);
        continue;
      }
    }

    // Rotation gates: rx, ry, rz
    const rotMatch = line.match(/^qc\.(rx|ry|rz)\(\s*([^,]+)\s*,\s*(\d+)\s*\)/i);
    if (rotMatch) {
      const type = rotMatch[1].toUpperCase();
      const target = parseInt(rotMatch[3], 10);
      if ((target === 0 || target === 1) && stepCounter < 4) {
        gates.push({ type, target, step: stepCounter++, param: Math.PI / 2 });
        continue;
      } else {
        warnings.push(`Line ${i + 1}: qubit index ${target} out of range (0-1) or maximum 4 steps exceeded`);
        continue;
      }
    }

    // Measure: qc.measure(q, c)
    const measMatch = line.match(/^qc\.measure\(\s*(\d+)\s*,\s*(\d+)\s*\)/i);
    if (measMatch) {
      const target = parseInt(measMatch[1], 10);
      if ((target === 0 || target === 1) && stepCounter < 4) {
        gates.push({ type: 'MEASURE', target, step: stepCounter++ });
        continue;
      }
    }

    // Two-qubit gates: cx / cnot
    const cxMatch = line.match(/^qc\.(cx|cnot)\(\s*(\d+)\s*,\s*(\d+)\s*\)/i);
    if (cxMatch) {
      const control = parseInt(cxMatch[2], 10);
      const target = parseInt(cxMatch[3], 10);
      if (
        (control === 0 || control === 1) &&
        (target === 0 || target === 1) &&
        control !== target &&
        stepCounter < 4
      ) {
        gates.push({ type: 'CNOT', control, target, step: stepCounter++ });
        continue;
      } else {
        warnings.push(`Line ${i + 1}: invalid CNOT operands (${control}, ${target})`);
        continue;
      }
    }

    // Two-qubit gates: swap
    const swapMatch = line.match(/^qc\.swap\(\s*(\d+)\s*,\s*(\d+)\s*\)/i);
    if (swapMatch) {
      const control = parseInt(swapMatch[1], 10);
      const target = parseInt(swapMatch[2], 10);
      if (stepCounter < 4) {
        gates.push({ type: 'SWAP', control, target, step: stepCounter++ });
        continue;
      }
    }

    // Flag any unrecognized lines that start with qc.
    if (line.startsWith('qc.')) {
      warnings.push(`Line ${i + 1}: unsupported gate operation "${line.split('(')[0]}"`);
    }
  }

  return { gates, warnings };
}

// Lazy-load Monaco
const MonacoEditor = React.lazy(() => import('@monaco-editor/react'));

/**
 * QiskitCodeView — Right page of the Quantum Laboratory Notebook.
 * Faithfully matches the QuantumQuest Lab reference illustration:
 * - Header: "⌘ QUANTUM CODE", "● READY", "RUN CODE", "COPY", "RESET"
 * - Monaco Editor loaded with Python Qiskit code
 * - "Python ▾" language tag
 * - Embedded terminal OUTPUT window with live execution status and probabilities
 * - Two-way sync: "APPLY TO CIRCUIT" action when code is edited
 */
export default function QiskitCodeView({
  circuit = [],
  setCircuit,
  onRunSimulation,
  isRunning = false,
  simulationResult = null,
}) {
  const [copied, setCopied] = useState(false);
  const [parseWarnings, setParseWarnings] = useState([]);
  const [userEditedCode, setUserEditedCode] = useState(null);
  const editorRef = useRef(null);

  // Auto-generate code from visual circuit
  const generatedCode = useMemo(() => circuitToQiskit(circuit), [circuit]);
  const isEdited = userEditedCode !== null;
  const currentCode = isEdited ? userEditedCode : generatedCode;

  const handleCopy = useCallback(async () => {
    const code = editorRef.current ? editorRef.current.getValue() : currentCode;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [currentCode]);

  // Two-way sync: Parse Qiskit code back to circuit gate state
  const handleApplyToCircuit = useCallback(() => {
    const code = editorRef.current ? editorRef.current.getValue() : currentCode;
    const { gates, warnings } = parseQiskitToCircuit(code);
    setParseWarnings(warnings);

    if (gates.length > 0 || code.trim().split('\n').filter(l => l.trim().startsWith('qc.') && !l.trim().startsWith('qc = ') && !l.trim().startsWith('qc.measure')).length === 0) {
      if (setCircuit) setCircuit(gates);
      setUserEditedCode(null);
    }
  }, [currentCode, setCircuit]);

  const handleResetCode = useCallback(() => {
    setUserEditedCode(null);
    setParseWarnings([]);
  }, []);

  const handleEditorDidMount = useCallback((editor, monaco) => {
    editorRef.current = editor;

    // Define custom dark navy/CRT theme matching the reference layout
    monaco.editor.defineTheme('quantum-lab-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '10b981', fontStyle: 'italic' },
        { token: 'keyword', foreground: '38bdf8', fontStyle: 'bold' },
        { token: 'string', foreground: 'fcd34d' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'identifier', foreground: 'f8fafc' },
        { token: 'delimiter', foreground: '94a3b8' },
        { token: 'type', foreground: 'c084fc' },
      ],
      colors: {
        'editor.background': '#0a1526',
        'editor.foreground': '#f8fafc',
        'editor.lineHighlightBackground': '#112240',
        'editorCursor.foreground': '#38bdf8',
        'editor.selectionBackground': '#1e3a5f',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#38bdf8',
        'editorGutter.background': '#07101e',
        'editorWidget.background': '#0a1526',
        'editorWidget.border': '#1e3a5f',
        'scrollbar.shadow': '#000000',
        'scrollbarSlider.background': '#1e3a5f80',
        'scrollbarSlider.hoverBackground': '#38bdf840',
      },
    });

    monaco.editor.setTheme('quantum-lab-dark');
  }, []);

  const handleEditorChange = useCallback((value) => {
    setUserEditedCode(value || '');
    setParseWarnings([]);
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none">
      {/* Page Header (Right side of notebook) */}
      <div className="border-b border-amber-900/15 pb-2 mb-2.5 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-800 font-mono text-sm font-bold">⌘</span>
          <h3 className="font-hand text-lg sm:text-xl font-extrabold tracking-wider text-slate-900 uppercase">
            QUANTUM CODE
          </h3>
        </div>

        {/* Action Controls: Ready indicator, RUN CODE, COPY, RESET */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Dot */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950/20 border border-emerald-800/30">
            <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
            <span className="font-mono text-[10px] font-bold text-emerald-800 tracking-wider">
              {isRunning ? 'RUNNING' : 'READY'}
            </span>
          </div>

          {/* Apply to Circuit (if code edited) */}
          {isEdited && (
            <button
              type="button"
              onClick={handleApplyToCircuit}
              className="px-2 py-1 rounded text-[10px] font-mono font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm transition-all flex items-center gap-1 animate-pulse"
              title="Parse Qiskit code and update circuit grid"
            >
              <ArrowRightLeft className="w-3 h-3" />
              <span>APPLY TO CIRCUIT</span>
            </button>
          )}

          {/* RUN CODE */}
          {onRunSimulation && (
            <button
              type="button"
              onClick={onRunSimulation}
              disabled={isRunning || circuit.length === 0}
              className="px-2.5 py-1 rounded-md text-[11px] font-sans font-extrabold bg-[#1e293b] hover:bg-[#0f172a] text-emerald-300 border border-slate-700 shadow-xs transition-all flex items-center gap-1 disabled:opacity-50"
              title="Run simulation on Qiskit Aer"
            >
              <Play className="w-3 h-3 fill-emerald-300" />
              <span>RUN CODE</span>
            </button>
          )}

          {/* COPY */}
          <button
            type="button"
            onClick={handleCopy}
            className={`px-2 py-1 rounded-md text-[11px] font-sans font-bold border transition-all flex items-center gap-1 ${
              copied
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : 'bg-[#ede6d4] hover:bg-[#e2d8be] text-slate-700 border-amber-900/20'
            }`}
            title="Copy code to clipboard"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 text-slate-500" />}
            <span>{copied ? 'COPIED' : 'COPY'}</span>
          </button>

          {/* RESET */}
          {isEdited && (
            <button
              type="button"
              onClick={handleResetCode}
              className="px-2 py-1 rounded-md text-[11px] font-sans font-bold bg-[#ede6d4] hover:bg-[#e2d8be] text-slate-700 border-amber-900/20 transition-all flex items-center gap-1"
              title="Reset code to match visual circuit"
            >
              <RotateCcw className="w-3 h-3 text-slate-500" />
              <span>RESET</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor & Output Container */}
      <div className="flex-1 flex flex-col rounded-xl overflow-hidden border border-slate-700/80 shadow-inner bg-[#0a1526]">
        {/* Monaco Editor Pane */}
        <div className="relative flex-1" style={{ minHeight: '170px' }}>
          <React.Suspense
            fallback={
              <div className="flex items-center justify-center bg-[#0a1526] text-slate-400 font-mono text-xs p-6" style={{ minHeight: '170px' }}>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border border-sky-400 border-t-transparent animate-spin" />
                  <span>Loading Qiskit Editor...</span>
                </div>
              </div>
            }
          >
            <MonacoEditor
              height="180px"
              language="python"
              value={currentCode}
              onChange={handleEditorChange}
              onMount={handleEditorDidMount}
              options={{
                fontSize: 12.5,
                fontFamily: '"JetBrains Mono", Consolas, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                glyphMargin: false,
                folding: false,
                automaticLayout: true,
                wordWrap: 'on',
                padding: { top: 8, bottom: 8 },
                renderLineHighlight: 'line',
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                smoothScrolling: true,
                scrollbar: {
                  verticalScrollbarSize: 5,
                  horizontalScrollbarSize: 5,
                },
              }}
            />
          </React.Suspense>
        </div>

        {/* Parse Warnings if edited syntax doesn't match */}
        {parseWarnings.length > 0 && (
          <div className="px-3 py-1.5 bg-amber-500/10 border-t border-amber-500/30 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
            <div className="text-[10px] font-mono text-amber-300">
              <span className="font-bold">Notice: </span>
              {parseWarnings.map((w, idx) => (
                <div key={idx}>{w}</div>
              ))}
            </div>
          </div>
        )}

        {/* Language selector & Output Terminal divider */}
        <div className="flex items-center justify-between px-3 py-1 bg-[#060d18] border-t border-slate-800 text-[10px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5 cursor-default">
            <span>Python</span>
            <span className="text-[8px]">▾</span>
          </div>
          <span className="text-[9px] text-slate-500">Qiskit Aer Simulator</span>
        </div>

        {/* Embedded Terminal OUTPUT Window (Matches Reference Image) */}
        <div className="bg-[#050b14] border-t border-slate-800 p-2.5 font-mono text-xs text-slate-300">
          <div className="text-[9px] uppercase tracking-wider font-bold text-slate-500 mb-1">
            OUTPUT
          </div>
          <div className="space-y-0.5 text-[11px] leading-tight text-emerald-400">
            {isRunning ? (
              <div className="text-amber-400 animate-pulse">
                &gt; Executing circuit on Qiskit Aer simulator (1000 shots)...
              </div>
            ) : simulationResult ? (
              <>
                <div className="text-emerald-300">&gt; Circuit executed successfully</div>
                <div className="text-slate-400">&gt; 1000 shots</div>
                {simulationResult.counts && (
                  Object.entries(simulationResult.counts)
                    .filter(([, cnt]) => cnt > 0)
                    .map(([state, cnt]) => (
                      <div key={state} className="text-sky-300">
                        &gt; |{state}⟩ {(cnt / 10).toFixed(1)}%
                      </div>
                    ))
                )}
                {simulationResult.passed && (
                  <div className="text-amber-300 font-bold mt-1">
                    &gt; Target state |Φ⁺⟩ verified!
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-slate-400">&gt; Circuit ready for simulation</div>
                <div className="text-slate-500">&gt; Click [RUN CODE] or [RUN CIRCUIT] to execute</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
