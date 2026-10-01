import React, { useState } from 'react';

// Reusable SVG Masking Tape Component
function MaskingTape({
  className = '',
  width = 160,
  height = 34,
  color = '#f4d866',
  accentColor = '#fff0a5',
  opacity = 0.92,
  children
}) {
  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 260 80"
        className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-xs"
        preserveAspectRatio="none"
      >
        <path
          d="M8 14L252 4 246 66 12 76Z"
          fill={color}
          opacity={opacity}
        />
        <path
          d="M12 18L248 9"
          stroke={accentColor}
          opacity="0.45"
          strokeWidth="4"
        />
      </svg>
      {children && (
        <span className="relative z-10 font-mono text-[10px] sm:text-[11px] font-bold tracking-wider px-3 text-[#11332b]">
          {children}
        </span>
      )}
    </div>
  );
}

// Reusable Pushpin Component using pushpin.svg
function Pushpin({
  color = 'red', // 'red', 'gold', 'teal', 'green'
  className = 'w-5 h-6',
  style = {}
}) {
  const colorMap = {
    red: { fill: '#e34e3f', stroke: '#8c2c28', highlight: '#ff9a87' },
    gold: { fill: '#f59e0b', stroke: '#b45309', highlight: '#fde68a' },
    teal: { fill: '#06b6d4', stroke: '#0e7490', highlight: '#a5f3fc' },
    green: { fill: '#10b981', stroke: '#047857', highlight: '#6ee7b7' },
  };
  const c = colorMap[color] || colorMap.red;

  return (
    <div className={`select-none pointer-events-none drop-shadow-[1px_3px_4px_rgba(0,0,0,0.35)] ${className}`} style={style}>
      <svg viewBox="0 0 100 130" className="w-full h-full overflow-visible">
        <circle cx="50" cy="38" r="28" fill={c.fill} stroke={c.stroke} strokeWidth="4" />
        <path d="M28 56L72 56 63 92 37 92Z" fill="#c8d1c9" />
        <path d="M50 91V125" stroke="#d7b04c" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="50" cy="28" rx="14" ry="8" fill={c.highlight} opacity="0.55" />
      </svg>
    </div>
  );
}

