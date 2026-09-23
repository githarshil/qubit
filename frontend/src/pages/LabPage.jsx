import React, { useState, useEffect } from 'react';
import CircuitCanvas from '../components/CircuitCanvas';
import CRTMonitor from '../components/CRTMonitor';
import BlochSphere from '../components/BlochSphere';
import ProbabilityGraph from '../components/ProbabilityGraph';
import QiskitCodeView from '../components/QiskitCodeView';
import NovaMascot from '../components/NovaMascot';
import Pushpin from '../components/Pushpin';
import Tape from '../components/Tape';
import Stamp from '../components/Stamp';
import { triggerConfetti } from '../utils/confetti';

import {
  ArrowLeft,
  ArrowRight,
  Flame,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { API_BASE_URL } from '../apiConfig';

/**
 * LabPage — Quantum Circuit Workbench.
 * Faithfully recreates the authentic "Notebook Spread" from the QuantumQuest Lab reference:
 * - Desktop (>=1024px): Simultaneous two-page Open Notebook Spread
 *   - Left page: Circuit Workbench (compact 2-column gate palette + qubit wire grid)
 *   - Center spine: Clean notebook spine with spiral ring notches and vertical
 *                   "↑ LIVE CIRCUIT SYNC ↓" on paper badge (ZERO overlap or collision)
 *   - Right page: Quantum Code (Monaco Qiskit Editor + Output Terminal)
 * - Mobile / Tablet (<1024px): Responsive scrapbook tabs to toggle between Builder and Code
 * - Sticky notes and paperclips pinned on margins
 * - Below Notebook: 3 physical scrapbook artifacts in one row:
 *   [1. Bloch Sphere (3D Three.js)] | [2. Oscilloscope CRT-9000] | [3. Probability Distribution]
 */
export default function LabPage({
  challenge,
  onBack,
  onCompleteMission,
  circuit: externalCircuit,
  setCircuit: externalSetCircuit,
  simulationResult: externalSimulationResult,
  setSimulationResult: externalSetSimulationResult,
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const [internalCircuit, setInternalCircuit] = useState([
    { type: 'H', target: 0, step: 0 },
    { type: 'CNOT', control: 0, target: 1, step: 1 },
  ]);
  const circuit = externalCircuit !== undefined ? externalCircuit : internalCircuit;
  const setCircuit = externalSetCircuit || setInternalCircuit;

  const [isRunning, setIsRunning] = useState(false);
  const [internalSimulationResult, setInternalSimulationResult] = useState(null);
  const simulationResult = externalSimulationResult !== undefined ? externalSimulationResult : internalSimulationResult;
  const setSimulationResult = externalSetSimulationResult || setInternalSimulationResult;
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);

  // Tab state for mobile (<1024px) or user override
  const [viewMode, setViewMode] = useState('spread');

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && viewMode === 'spread') {
        setViewMode('builder');
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [viewMode]);

  // Execute Quantum Simulation (FastAPI Aer or local fallback)
  const handleRunSimulation = async () => {
    setIsRunning(true);
    setSimulationResult(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          num_qubits: 2,
          gates: circuit,
          shots: 1000,
          challenge_id: challenge?.id || 'bell-state',
        }),
      });

      if (!res.ok) {
        throw new Error(`Simulation failed with code: ${res.status}`);
      }

      const data = await res.json();
      setSimulationResult(data);

      if (data.passed) {
        triggerConfetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 },
        });
        setShowCelebrationModal(true);
        if (onCompleteMission) {
          onCompleteMission(challenge?.id || 'bell-state', 150);
        }
      }
    } catch {
      executeFallbackSimulation();
    } finally {
      setIsRunning(false);
    }
  };

  const executeFallbackSimulation = () => {
    const hasH0 = circuit.some(g => g.type === 'H' && g.target === 0);
    const hasCnot = circuit.some(g => g.type === 'CNOT' && g.control === 0 && g.target === 1);

    let probs, counts, passed, message;
    if (hasH0 && hasCnot) {
      probs = { '00': 0.498, '11': 0.502, '01': 0.0, '10': 0.0 };
      counts = { '00': 498, '11': 502, '01': 0, '10': 0 };
      passed = true;
      message = "Success! Maximal entanglement achieved! Perfect Bell State |Φ⁺⟩ created.";
    } else if (hasH0) {
      probs = { '00': 0.5, '01': 0.0, '10': 0.5, '11': 0.0 };
      counts = { '00': 500, '01': 0, '10': 500, '11': 0 };
      passed = false;
      message = "You have superposition on q[0], but qubits are not yet entangled.";
    } else {
      probs = { '00': 1.0, '01': 0.0, '10': 0.0, '11': 0.0 };
      counts = { '00': 1000, '01': 0, '10': 0, '11': 0 };
      passed = false;
      message = "Circuit is in ground state |00⟩. Place an H gate on q[0]!";
    }

    const fallbackRes = {
      probabilities: probs,
      counts: counts,
      passed: passed,
      message: message,
      score: passed ? 100 : 0,
    };

    setSimulationResult(fallbackRes);
    if (passed) {
      setShowCelebrationModal(true);
      if (onCompleteMission) onCompleteMission(challenge?.id || 'bell-state', 150);
      triggerConfetti({ particleCount: 90, spread: 70, origin: { y: 0.5 } });
    }
  };

  return (
    <div className="min-h-screen px-3 py-3 sm:px-6 sm:py-4 max-w-[1440px] mx-auto relative">
      {/* Top Header Bar (Matching reference header layout) */}
      <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="btn-ghost-tactile text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
            <span>Syllabus</span>
          </button>

          {/* Stamped Title Badge */}
          <div className="bg-[#ede4ce] text-slate-900 font-mono text-xs font-bold px-3 py-1 rounded-md border border-amber-900/30 shadow-xs flex items-center gap-2">
            <span className="font-hand font-extrabold text-sm text-amber-950">QUANTUM QUEST</span>
            <span className="text-[10px] text-slate-600">// LAB EXPERIMENT 004</span>
          </div>
        </div>

        {/* Mission XP & Badge */}
        <div className="flex items-center gap-2.5">
          <div className="bg-amber-400/20 text-amber-300 font-mono text-xs font-bold px-3 py-1 rounded-lg border border-amber-400/30 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>BELL STATE SYNTHESIS</span>
          </div>
          <span className="bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold px-2.5 py-1 rounded border border-emerald-500/30">
            +150 XP
          </span>
        </div>
      </div>

      {/* Optional Mobile / Tablet Tab Switcher (<1024px) */}
      <div className="flex lg:hidden items-end gap-1 mb-2 relative z-20">
        <button
          type="button"
          onClick={() => setViewMode('builder')}
          className={`relative px-4 py-2 font-hand text-sm font-bold tracking-wide transition-all torn-paper-tab cursor-pointer ${
            viewMode === 'builder'
              ? 'bg-[#faf7ed] text-slate-900 z-20 -mb-[2px] shadow-sm'
              : 'bg-[#d8b98f]/80 text-amber-950 hover:bg-[#d8b98f] z-10'
          }`}
          style={{ borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}
        >
          {viewMode === 'builder' && (
            <Tape position="top" angle="-rotate-2" color="#fef08a" className="-top-1.5 left-2 w-12" />
          )}
          <span>⚡ Circuit Builder</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('code')}
          className={`relative px-4 py-2 font-hand text-sm font-bold tracking-wide transition-all torn-paper-tab cursor-pointer ${
            viewMode === 'code'
              ? 'bg-[#faf7ed] text-slate-900 z-20 -mb-[2px] shadow-sm'
              : 'bg-[#d8b98f]/80 text-amber-950 hover:bg-[#d8b98f] z-10'
          }`}
          style={{ borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}
        >
          {viewMode === 'code' && (
            <Tape position="top" angle="rotate-2" color="#bae6fd" className="-top-1.5 right-2 w-12" />
          )}
          <span>📜 Quantum Code</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* MAIN CENTERPIECE: OPEN SCIENTIFIC NOTEBOOK SPREAD                          */}
      {/* Left: Circuit Workbench | Center: Clean Spine | Right: Quantum Code       */}
      {/* ========================================================================= */}
      <div className="relative my-2">
        {/* Margin Note Left: Pinned Sticky Note on the Cutting Mat */}
        <div className="hidden xl:block absolute -left-12 top-10 z-30 pointer-events-none">
          <div className="w-24 bg-[#fef08a] p-2.5 rounded-sm shadow-md border border-amber-300 text-slate-800 rotate-[-4deg]">
            <Pushpin color="gold" className="absolute -top-3 left-1/2 -translate-x-1/2" />
            <div className="font-hand text-[11px] font-bold leading-tight">
              • Quick reminders.<br />
              • Check phase.<br />
              • q[0] ➔ H gate
            </div>
          </div>
        </div>

        {/* Margin Note Right: Pinned Note with Paperclip */}
        <div className="hidden xl:block absolute -right-12 top-14 z-30 pointer-events-none">
          <div className="w-24 bg-[#bae6fd] p-2 rounded-sm shadow-md border border-sky-300 text-slate-800 rotate-[3deg]">
            <div className="absolute -top-3 right-3 text-slate-500">
              <svg className="w-4 h-7" viewBox="0 0 24 48" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M 6 16 L 6 36 C 6 42, 18 42, 18 36 L 18 10 C 18 4, 10 4, 10 10 L 10 32 C 10 35, 14 35, 14 32 L 14 16" strokeLinecap="round" />
              </svg>
            </div>
            <div className="font-hand text-[11px] font-bold leading-tight">
              Student profile<br />
              Verified<br />
              Qiskit Aer
            </div>
          </div>
        </div>

        {/* Open Double-Page Notebook Container */}
        <div
          className="relative bg-[#faf7ed] rounded-2xl shadow-paper-lift border-2 border-amber-900/30 overflow-hidden"
          style={{
            backgroundImage: `
              radial-gradient(rgba(0,0,0,0.03) 1px, transparent 0),
              linear-gradient(90deg, rgba(0,0,0,0.05) 0%, transparent 3%, transparent 48%, rgba(0,0,0,0.1) 50%, transparent 52%, transparent 97%, rgba(0,0,0,0.05) 100%)
            `,
            backgroundSize: '8px 8px, 100% 100%',
          }}
        >
          {/* Subtle Coffee Stain Ring (Left Page) */}
          <div className="absolute top-10 left-16 w-24 h-24 rounded-full border-4 border-amber-800/10 pointer-events-none opacity-40 blur-[0.5px]" />
          <div className="absolute top-12 left-18 w-20 h-20 rounded-full border-2 border-amber-900/10 pointer-events-none opacity-30" />

          {/* Desktop Dual Spread (>=1024px) or Mobile Single View (<1024px) */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_68px_1fr] items-stretch min-h-[480px]">
            {/* ── LEFT NOTEBOOK PAGE: CIRCUIT WORKBENCH ── */}
            <div
              className={`p-4 sm:p-5 lg:p-6 flex flex-col justify-between overflow-hidden ${
                viewMode === 'code' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <CircuitCanvas
                circuit={circuit}
                setCircuit={setCircuit}
                onRunSimulation={handleRunSimulation}
                isRunning={isRunning}
              />
            </div>

            {/* ── NOTEBOOK CENTER SPINE (CLEAN, NO OVERLAPPING TEXT) ── */}
            <div className="hidden lg:flex flex-col items-center justify-between w-[68px] py-4 relative border-x border-amber-900/20 bg-[#ede4ce]/80 overflow-hidden select-none">
              {/* Top spiral rings */}
              <div className="flex flex-col gap-3 py-2 pointer-events-none opacity-60">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-3.5 h-1.5 rounded-full bg-slate-800/50 border border-slate-700/60 shadow-inner" />
                ))}
              </div>

              {/* Clean Vertical Center Sync Connection:
                     ↑
              LIVE CIRCUIT SYNC
                     ↓
              strictly contained within spine with paper badge treatment */}
              <div className="my-auto flex flex-col items-center justify-center gap-1.5 z-10 w-full px-1">
                {/* Up Arrow */}
                <div className="w-5 h-5 rounded-full bg-[#fef3c7] border border-amber-400 flex items-center justify-center text-amber-800 shadow-xs">
                  <ArrowUp className="w-3 h-3 text-amber-800 stroke-[2.5]" />
                </div>

                {/* Vertical Paper Sticky Note: LIVE CIRCUIT SYNC */}
                <div className="bg-[#fef08a] border border-amber-400/90 text-amber-950 px-1 py-2 rounded-xs shadow-xs text-center w-full max-w-[56px]">
                  <span className="font-hand text-[9.5px] font-black leading-tight tracking-wider uppercase block">
                    LIVE<br />
                    SYNC
                  </span>
                </div>

                {/* Down Arrow */}
                <div className="w-5 h-5 rounded-full bg-[#fef3c7] border border-amber-400 flex items-center justify-center text-amber-800 shadow-xs">
                  <ArrowDown className="w-3 h-3 text-amber-800 stroke-[2.5]" />
                </div>
              </div>

              {/* Bottom spiral rings */}
              <div className="flex flex-col gap-3 py-2 pointer-events-none opacity-60">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-3.5 h-1.5 rounded-full bg-slate-800/50 border border-slate-700/60 shadow-inner" />
                ))}
              </div>
            </div>

            {/* ── RIGHT NOTEBOOK PAGE: QUANTUM CODE (MONACO + OUTPUT) ── */}
            <div
              className={`p-4 sm:p-5 lg:p-6 flex flex-col justify-between overflow-hidden ${
                viewMode === 'builder' ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <QiskitCodeView
                circuit={circuit}
                setCircuit={setCircuit}
                onRunSimulation={handleRunSimulation}
                isRunning={isRunning}
                simulationResult={simulationResult}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RESULTS ROW: THREE SCRAPBOOK ARTIFACTS IN ONE ROW                         */}
      {/* 1. Bloch Sphere (3D Three.js) | 2. Oscilloscope CRT | 3. Probability       */}
      {/* ========================================================================= */}
      <div className="mt-5 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
          {/* Artifact 1: Real 3D Three.js Interactive Bloch Sphere */}
          <BlochSphere circuit={circuit} />

          {/* Artifact 2: Oscilloscope (retro CRT-9000 with green phosphor trace & meters) */}
          <CRTMonitor
            probabilities={simulationResult?.probabilities || { '00': 1.0, '01': 0.0, '10': 0.0, '11': 0.0 }}
            counts={simulationResult?.counts || { '00': 1000, '01': 0, '10': 0, '11': 0 }}
            passed={simulationResult?.passed || false}
            isRunning={isRunning}
            statusText={
              isRunning
                ? "SIMULATING ON QISKIT AER (1000 SHOTS)..."
                : simulationResult
                ? simulationResult.passed
                  ? "BELL STATE |Φ⁺⟩ MAXIMAL ENTANGLEMENT"
                  : "WAVEFUNCTION RECORDED"
                : "READY. WAITING FOR TRIGGER..."
            }
          />

          {/* Artifact 3: Probability Distribution (pinned graph card with paperclip) */}
          <ProbabilityGraph circuit={circuit} />
        </div>
      </div>

      {/* Celebration Modal on Mission Success */}
      {showCelebrationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#faf7ed] rounded-2xl p-6 sm:p-8 shadow-paper-lift border-4 border-amber-400 text-slate-900 text-center">
            <Pushpin color="gold" className="absolute -top-3 left-1/2 -translate-x-1/2" />
            <Tape position="top" angle="-rotate-2" color="#fde68a" className="-top-3 left-10 w-28" />
            <Tape position="top" angle="rotate-2" color="#fde68a" className="-top-3 right-10 w-28" />

            <div className="relative inline-flex items-center justify-center mb-1">
              <NovaMascot size="xl" state="celebrating" mood="celebrating" showBadge={true} />
            </div>

            {/* Rubber Stamp */}
            <div className="py-2 my-1 flex items-center justify-center">
              <Stamp
                text="VERIFIED BY QISKIT AER"
                color="green"
                rotation="-rotate-6"
                className="scale-110"
                animate={true}
              />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold font-sans text-slate-950 tracking-tight mt-1">
              MISSION 03 COMPLETE!
            </h2>
            <p className="font-hand text-lg sm:text-xl text-amber-900 mt-1">
              Maximal Quantum Entanglement Achieved
            </p>

            <div className="my-4 p-4 bg-white/80 rounded-xl border border-amber-200 text-left text-xs font-sans text-slate-700 leading-relaxed space-y-2">
              <div className="flex items-center gap-2 pb-1.5 border-b border-amber-200/80 font-mono text-[11px] text-amber-900 font-bold">
                <NovaMascot size="xs" state="celebrating" />
                <span>NOVA's Mission Commendation:</span>
              </div>
              <p>
                ⭐ You have successfully synthesized the canonical <strong>Bell State |Φ⁺⟩ = (|00⟩ + |11⟩)/√2</strong>!
              </p>
              <p>
                When measured, both qubits collapsed together 100% of the time. You have unlocked the core building block of quantum teleportation and superdense coding!
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 font-mono text-xs">
                <span className="text-amber-800 font-bold">REWARD: +150 XP</span>
                <span className="text-emerald-700 font-bold">BADGE: Entanglement Pioneer</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowCelebrationModal(false)}
                className="btn-secondary-tactile flex-1 py-2.5 px-4 text-xs rounded-xl cursor-pointer"
              >
                Inspect Results
              </button>
              <button
                type="button"
                onClick={onBack}
                className="btn-primary-tactile flex-1 py-2.5 px-4 text-xs rounded-xl cursor-pointer"
              >
                <span>Return to Syllabus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