// Reusable Glass Pin Bead
function PinBead({ color = '#8d70a9', size = 9, className = '' }) {
  return (
    <div
      className={`rounded-full select-none pointer-events-none ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: color,
        border: '1.5px solid rgba(255,255,255,0.7)',
        boxShadow: `0 2px 4px rgba(0,0,0,0.4), inset 1px 1px 2px rgba(255,255,255,0.8), inset -1px -1px 2px rgba(0,0,0,0.3)`
      }}
    />
  );
}

// Reusable Paperclip Component using paperclip.svg
function Paperclip({ className = 'w-6 h-11', style = {} }) {
  return (
    <div className={`select-none pointer-events-none drop-shadow-[2px_3px_4px_rgba(0,0,0,0.35)] ${className}`} style={style}>
      <svg viewBox="0 0 100 160" className="w-full h-full">
        <path
          d="M68 18C35-2 13 25 18 55l12 76c3 20 34 19 32-3L51 52c-1-10 14-14 16-2l10 74c5 37-50 49-60 9L5 58C-3 12 54-7 84 21"
          fill="none"
          stroke="#9ba6a2"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M68 18C35-2 13 25 18 55l12 76c3 20 34 19 32-3L51 52c-1-10 14-14 16-2l10 74c5 37-50 49-60 9L5 58C-3 12 54-7 84 21"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

// Distressed Rubber Stamp Component matching REFERENCE_TARGET.png
function RubberStamp({ type = 'unlocked', className = '' }) {
  if (type === 'unlocked') {
    return (
      <div className={`inline-block border-2 border-[#16803d] px-2 py-0.5 rounded-xs text-[#16803d] font-mono font-black text-[13px] tracking-wider transform -rotate-2 select-none bg-[#16803d]/5 shadow-[0_0_1px_rgba(22,128,61,0.5)] ${className}`}>
        <div className="border border-[#16803d] px-2 py-0.2 uppercase">
          UNLOCKED
        </div>
      </div>
    );
  }

  if (type === 'new') {
    return (
      <div className={`inline-block border-2 border-[#dc2626] px-2 py-0.5 rounded-xs text-[#dc2626] font-mono font-black text-[13px] tracking-wider transform -rotate-1 select-none bg-[#dc2626]/5 shadow-[0_0_1px_rgba(220,38,38,0.5)] ${className}`}>
        <div className="border border-[#dc2626] px-2 py-0.2 uppercase">
          NEW CASE
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-block border-[2.5px] border-[#475569] px-3 py-1 rounded-xs text-[#475569] font-mono font-black text-sm tracking-widest transform -rotate-6 select-none bg-[#475569]/5 shadow-[0_0_1px_rgba(71,85,105,0.4)] ${className}`}>
      <div className="border border-[#475569] px-2 py-0.5 uppercase">
        LOCKED
      </div>
    </div>
  );
}

export default function QuantumAlgorithmsPage({
  onSelectCase = () => {},
  onBack = () => {},
  onNavigate = () => {}
}) {
  const [clickedLockedCase, setClickedLockedCase] = useState(null);

  const handleCaseClick = (caseId) => {
    if (caseId === 'case-001') {
      onSelectCase({ id: 'case-001', name: 'The Vault', algorithm: "Grover's Search" });
    } else if (caseId === 'case-002') {
      onSelectCase({ id: 'case-002', name: 'The Mystery Box', algorithm: 'Deutsch-Jozsa' });
    } else {
      setClickedLockedCase(caseId);
      setTimeout(() => setClickedLockedCase(null), 1800);
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#053b34] overflow-x-hidden select-none pb-6 flex flex-col justify-between">
      {/* 1. SCIENTIFIC GRID BACKGROUND LAYER */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `url('/quantum_algorithms_svg_assets/scientific-grid.svg')`,
          backgroundRepeat: 'repeat',
          backgroundPosition: 'center top',
          backgroundSize: '1600px 900px',
          opacity: 0.92
        }}
      />

      {/* Radial vignette overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 45%, rgba(5, 59, 52, 0.05) 0%, rgba(2, 26, 22, 0.72) 100%)'
        }}
      />

      {/* Coordinate ticks along Top, Left, and Bottom matching REFERENCE_TARGET */}
      <div className="fixed top-0 inset-x-0 h-4 border-b border-[#7ad8ca]/15 flex items-center justify-between px-3 font-mono text-[9px] text-[#7ad8ca]/30 pointer-events-none z-0 overflow-hidden">
        {Array.from({ length: 40 }).map((_, i) => (
          <span key={i} className="flex-1 text-center">{String(i + 1).padStart(2, '0')}</span>
        ))}
      </div>
      <div className="fixed bottom-0 inset-x-0 h-4 border-t border-[#7ad8ca]/15 flex items-center justify-between px-3 font-mono text-[9px] text-[#7ad8ca]/30 pointer-events-none z-0 overflow-hidden">
        {Array.from({ length: 40 }).map((_, i) => (
          <span key={i} className="flex-1 text-center">{String(i + 1).padStart(2, '0')}</span>
        ))}
      </div>

      {/* 2. CHALK SCIENTIFIC DRAWINGS & BACKGROUND FORMULAS */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden text-[#7ad8ca]/35 font-mono text-xs">
        {/* Top-Left Bloch Sphere Diagram */}
        <div className="absolute top-16 left-6 sm:left-10 hidden md:block">
          <div className="font-mono text-xs text-[#9ee8de]/40 mb-1">
            H = 1/√2 [ |0⟩ + |1⟩ ]
          </div>
          <svg width="130" height="130" viewBox="0 0 120 120" className="stroke-[#7ad8ca]/25 fill-none">
            <circle cx="60" cy="60" r="44" strokeWidth="1.2" />
            <line x1="60" y1="12" x2="60" y2="108" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="12" y1="60" x2="108" y2="60" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="60" y1="60" x2="92" y2="28" strokeWidth="1.8" className="stroke-[#9ee8de]/45" />
            <polygon points="90,26 95,27 94,32" fill="#9ee8de" opacity="0.6" />
            <text x="64" y="24" fill="#9ee8de" fontSize="11" opacity="0.5">|0⟩</text>
            <text x="64" y="106" fill="#9ee8de" fontSize="11" opacity="0.5">|1⟩</text>
            <text x="100" y="56" fill="#7ad8ca" fontSize="10" opacity="0.4">x</text>
            <text x="50" y="20" fill="#7ad8ca" fontSize="10" opacity="0.4">y</text>
          </svg>
        </div>

        {/* Mid-Left Sine Wave Packet */}
        <div className="absolute top-[48%] left-5 hidden lg:block">
          <svg width="100" height="50" viewBox="0 0 100 50" className="stroke-[#7ad8ca]/25 fill-none">
            <path d="M0 25 Q 12 5, 25 25 T 50 25 T 75 25 T 100 25" strokeWidth="1.5" />
            <line x1="0" y1="25" x2="100" y2="25" strokeWidth="0.8" strokeDasharray="2 2" />
          </svg>
        </div>

        {/* Bottom-Left Gaussian Wavefunction */}
        <div className="absolute bottom-6 left-8 hidden md:block">
          <svg width="130" height="60" viewBox="0 0 130 60" className="stroke-[#7ad8ca]/25 fill-none">
            <path d="M5 50 C 35 50, 45 12, 65 12 C 85 12, 95 50, 125 50" strokeWidth="1.5" />
            <line x1="5" y1="50" x2="125" y2="50" strokeWidth="1" />
          </svg>
          <div className="font-mono text-[11px] text-[#9ee8de]/35 mt-0.5">
            P(x) = |⟨x|ψ⟩|²
          </div>
        </div>

        {/* Top-Right Circuit Diagram & Annotations */}
        <div className="absolute top-16 right-8 sm:right-12 text-right hidden md:block">
          <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] text-[#9ee8de]/40 mb-1.5">
            <span className="border border-[#7ad8ca]/30 px-1 py-0.5 rounded text-[10px]">G</span>
            <span>—</span>
            <span className="border border-[#7ad8ca]/30 px-1 py-0.5 rounded text-[10px]">H</span>
            <span>—</span>
            <span className="border border-[#7ad8ca]/30 px-1 py-0.5 rounded text-[10px]">X</span>
          </div>
          <div className="font-mono text-[11px] text-[#9ee8de]/40 mb-2">
            |ψ⟩ = α|0⟩ + β|1⟩
          </div>
          <div className="font-handwriting text-xs text-[#e2e8f0]/45 leading-tight pr-1">
            Different problems.<br />
            Different quantum tricks.
          </div>
          <svg width="50" height="30" viewBox="0 0 50 30" className="ml-auto stroke-[#9ee8de]/35 fill-none mt-1">
            <path d="M 45 5 Q 30 20, 8 24" strokeWidth="1.2" />
            <polygon points="10,21 6,24 10,27" fill="#9ee8de" opacity="0.4" />
          </svg>
        </div>

        {/* Mid-Right Boxed Gate */}
        <div className="absolute top-[48%] right-6 hidden lg:block">
          <div className="w-7 h-7 border border-[#7ad8ca]/25 flex items-center justify-center font-mono text-[11px] text-[#7ad8ca]/40">
            X
          </div>
        </div>

        {/* Bottom-Right Quantum Intuition Circuit */}
        <div className="absolute bottom-6 right-10 text-right hidden md:block">
          <div className="font-handwriting text-xs text-[#e2e8f0]/45 mb-1 flex items-center justify-end gap-1.5">
            <span>Build your quantum intuition</span>
            <span className="text-[#9ee8de]/50">→</span>
          </div>
          <div className="flex items-center justify-end gap-1 font-mono text-[11px] text-[#9ee8de]/40">
            <span>—</span>
            <span className="border border-[#7ad8ca]/30 px-1.5 py-0.5 rounded text-[10px]">H</span>
            <span>—</span>
            <span className="border border-[#7ad8ca]/30 px-1.5 py-0.5 rounded text-[10px]">Y</span>
            <span>—</span>
            <span className="border border-[#7ad8ca]/30 px-1.5 py-0.5 rounded text-[10px]">H</span>
            <span>—</span>
          </div>
        </div>
      </div>

      {/* 3. MAIN CENTRAL VIEWPORT WORKSPACE */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-1 sm:pt-2 flex flex-col items-center flex-1 justify-center">
        
        {/* ========================================================================= */}
        {/* HEADER SECTION (Below Navbar)                                             */}
        {/* ========================================================================= */}
        <div className="text-center mb-3 sm:mb-4 relative flex flex-col items-center">
          {/* Masking tape label */}
          <div className="mb-1.5">
            <MaskingTape width={290} height={34} color="#f4d866" opacity={0.94}>
              EXPERIMENT LOG // QUANTUM ALGORITHMS
            </MaskingTape>
          </div>

          {/* Main Title & Handwritten Annotation Row */}
          <div className="relative inline-flex items-center justify-center flex-wrap gap-x-4">
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight text-white font-sans drop-shadow-md leading-none">
              Quantum Algorithms
            </h1>

            {/* Handwritten ACTIVE INVESTIGATION badge with chalk underline & arrow */}
            <div className="relative md:absolute md:left-[102%] md:top-1 md:whitespace-nowrap select-none mt-1 md:mt-0">
              <span className="font-handwriting text-white text-base sm:text-lg lg:text-xl font-bold tracking-wider inline-block transform -rotate-3">
                ACTIVE INVESTIGATION
              </span>
              {/* Double Yellow Chalk Underline */}
              <svg width="150" height="12" viewBox="0 0 150 12" className="stroke-[#facc15] fill-none -mt-1">
                <path d="M 5 4 Q 75 1, 145 5" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M 12 9 Q 80 6, 140 10" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              {/* Curved downward chalk arrow */}
              <svg width="35" height="26" viewBox="0 0 40 30" className="hidden md:block absolute -bottom-4 left-8 stroke-white/60 fill-none">
                <path d="M 8 2 Q 20 10, 26 22" strokeWidth="1.4" strokeLinecap="round" />
                <polygon points="23,22 27,24 27,19" fill="white" opacity="0.6" />
              </svg>
            </div>
          </div>

          {/* Subtitle */}
          <p className="mt-1 text-slate-200 text-xs sm:text-sm lg:text-base font-sans font-normal opacity-90">
            Solve cases with quantum tricks.
          </p>
        </div>

        {/* ========================================================================= */}
        {/* 2 × 2 CASE FILE GRID WITH SURROUNDING STICKY NOTES                        */}
        {/* ========================================================================= */}
        <div className="relative w-full max-w-[1240px]">

          {/* Left Pinned Yellow Note: Explore, Learn, Solve, Level up */}
          <div className="absolute -left-20 xl:-left-24 top-[58%] -translate-y-1/2 z-20 hidden md:block select-none pointer-events-none">
            <div className="relative w-26 bg-[#fef08a] p-2.5 rounded-xs shadow-[3px_6px_15px_rgba(0,0,0,0.35)] transform -rotate-6">
              <Pushpin color="green" className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-5 z-20" />
              <div className="font-handwriting text-slate-800 text-xs leading-snug pt-0.5">
                <div>✓ Explore</div>
                <div>✓ Learn</div>
                <div>✓ Solve</div>
                <div>✓ Level up</div>
              </div>
            </div>

            {/* Chalk "QUANTUM CASE FILES" label + arrow */}
            <div className="mt-6 font-handwriting text-[11px] text-[#9ee8de]/55 tracking-wide uppercase transform rotate-6 pl-1">
              <div>QUANTUM</div>
              <div>CASE FILES</div>
              <svg width="40" height="30" viewBox="0 0 45 35" className="stroke-[#9ee8de]/45 fill-none mt-0.5">
                <path d="M 8 25 Q 22 15, 36 5" strokeWidth="1.2" />
                <polygon points="34,4 38,4 37,8" fill="#9ee8de" opacity="0.5" />
              </svg>
            </div>
          </div>

          {/* Right Taped Paper Scrap: SAME MATHEMATICS. NEW PERSPECTIVE. */}
          <div className="absolute -right-16 xl:-right-20 top-[68%] -translate-y-1/2 z-20 hidden lg:block select-none pointer-events-none">
            <div className="relative bg-[#f4eedb] border border-[#d5cbaf] px-2.5 py-1.5 rounded-xs shadow-[2px_5px_12px_rgba(0,0,0,0.3)] transform rotate-3">
              {/* Top Tape */}
              <div className="absolute -top-2.5 left-2 w-8 h-4 bg-[#f4d866]/80 transform -rotate-6 rounded-xs shadow-xs" />
              <div className="font-mono text-[9px] text-slate-700 font-bold leading-tight uppercase tracking-wider text-center">
                SAME<br />
                MATHEMATICS.<br />
                NEW PERSPECTIVE.
              </div>
            </div>
          </div>

          {/* Actual 2x2 Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 w-full">

            {/* --------------------------------------------------------------------- */}
            {/* CASE 001: THE VAULT (Grover's Search)                                */}
            {/* --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCaseClick('case-001')}
              className="group relative bg-[#f6efe0] rounded-xl border border-[#c7bda6] p-3.5 sm:p-4 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.45),0_4px_10px_-2px_rgba(0,0,0,0.3)] hover:shadow-[0_18px_36px_-6px_rgba(0,0,0,0.6),0_8px_16px_-4px_rgba(0,0,0,0.35)] transition-all duration-200 cursor-pointer hover:-translate-y-0.5 flex flex-col justify-between overflow-hidden select-none h-[255px]"
            >
              {/* Ruled horizontal notebook lines */}
              <div
                className="absolute inset-0 pointer-events-none opacity-15"
                style={{
                  backgroundImage: 'linear-gradient(to bottom, #6b685e 1px, transparent 1px)',
                  backgroundSize: '100% 22px',
                  backgroundPosition: '0 10px'
                }}
              />

              {/* Tape Decorations on Case 001 */}
              {/* Top-Left Sage Green Tape */}
              <div className="absolute -top-3 -left-4 w-20 h-7 bg-[#8fb39c]/90 transform -rotate-35 z-20 shadow-xs rounded-xs pointer-events-none" />
              {/* Cyan glass bead pin on left */}
              <PinBead color="#06b6d4" size={9} className="absolute top-7 -left-1 z-20" />
              {/* Red pushpin at top */}
              <Pushpin color="red" className="absolute -top-3 left-[36%] w-4 h-5 z-20" />
              {/* Bottom-Left Yellow Tape */}
              <div className="absolute -bottom-2.5 -left-2.5 w-16 h-6 bg-[#f4d866]/85 transform rotate-25 z-20 shadow-xs rounded-xs pointer-events-none" />

              {/* Content Flex Container */}
              <div className="relative z-10 flex flex-row gap-3 items-stretch justify-between h-full">
                
                {/* Left Column: Metadata & Details */}
                <div className="w-[45%] flex flex-col justify-between">
                  <div>
                    {/* Case Pill */}
                    <div className="inline-block bg-[#122336] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase mb-1 shadow-xs">
                      CASE 001
                    </div>

                    {/* Title & Subtitle */}
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mb-0.5 font-sans">
                      THE VAULT
                    </h2>
                    <p className="text-slate-600 font-sans text-xs font-semibold mb-2">
                      Grover's Search
                    </p>

                    {/* UNLOCKED Stamp */}
                    <div className="mb-2">
                      <RubberStamp type="unlocked" />
                    </div>
                  </div>

                  {/* Bottom Stats: Stars, Time, Progress */}
                  <div className="space-y-1.5 pt-1.5 border-t border-[#d8cdb4]/60">
                    <div className="flex items-center justify-between text-xs">
                      {/* Stars ★★☆ */}
                      <div className="flex items-center text-amber-500 text-xs tracking-tight">
                        <span>★</span>
                        <span>★</span>
                        <span className="text-slate-300">★</span>
                      </div>

                      {/* Estimated Time */}
                      <div className="flex items-center gap-1 font-mono text-[10px] text-slate-600">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-500">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>Est. time: 15 min</span>
                      </div>
                    </div>

                    {/* Progress Bar: 60% */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-[#d4c9b2] rounded-full overflow-hidden p-0.5">
                        <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full w-[60%]" />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-800">
                        60%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Grover's Search Vault Artwork & Overlaid Sticky Note */}
                <div className="relative w-[55%] rounded-lg bg-[#24364e] border border-[#3b4f6b] p-1.5 overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Rich SVG Blueprint Illustration of 3D Lockers */}
                  <svg viewBox="0 0 400 240" className="w-full h-full">
                    {/* Isometric Blueprint Grid */}
                    <g stroke="#65d7cc" strokeWidth="0.8" opacity="0.18">
                      <line x1="0" y1="180" x2="400" y2="180" />
                      <line x1="0" y1="210" x2="400" y2="210" />
                      <line x1="40" y1="150" x2="160" y2="240" />
                      <line x1="120" y1="150" x2="240" y2="240" />
                      <line x1="200" y1="150" x2="320" y2="240" />
                      <line x1="280" y1="150" x2="400" y2="240" />
                      <line x1="360" y1="150" x2="400" y2="180" />
                      <line x1="120" y1="240" x2="0" y2="150" />
                      <line x1="200" y1="240" x2="80" y2="150" />
                      <line x1="280" y1="240" x2="160" y2="150" />
                      <line x1="360" y1="240" x2="240" y2="150" />
                    </g>

                    {/* Locker 1 (Slate Blue) */}
                    <g transform="translate(60, 45)">
                      {/* Top */}
                      <polygon points="0,20 22,5 58,5 36,20" fill="#4a637d" stroke="#d9e5e4" strokeWidth="1.2" />
                      {/* Side */}
                      <polygon points="36,20 58,5 58,135 36,150" fill="#2d3f52" stroke="#d9e5e4" strokeWidth="1.2" />
                      {/* Front */}
                      <polygon points="0,20 36,20 36,150 0,150" fill="#3f566e" stroke="#d9e5e4" strokeWidth="1.5" />
                      {/* Louvers */}
                      <line x1="8" y1="36" x2="28" y2="36" stroke="#9bb1c7" strokeWidth="1.5" />
                      <line x1="8" y1="42" x2="28" y2="42" stroke="#9bb1c7" strokeWidth="1.5" />
                      <line x1="8" y1="48" x2="28" y2="48" stroke="#9bb1c7" strokeWidth="1.5" />
                      {/* Handle */}
                      <rect x="26" y="80" width="4" height="12" rx="1" fill="#c7d5e2" />
                    </g>

                    {/* Locker 2 (Slate Blue) */}
                    <g transform="translate(125, 45)">
                      <polygon points="0,20 22,5 58,5 36,20" fill="#4a637d" stroke="#d9e5e4" strokeWidth="1.2" />
                      <polygon points="36,20 58,5 58,135 36,150" fill="#2d3f52" stroke="#d9e5e4" strokeWidth="1.2" />
                      <polygon points="0,20 36,20 36,150 0,150" fill="#3f566e" stroke="#d9e5e4" strokeWidth="1.5" />
                      <line x1="8" y1="36" x2="28" y2="36" stroke="#9bb1c7" strokeWidth="1.5" />
                      <line x1="8" y1="42" x2="28" y2="42" stroke="#9bb1c7" strokeWidth="1.5" />
                      <line x1="8" y1="48" x2="28" y2="48" stroke="#9bb1c7" strokeWidth="1.5" />
                      <rect x="26" y="80" width="4" height="12" rx="1" fill="#c7d5e2" />
                    </g>

                    {/* Locker 3 (TARGET / PURPLE GLOWING) */}
                    <g transform="translate(190, 45)">
                      <polygon points="0,20 22,5 58,5 36,20" fill="#a87fcc" stroke="#f5d8ff" strokeWidth="1.5" />
                      <polygon points="36,20 58,5 58,135 36,150" fill="#583573" stroke="#f5d8ff" strokeWidth="1.5" />
                      <polygon points="0,20 36,20 36,150 0,150" fill="#8f63ad" stroke="#f5d8ff" strokeWidth="2" />
                      <line x1="8" y1="36" x2="28" y2="36" stroke="#f5d8ff" strokeWidth="1.8" />
                      <line x1="8" y1="42" x2="28" y2="42" stroke="#f5d8ff" strokeWidth="1.8" />
                      <line x1="8" y1="48" x2="28" y2="48" stroke="#f5d8ff" strokeWidth="1.8" />
                      <rect x="26" y="80" width="4" height="12" rx="1" fill="#fff" />
                    </g>

                    {/* Locker 4 (Slate Blue) */}
                    <g transform="translate(255, 45)">
                      <polygon points="0,20 22,5 58,5 36,20" fill="#4a637d" stroke="#d9e5e4" strokeWidth="1.2" />
                      <polygon points="36,20 58,5 58,135 36,150" fill="#2d3f52" stroke="#d9e5e4" strokeWidth="1.2" />
                      <polygon points="0,20 36,20 36,150 0,150" fill="#3f566e" stroke="#d9e5e4" strokeWidth="1.5" />
                      <line x1="8" y1="36" x2="28" y2="36" stroke="#9bb1c7" strokeWidth="1.5" />
                      <line x1="8" y1="42" x2="28" y2="42" stroke="#9bb1c7" strokeWidth="1.5" />
                      <line x1="8" y1="48" x2="28" y2="48" stroke="#9bb1c7" strokeWidth="1.5" />
                      <rect x="26" y="80" width="4" height="12" rx="1" fill="#c7d5e2" />
                    </g>

                    {/* Glowing Teal Orbit Ellipses around Locker 3 */}
                    <ellipse cx="210" cy="120" rx="75" ry="32" fill="none" stroke="#65d7cc" strokeWidth="1.8" opacity="0.85" transform="rotate(-18 210 120)" />
                    <ellipse cx="210" cy="120" rx="75" ry="32" fill="none" stroke="#65d7cc" strokeWidth="1.8" opacity="0.85" transform="rotate(22 210 120)" />

                    {/* Magnifying Glass Over Purple Locker */}
                    <g transform="translate(210, 115)">
                      {/* Lens Circle with glass highlight */}
                      <circle cx="0" cy="0" r="18" fill="rgba(101,215,204,0.18)" stroke="#f6c94d" strokeWidth="4" />
                      <circle cx="0" cy="0" r="14" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" strokeDasharray="14 10" />
                      {/* Handle */}
                      <line x1="12" y1="12" x2="36" y2="36" stroke="#f6c94d" strokeWidth="6" strokeLinecap="round" />
                      <line x1="13" y1="13" x2="34" y2="34" stroke="#fff0a5" strokeWidth="2" strokeLinecap="round" />
                    </g>

                    {/* Quantum State Nodes & Labels on Ground Grid */}
                    <g fill="#65d7cc" opacity="0.85">
                      <circle cx="78" cy="195" r="3.5" />
                      <circle cx="143" cy="195" r="3.5" />
                      <circle cx="208" cy="195" r="3.5" />
                      <circle cx="273" cy="195" r="3.5" />
                      <line x1="78" y1="195" x2="143" y2="195" stroke="#65d7cc" strokeWidth="1" strokeDasharray="3 2" />
                      <line x1="143" y1="195" x2="208" y2="195" stroke="#65d7cc" strokeWidth="1" strokeDasharray="3 2" />
                      <line x1="208" y1="195" x2="273" y2="195" stroke="#65d7cc" strokeWidth="1" strokeDasharray="3 2" />
                    </g>
                    <text x="68" y="215" fill="#7ad8ca" fontSize="10" fontFamily="monospace">|00⟩</text>
                    <text x="133" y="215" fill="#7ad8ca" fontSize="10" fontFamily="monospace">|01⟩</text>
                    <text x="198" y="215" fill="#7ad8ca" fontSize="10" fontFamily="monospace">|10⟩</text>
                    <text x="263" y="215" fill="#7ad8ca" fontSize="10" fontFamily="monospace">|11⟩</text>

                    {/* Colored Decorative Pins */}
                    <circle cx="15" cy="80" r="5" fill="#06b6d4" />
                    <circle cx="385" cy="70" r="5" fill="#8d70a9" />
                    <circle cx="390" cy="180" r="5" fill="#10b981" />
                  </svg>

                  {/* Overlaid Yellow Sticky Note: "Nova says the evidence is in a locker!" */}
                  <div className="absolute top-1 left-1 bg-[#fef08a] p-1.5 rounded-xs shadow-[2px_4px_10px_rgba(0,0,0,0.35)] transform -rotate-3 max-w-[125px] border border-amber-200/50 z-20">
                    <Pushpin color="red" className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-4 z-20" />
                    <p className="font-handwriting text-slate-900 text-[11px] sm:text-xs leading-tight pt-0.5">
                      Nova says the evidence is in a locker!
                    </p>
                  </div>

                  {/* Handwritten Chalk Callout: Search for the marked state */}
                  <div className="absolute top-2 right-2 text-right pointer-events-none select-none">
                    <div className="font-handwriting text-[10px] sm:text-[11px] text-[#e2e8f0]/90 leading-tight">
                      Search<br />
                      for the<br />
                      marked state
                    </div>
                    <svg width="30" height="18" viewBox="0 0 35 20" className="ml-auto stroke-[#65d7cc] fill-none mt-0.5">
                      <path d="M 30 2 Q 18 10, 6 15" strokeWidth="1.2" strokeLinecap="round" />
                      <polygon points="8,13 4,16 8,18" fill="#65d7cc" />
                    </svg>
                  </div>
                </div>

              </div>
            </div>


            {/* --------------------------------------------------------------------- */}
            {/* CASE 002: THE MYSTERY BOX (Deutsch-Jozsa)                             */}
            {/* --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCaseClick('case-002')}
              className="group relative bg-[#f6efe0] rounded-xl border border-[#c7bda6] p-3.5 sm:p-4 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.45),0_4px_10px_-2px_rgba(0,0,0,0.3)] hover:shadow-[0_18px_36px_-6px_rgba(0,0,0,0.6),0_8px_16px_-4px_rgba(0,0,0,0.35)] transition-all duration-200 cursor-pointer hover:-translate-y-0.5 flex flex-col justify-between overflow-hidden select-none h-[255px]"
            >
              {/* Ruled notebook lines */}
              <div
                className="absolute inset-0 pointer-events-none opacity-15"
                style={{
                  backgroundImage: 'linear-gradient(to bottom, #6b685e 1px, transparent 1px)',
                  backgroundSize: '100% 22px',
                  backgroundPosition: '0 10px'
                }}
              />

              {/* Tape & Pins on Case 002 */}
              {/* Top-Left Yellow Tape */}
              <div className="absolute -top-2.5 left-4 w-18 h-6 bg-[#f4d866]/85 transform -rotate-6 z-20 shadow-xs rounded-xs pointer-events-none" />
              {/* Yellow pushpin at top-left */}
              <Pushpin color="gold" className="absolute -top-3 left-16 w-4 h-5 z-20" />
              {/* Right edge vertical tape */}
              <div className="absolute top-1/2 -right-3.5 -translate-y-1/2 w-6 h-16 bg-[#f4d866]/80 transform rotate-12 z-20 shadow-xs rounded-xs pointer-events-none" />

              {/* Content Flex Container */}
              <div className="relative z-10 flex flex-row gap-3 items-stretch justify-between h-full">
                
                {/* Left Column: Metadata & Details */}
                <div className="w-[45%] flex flex-col justify-between">
                  <div>
                    {/* Case Pill */}
                    <div className="inline-block bg-[#122336] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase mb-1 shadow-xs">
                      CASE 002
                    </div>

                    {/* Title & Subtitle */}
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none mb-0.5 font-sans">
                      THE MYSTERY BOX
                    </h2>
                    <p className="text-slate-600 font-sans text-xs font-semibold mb-2">
                      Deutsch-Jozsa
                    </p>

                    {/* NEW CASE Stamp */}
                    <div className="mb-2">
                      <RubberStamp type="new" />
                    </div>
                  </div>

                  {/* Bottom Stats: Stars, Time, Progress */}
                  <div className="space-y-1.5 pt-1.5 border-t border-[#d8cdb4]/60">
                    <div className="flex items-center justify-between text-xs">
                      {/* Stars ★★☆ */}
                      <div className="flex items-center text-amber-500 text-xs tracking-tight">
                        <span>★</span>
                        <span>★</span>
                        <span className="text-slate-300">★</span>
                      </div>

                      {/* Estimated Time */}
                      <div className="flex items-center gap-1 font-mono text-[10px] text-slate-600">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-500">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>Est. time: 15 min</span>
                      </div>
                    </div>

                    {/* Progress Bar: 0% */}
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-[#d4c9b2] rounded-full overflow-hidden p-0.5">
                        <div className="h-full bg-slate-400/40 rounded-full w-0" />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-600">
                        0%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Deutsch-Jozsa Mystery Box Artwork & Overlays */}
                <div className="relative w-[55%] rounded-lg bg-[#24364e] border border-[#3b4f6b] p-1.5 overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Rich SVG Isometric Mystery Box Artwork matching REFERENCE_TARGET */}
                  <svg viewBox="0 0 400 240" className="w-full h-full">
                    {/* Isometric Blueprint Grid */}
                    <g stroke="#65d7cc" strokeWidth="0.8" opacity="0.18">
                      <line x1="0" y1="180" x2="400" y2="180" />
                      <line x1="0" y1="210" x2="400" y2="210" />
                      <line x1="40" y1="150" x2="160" y2="240" />
                      <line x1="120" y1="150" x2="240" y2="240" />
                      <line x1="200" y1="150" x2="320" y2="240" />
                      <line x1="280" y1="150" x2="400" y2="240" />
                      <line x1="360" y1="150" x2="400" y2="180" />
                    </g>

                    {/* Fluctuating Neon Waves passing under the box */}
                    <path
                      d="M 20 180 C 80 140, 110 220, 170 170 C 230 120, 270 210, 340 160 C 370 140, 390 160, 400 170"
                      fill="none"
                      stroke="#d946ef"
                      strokeWidth="2.2"
                      opacity="0.8"
                    />
                    <path
                      d="M 10 160 C 60 210, 120 130, 180 185 C 240 230, 300 140, 380 190"
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="2"
                      opacity="0.8"
                    />

                    {/* The 3D Isometric Mystery Box */}
                    <g transform="translate(140, 70)">
                      {/* Top Face */}
                      <polygon points="60,0 120,25 60,50 0,25" fill="#314961" stroke="#e9dfc8" strokeWidth="2" />
                      {/* Left Face */}
                      <polygon points="0,25 60,50 60,115 0,90" fill="#1b2c3d" stroke="#e9dfc8" strokeWidth="2" />
                      {/* Right Face (with '?') */}
                      <polygon points="60,50 120,25 120,90 60,115" fill="#22374c" stroke="#e9dfc8" strokeWidth="2" />

                      {/* Prominent White Question Mark */}
                      <text x="58" y="92" textAnchor="middle" fill="#ffffff" fontSize="48" fontWeight="800" fontFamily="Outfit, sans-serif" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.5))">
                        ?
                      </text>
                    </g>

                    {/* Function Graph at Top-Right */}
                    <g transform="translate(295, 12)">
                      <rect x="0" y="0" width="75" height="34" rx="4" fill="#172a3c" stroke="#3b4f6b" strokeWidth="1" />
                      <text x="8" y="14" fill="#7ad8ca" fontSize="9" fontFamily="monospace">f(x)</text>
                      <text x="32" y="14" fill="#94a3b8" fontSize="8" fontFamily="monospace">0</text>
                      <text x="56" y="14" fill="#94a3b8" fontSize="8" fontFamily="monospace">2</text>
                      {/* Step graph lines */}
                      <line x1="8" y1="26" x2="68" y2="26" stroke="#475569" strokeWidth="0.8" />
                      <line x1="14" y1="12" x2="14" y2="26" stroke="#475569" strokeWidth="0.8" />
                      <polyline points="14,22 36,22 36,18 64,18" fill="none" stroke="#7ad8ca" strokeWidth="1.2" />
                    </g>

                    {/* Colored Decorative Pins */}
                    <circle cx="15" cy="80" r="5" fill="#10b981" />
                    <circle cx="385" cy="110" r="5" fill="#8b5cf6" />
                    <circle cx="15" cy="190" r="5" fill="#06b6d4" />
                  </svg>

                  {/* Handwritten Callout: Constant or balanced? */}
                  <div className="absolute top-12 right-2 text-right pointer-events-none select-none">
                    <div className="font-handwriting text-[10px] sm:text-[11px] text-[#e2e8f0]/95 leading-tight">
                      Constant<br />
                      or balanced?
                    </div>
                    <svg width="28" height="20" viewBox="0 0 30 24" className="ml-auto stroke-[#67d7cb] fill-none mt-0.5">
                      <path d="M 22 2 Q 10 10, 4 18" strokeWidth="1.2" strokeLinecap="round" />
                      <polygon points="5,15 2,19 7,19" fill="#67d7cb" />
                    </svg>
                  </div>
                </div>

              </div>
            </div>


            {/* --------------------------------------------------------------------- */}
            {/* CASE 003: LOCKED (Needs 2000 XP)                                     */}
            {/* --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCaseClick('case-003')}
              className={`group relative bg-[#f6efe0] rounded-xl border border-[#c7bda6] p-3.5 sm:p-4 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.4)] flex flex-col justify-between overflow-hidden select-none h-[255px] cursor-not-allowed ${
                clickedLockedCase === 'case-003' ? 'animate-wiggle' : ''
              }`}
            >
              {/* Ruled lines */}
              <div
                className="absolute inset-0 pointer-events-none opacity-15"
                style={{
                  backgroundImage: 'linear-gradient(to bottom, #6b685e 1px, transparent 1px)',
                  backgroundSize: '100% 22px',
                  backgroundPosition: '0 10px'
                }}
              />

              {/* Paperclip on Top-Left Edge */}
              <Paperclip className="absolute -top-2.5 left-3 w-6 h-10 z-20" />

              {/* Glass beads along left margin */}
              <div className="absolute left-2 top-14 flex flex-col gap-1.5 z-20 pointer-events-none">
                <PinBead color="#ec4899" size={8} />
                <PinBead color="#8b5cf6" size={8} />
                <PinBead color="#06b6d4" size={8} />
              </div>

              {/* Top Tape */}
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-18 h-5 bg-[#f4d866]/80 transform rotate-1 z-20 shadow-xs rounded-xs pointer-events-none" />

              {/* Content Flex Container */}
              <div className="relative z-10 flex flex-row gap-3 items-stretch justify-between h-full pl-2">
                
                {/* Left Column: Metadata & Locked Badge */}
                <div className="w-[45%] flex flex-col justify-between">
                  <div>
                    {/* Case Pill */}
                    <div className="inline-block bg-[#122336] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase mb-1 shadow-xs">
                      CASE 003
                    </div>

                    {/* Title */}
                    <h2 className="text-xl sm:text-2xl font-black text-slate-700 tracking-tight leading-none mb-2 font-sans">
                      ???
                    </h2>

                    {/* LOCKED Stamp */}
                    <div className="my-1.5">
                      <RubberStamp type="locked" />
                    </div>
                  </div>

                  {/* Requirement Pill: Needs 2000 XP */}
                  <div className="pt-1.5 border-t border-[#d8cdb4]/60">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e7dfcb] border border-[#cfc4ac] text-slate-700 font-mono text-[11px] font-bold shadow-xs">
                      <div className="w-4 h-4 rounded-full bg-slate-400/30 flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-700">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </div>
                      <span className="text-[#92400e] bg-amber-300/40 px-1.5 py-0.2 rounded-full">
                        Needs 2000 XP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Taped Blueprint Card with Locked Graphic */}
                <div className="relative w-[55%] flex flex-col items-center justify-center">
                  {/* Taped Dark Blueprint Paper Scrap */}
                  <div className="relative w-full h-[190px] rounded-lg bg-[#1b2838] border border-[#34465e] p-2 overflow-hidden flex flex-col items-center justify-center shadow-md">
                    {/* Taped edges on blueprint */}
                    <div className="absolute -top-2 left-4 w-12 h-4 bg-[#f4d866]/75 transform -rotate-3 z-10 rounded-xs shadow-xs" />
                    <div className="absolute -bottom-2 right-4 w-12 h-4 bg-[#f4d866]/75 transform rotate-4 z-10 rounded-xs shadow-xs" />

                    {/* Faint blueprint circuit equations */}
                    <div className="absolute top-2 left-3 font-mono text-[8px] text-[#7ad8ca]/30">
                      |ψ⟩ = |0⟩ + |1⟩
                    </div>
                    <div className="absolute bottom-2 right-3 font-mono text-[8px] text-[#7ad8ca]/30">
                      U|x⟩ = (-1)ᶠ⁽ˣ⁾|x⟩
                    </div>

                    {/* Large Padlock Graphic */}
                    <div className="relative flex flex-col items-center justify-center">
                      <svg width="64" height="74" viewBox="0 0 100 115" className="filter drop-shadow-md">
                        {/* Shackle */}
                        <path
                          d="M 28 50 V 26 C 28 12, 72 12, 72 26 V 50"
                          fill="none"
                          stroke="#cbd5e1"
                          strokeWidth="12"
                          strokeLinecap="round"
                        />
                        {/* Body */}
                        <rect x="15" y="44" width="70" height="60" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" />
                        {/* Keyhole */}
                        <circle cx="50" cy="68" r="6" fill="#1e293b" />
                        <polygon points="46,68 54,68 52,86 48,86" fill="#1e293b" />
                      </svg>
                    </div>
                  </div>

                  {/* Handwritten Chalk Note below blueprint: More cases coming soon... */}
                  <div className="mt-1 font-handwriting text-xs text-slate-700 tracking-wide text-center">
                    More cases coming soon...
                  </div>
                </div>

              </div>
            </div>


            {/* --------------------------------------------------------------------- */}
            {/* CASE 004: LOCKED (Needs 4000 XP)                                     */}
            {/* --------------------------------------------------------------------- */}
            <div
              onClick={() => handleCaseClick('case-004')}
              className={`group relative bg-[#f6efe0] rounded-xl border border-[#c7bda6] p-3.5 sm:p-4 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.4)] flex flex-col justify-between overflow-hidden select-none h-[255px] cursor-not-allowed ${
                clickedLockedCase === 'case-004' ? 'animate-wiggle' : ''
              }`}
            >
              {/* Ruled lines */}
              <div
                className="absolute inset-0 pointer-events-none opacity-15"
                style={{
                  backgroundImage: 'linear-gradient(to bottom, #6b685e 1px, transparent 1px)',
                  backgroundSize: '100% 22px',
                  backgroundPosition: '0 10px'
                }}
              />

              {/* Tape & Pushpin */}
              <div className="absolute -top-2.5 left-1/3 w-18 h-5 bg-[#f4d866]/80 transform -rotate-2 z-20 shadow-xs rounded-xs pointer-events-none" />
              <Pushpin color="gold" className="absolute -top-3 left-12 w-4 h-5 z-20" />
              <div className="absolute -bottom-2.5 right-6 w-16 h-5 bg-[#f4d866]/75 transform rotate-3 z-20 shadow-xs rounded-xs pointer-events-none" />

              {/* Content Flex Container */}
              <div className="relative z-10 flex flex-row gap-3 items-stretch justify-between h-full">
                
                {/* Left Column: Metadata & Locked Badge */}
                <div className="w-[45%] flex flex-col justify-between">
                  <div>
                    {/* Case Pill */}
                    <div className="inline-block bg-[#122336] text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase mb-1 shadow-xs">
                      CASE 004
                    </div>

                    {/* Title */}
                    <h2 className="text-xl sm:text-2xl font-black text-slate-700 tracking-tight leading-none mb-2 font-sans">
                      ???
                    </h2>

                    {/* LOCKED Stamp */}
                    <div className="my-1.5">
                      <RubberStamp type="locked" />
                    </div>
                  </div>

                  {/* Requirement Pill: Needs 4000 XP */}
                  <div className="pt-1.5 border-t border-[#d8cdb4]/60">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e7dfcb] border border-[#cfc4ac] text-slate-700 font-mono text-[11px] font-bold shadow-xs">
                      <div className="w-4 h-4 rounded-full bg-slate-400/30 flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-700">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </div>
                      <span className="text-[#92400e] bg-amber-300/40 px-1.5 py-0.2 rounded-full">
                        Needs 4000 XP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Taped Blueprint Card with Locked Graphic + Bloch Sphere & Callout */}
                <div className="relative w-[55%] flex flex-col items-center justify-center">
                  {/* Taped Dark Blueprint Paper Scrap */}
                  <div className="relative w-full h-[190px] rounded-lg bg-[#1b2838] border border-[#34465e] p-2 overflow-hidden flex flex-col items-center justify-center shadow-md">
                    {/* Taped edges on blueprint */}
                    <div className="absolute -top-2 right-6 w-12 h-4 bg-[#f4d866]/70 transform rotate-3 z-10 rounded-xs shadow-xs" />

                    {/* Faint Bloch sphere wireframe on background */}
                    <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full stroke-[#65d7cc]/25 fill-none pointer-events-none">
                      <circle cx="35" cy="50" r="30" strokeWidth="0.8" />
                      <ellipse cx="35" cy="50" rx="30" ry="10" strokeWidth="0.8" />
                      <line x1="35" y1="15" x2="35" y2="85" strokeWidth="0.8" strokeDasharray="2 2" />
                      <line x1="5" y1="50" x2="65" y2="50" strokeWidth="0.8" strokeDasharray="2 2" />
                      <text x="38" y="24" fill="#65d7cc" fontSize="6" fontFamily="monospace" opacity="0.6">Z</text>
                      <text x="68" y="52" fill="#65d7cc" fontSize="6" fontFamily="monospace" opacity="0.6">Y</text>
                    </svg>

                    {/* Formula */}
                    <div className="absolute top-2 right-3 font-mono text-[8px] text-[#7ad8ca]/40">
                      |ψ⟩ = 1/√2 (|0⟩ + |1⟩)
                    </div>

                    {/* Padlock Graphic positioned slightly off-center */}
                    <div className="relative flex flex-col items-center justify-center ml-12">
                      <svg width="60" height="70" viewBox="0 0 100 115" className="filter drop-shadow-md">
                        <path
                          d="M 28 50 V 26 C 28 12, 72 12, 72 26 V 50"
                          fill="none"
                          stroke="#cbd5e1"
                          strokeWidth="12"
                          strokeLinecap="round"
                        />
                        <rect x="15" y="44" width="70" height="60" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" />
                        <circle cx="50" cy="68" r="6" fill="#1e293b" />
                        <polygon points="46,68 54,68 52,86 48,86" fill="#1e293b" />
                      </svg>
                    </div>
                  </div>

                  {/* Chalk annotation: Reach higher XP to unlock this case. */}
                  <div className="mt-1 font-handwriting text-[10px] text-slate-700 flex items-center justify-center gap-1">
                    <span>Reach higher XP to unlock this case.</span>
                    <svg width="15" height="12" viewBox="0 0 18 14" className="stroke-slate-600 fill-none">
                      <path d="M 2 7 Q 8 2, 16 7" strokeWidth="1.2" />
                      <polygon points="14,4 17,7 13,8" fill="#475569" />
                    </svg>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM ANNOTATION: NEW CASES WILL BE ADDED REGULARLY                      */}
        {/* ========================================================================= */}
        <div className="mt-3 sm:mt-4 flex items-center justify-center gap-2 select-none">
          {/* Beaker / Flask icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-80">
            <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
            <line x1="8.5" y1="2" x2="15.5" y2="2" />
            <path d="M8.5 14h7" />
          </svg>

          {/* Underlined handwritten text */}
          <div className="relative">
            <span className="font-handwriting text-xs text-[#cbd5e1]/85 tracking-widest uppercase">
              NEW CASES WILL BE ADDED REGULARLY
            </span>
            <div className="h-[1.5px] bg-[#facc15]/60 rounded-full w-full mt-0.5" />
          </div>
        </div>

      </div>
    </div>
  );
}
