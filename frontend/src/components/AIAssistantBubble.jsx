import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Send,
  X,
  Sparkles,
  RotateCcw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import NovaMascot from './NovaMascot';
import { API_BASE_URL } from '../apiConfig';
import { validateCircuit, buildNovaCircuitContext } from '../utils/circuitValidator';

const STORAGE_KEY = 'qq_ai_bubble_pos';
const DRAG_THRESHOLD = 6;

// Detect Hinglish / Hindi language markers
function detectHindiLanguage(text = '') {
  if (!text) return false;
  // Check for Devanagari Unicode script range
  if (/[\u0900-\u097F]/.test(text)) return true;
  // Check common Hinglish quantum & conversational markers
  const hinglishWords = [
    'kya', 'hai', 'karta', 'kaise', 'samjhao', 'batao', 'kyun', 'hoga',
    'nahi', 'mera', 'meri', 'mere', 'karo', 'dikhao', 'sahi', 'galat',
    'madad', 'gate', 'circuit', 'bana', 'lagao'
  ];
  const words = text.toLowerCase().split(/\s+/);
  const matchCount = words.filter(w => hinglishWords.includes(w)).length;
  return matchCount >= 2 || (words.length <= 4 && matchCount >= 1);
}

// Dictionary for natural quantum and conversational Hindi terms
const HINDI_PHONETIC_WORD_MAP = {
  'नमस्ते': 'Namaste',
  'क्वांटम': 'Quantum',
  'सर्किट': 'circuit',
  'क्यूबिट': 'qubit',
  'क्यूबिट्स': 'qubits',
  'हैडामार्ड': 'Hadamard',
  'सुपरपोजिशन': 'superposition',
  'एंटैंगलमेंट': 'entanglement',
  'स्टेट': 'state',
  'गेट': 'gate',
  'गेट्स': 'gates',
  'कैडेट': 'cadet',
  'सहायक': 'saahaayak',
  'साथी': 'saathi',
  'मदद': 'madad',
  'सवाल': 'sawaal',
  'कृपया': 'kripya',
  'दोबारा': 'dobaara',
  'प्रयास': 'prayaas',
  'करें': 'karein',
  'करो': 'karo',
  'सिग्नल': 'signal',
  'रुकावट': 'rukaavat',
  'सफलता': 'safalta',
  'बधाई': 'badhaai',
  'शानदार': 'shaandaar',
  'सही': 'sahi',
  'गलत': 'galat',
  'है': 'hai',
  'हूँ': 'hoon',
  'हो': 'ho',
  'हैं': 'hain',
  'था': 'thaa',
  'थी': 'thee',
  'थे': 'the',
  'का': 'kaa',
  'की': 'ki',
  'के': 'ke',
  'को': 'ko',
  'में': 'mein',
  'पर': 'par',
  'से': 'se',
  'और': 'aur',
  'या': 'yaa',
  'नहीं': 'nahi',
  'नोवा': 'Nova',
  'मैं': 'main',
  'आप': 'aap',
  'आपका': 'aapka',
  'आपकी': 'aapki',
  'आपके': 'aapke',
  'कुछ': 'kuchh',
  'आई': 'aayi',
  'गया': 'gaya',
  'गई': 'gayi',
  'सकते': 'sakte',
  'सकती': 'sakti',
  'सकता': 'sakta',
  'पूछ': 'poochh',
  'बात': 'baat',
  'वायर': 'wire',
  'तार': 'taar',
  'माप': 'maap',
  'परीक्षण': 'pareekshan'
};

const DEVANAGARI_VOWELS = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'अं': 'an', 'अः': 'ah'
};

const DEVANAGARI_MATRAS = {
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', 'ः': 'h'
};

const DEVANAGARI_CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'ड़': 'd', 'ढ़': 'dh', 'ज़': 'z', 'फ़': 'f', 'क़': 'q', 'ख़': 'kh', 'ग़': 'gh'
};

// Seamless Devanagari to Phonetic Hinglish converter
// Prevents silent crashes when browser OS does not have a native Hindi TTS voice pack
function devanagariToPhoneticRoman(text = '') {
  if (!text) return '';
  let result = text.replace(/।/g, '. ').replace(/॥/g, '. ');

  for (const [hindiWord, romanWord] of Object.entries(HINDI_PHONETIC_WORD_MAP)) {
    result = result.split(hindiWord).join(romanWord);
  }

  const chars = Array.from(result);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (DEVANAGARI_VOWELS[ch]) {
      out += DEVANAGARI_VOWELS[ch];
    } else if (DEVANAGARI_CONSONANTS[ch]) {
      const c = DEVANAGARI_CONSONANTS[ch];
      if (next === '्') {
        out += c;
        i++;
      } else if (next && DEVANAGARI_MATRAS[next]) {
        out += c + DEVANAGARI_MATRAS[next];
        i++;
      } else if (next && (DEVANAGARI_CONSONANTS[next] || DEVANAGARI_VOWELS[next])) {
        out += c + 'a';
      } else {
        out += c;
      }
    } else if (DEVANAGARI_MATRAS[ch]) {
      out += DEVANAGARI_MATRAS[ch];
    } else {
      out += ch;
    }
  }

  return out.replace(/\s+/g, ' ').trim();
}

// Clean markdown, symbols, emojis, and quantum notation for crystal-clear voice output
function cleanTextForSpeech(text = '', isHindi = false) {
  let clean = text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/#+\s+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[💡⚠✓⚡🎉🤔🧐✨🎙🔊]/g, '')
    .replace(/\/\//g, '')
    .replace(/\|\+/g, 'plus')
    .replace(/\|-/g, 'minus');

  if (isHindi) {
    clean = clean
      .replace(/\|00⟩/g, 'zero zero state')
      .replace(/\|11⟩/g, 'one one state')
      .replace(/\|01⟩/g, 'zero one state')
      .replace(/\|10⟩/g, 'one zero state')
      .replace(/\|0⟩/g, 'zero state')
      .replace(/\|1⟩/g, 'one state')
      .replace(/\|[Φφ]⁺⟩/g, 'Bell state')
      .replace(/√2/g, 'square root of two')
      .replace(/q\[0\]/g, 'qubit zero')
      .replace(/q\[1\]/g, 'qubit one')
      .replace(/q0/g, 'qubit zero')
      .replace(/q1/g, 'qubit one')
      .replace(/CNOT/g, 'C-NOT gate')
      .replace(/\bH\b/g, 'Hadamard');
  } else {
    clean = clean
      .replace(/\|00⟩/g, 'zero-zero state')
      .replace(/\|11⟩/g, 'one-one state')
      .replace(/\|01⟩/g, 'zero-one state')
      .replace(/\|10⟩/g, 'one-zero state')
      .replace(/\|0⟩/g, 'ket zero state')
      .replace(/\|1⟩/g, 'ket one state')
      .replace(/\|[Φφ]⁺⟩/g, 'Phi-plus Bell state')
      .replace(/√2/g, 'square root of two')
      .replace(/q\[0\]/g, 'qubit zero')
      .replace(/q\[1\]/g, 'qubit one')
      .replace(/q0/g, 'qubit zero')
      .replace(/q1/g, 'qubit one')
      .replace(/CNOT/g, 'C-NOT gate')
      .replace(/\bH\b/g, 'Hadamard');
  }

  return clean.replace(/\s+/g, ' ').trim();
}

// Select the most soothing, light, smooth female voice across browsers & operating systems
function findBestFemaleVoice(voices = [], isHindi = false) {
  if (!voices || voices.length === 0) return null;

  const lower = str => (str || '').toLowerCase();

  const isMale = v => {
    const name = lower(v.name);
    return (
      name.includes('david') ||
      name.includes('mark') ||
      name.includes('george') ||
      name.includes('guy') ||
      name.includes('stefan') ||
      name.includes('ravi') ||
      name.includes('prabhat') ||
      name.includes('madhur') ||
      name.includes('hemant') ||
      (name.includes('male') && !name.includes('female'))
    );
  };

  const isFemaleName = v => {
    const name = lower(v.name);
    return (
      name.includes('swara') ||
      name.includes('kalpana') ||
      name.includes('neerja') ||
      name.includes('heera') ||
      name.includes('priya') ||
      name.includes('shruti') ||
      name.includes('aditi') ||
      name.includes('veena') ||
      name.includes('zira') ||
      name.includes('jenny') ||
      name.includes('aria') ||
      name.includes('samantha') ||
      name.includes('victoria') ||
      name.includes('karen') ||
      name.includes('moira') ||
      name.includes('fiona') ||
      name.includes('female') ||
      name.includes('woman')
    );
  };

  if (isHindi) {
    // 1. Native Hindi Female Voice (Google हिन्दी, Microsoft Swara, Microsoft Kalpana, etc.)
    const hindiFemale = voices.find(v => {
      const isHi = v.lang.toLowerCase().startsWith('hi') || lower(v.name).includes('hindi') || v.name.includes('हिन्दी');
      return isHi && (isFemaleName(v) || lower(v.name).includes('google') || !isMale(v));
    });
    if (hindiFemale) return { voice: hindiFemale, isNativeHindi: true };

    // 2. Any Native Hindi Voice
    const anyHindi = voices.find(v => {
      return v.lang.toLowerCase().startsWith('hi') || lower(v.name).includes('hindi') || v.name.includes('हिन्दी');
    });
    if (anyHindi) return { voice: anyHindi, isNativeHindi: true };

    // 3. Indian English Female Voice (Smooth, melodic Indian accent)
    const indianEnglishFemale = voices.find(v => {
      const isEnIn = v.lang.toLowerCase() === 'en-in' || lower(v.name).includes('india');
      return isEnIn && (isFemaleName(v) || !isMale(v));
    });
    if (indianEnglishFemale) return { voice: indianEnglishFemale, isNativeHindi: false };

    // 4. Natural / Online English Female Voice (e.g. Edge Natural Jenny / Aria)
    const naturalEnglishFemale = voices.find(v => {
      const isEn = v.lang.toLowerCase().startsWith('en');
      return isEn && (lower(v.name).includes('natural') || lower(v.name).includes('online')) && isFemaleName(v);
    });
    if (naturalEnglishFemale) return { voice: naturalEnglishFemale, isNativeHindi: false };

    // 5. Standard English Female Voice (Zira, Google US Female, Samantha)
    const englishFemale = voices.find(v => {
      const isEn = v.lang.toLowerCase().startsWith('en');
      return isEn && (isFemaleName(v) || (lower(v.name).includes('google') && !isMale(v)));
    });
    if (englishFemale) return { voice: englishFemale, isNativeHindi: false };

    // 6. Any Non-male Voice
    const anyNonMale = voices.find(v => !isMale(v));
    if (anyNonMale) return { voice: anyNonMale, isNativeHindi: false };

    return { voice: voices[0], isNativeHindi: false };
  } else {
    // English mode: Prioritize light, smooth female voices
    // 1. Natural / Online Female voices (extra smooth, airy cadence)
    const naturalFemale = voices.find(v => {
      const isEn = v.lang.toLowerCase().startsWith('en');
      return isEn && (lower(v.name).includes('natural') || lower(v.name).includes('online')) && isFemaleName(v);
    });
    if (naturalFemale) return { voice: naturalFemale, isNativeHindi: false };

    // 2. High-quality OS or Google Female voices
    const englishFemale = voices.find(v => {
      const isEn = v.lang.toLowerCase().startsWith('en');
      return isEn && isFemaleName(v);
    });
    if (englishFemale) return { voice: englishFemale, isNativeHindi: false };

    // 3. Google English voices
    const googleEn = voices.find(v => {
      return v.lang.toLowerCase().startsWith('en') && lower(v.name).includes('google') && !isMale(v);
    });
    if (googleEn) return { voice: googleEn, isNativeHindi: false };

    // 4. Any English non-male voice
    const nonMaleEn = voices.find(v => v.lang.toLowerCase().startsWith('en') && !isMale(v));
    if (nonMaleEn) return { voice: nonMaleEn, isNativeHindi: false };

    // 5. Any non-male voice
    const anyNonMale = voices.find(v => !isMale(v));
    if (anyNonMale) return { voice: anyNonMale, isNativeHindi: false };

    return { voice: voices[0], isNativeHindi: false };
  }
}

// Web Audio API Sound Synthesizer for high-end tactical audio feedback
let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playUiSound(soundType = 'pop') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (soundType === 'pop') {
      // Rounded crystal bubble pop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (soundType === 'hint') {
      // Dual harmonic chime sparkle (D5 & A5)
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);

        gain.gain.setValueAtTime(0.12, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.28);
      });
    } else if (soundType === 'close') {
      // Soft acoustic low-pass thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  } catch {
    // Ignore audio error if browser blocks autoplay before user interaction
  }
}

// Comprehensive gate hints for when a gate is selected in the toolbox
export const GATE_TIPS = {
  H: {
    title: 'HADAMARD GATE',
    message: 'Creates equal superposition (|0⟩+|1⟩)/√2 on a qubit wire. Click a wire slot to place it.',
    hint: 'Click wire slot to place H',
  },
  CNOT: {
    title: 'CNOT ENTANGLER',
    message: 'Entangles two qubits! Flips target qubit if control qubit is |1⟩. In Bell State, click q[0] as control (●) and q[1] as target (⊕).',
    hint: 'Connect control and target',
  },
  X: {
    title: 'PAULI-X (NOT)',
    message: 'Quantum NOT gate: inverts computational state |0⟩ ↔ |1⟩ by rotating π around the X-axis.',
    hint: 'Click wire slot to place X',
  },
  SWAP: {
    title: 'SWAP GATE',
    message: 'Exchanges quantum state amplitudes between two qubit wires.',
    hint: 'Connect between wires',
  },
  Y: {
    title: 'PAULI-Y GATE',
    message: 'Applies both a bit-flip and phase-flip rotation around the Y-axis.',
    hint: 'Click wire slot to place Y',
  },
  Z: {
    title: 'PAULI-Z (PHASE-FLIP)',
    message: 'Phase-flip gate: maps |1⟩ → -|1⟩ while leaving |0⟩ unchanged.',
    hint: 'Click wire slot to place Z',
  },
  S: {
    title: 'PHASE S GATE',
    message: 'Applies a quarter-turn (π/2) relative phase shift to state |1⟩ (square root of Z).',
    hint: 'Click wire slot to place S',
  },
  T: {
    title: 'T GATE (π/8)',
    message: 'Applies a π/4 phase shift. Crucial for universal quantum computation.',
    hint: 'Click wire slot to place T',
  },
  RX: {
    title: 'Rx ROTATION',
    message: 'Continuously rotates the state vector around the Bloch sphere X-axis by angle θ.',
    hint: 'Click wire slot to place Rx',
  },
  RY: {
    title: 'Ry ROTATION',
    message: 'Rotates state amplitudes around the Y-axis without generating imaginary components.',
    hint: 'Click wire slot to place Ry',
  },
  RZ: {
    title: 'Rz ROTATION',
    message: 'Rotates relative phase around the Z-axis of the Bloch sphere by angle θ.',
    hint: 'Click wire slot to place Rz',
  },
  MEASURE: {
    title: 'MEASUREMENT',
    message: 'Collapses the quantum superposition state into classical bits (0 or 1).',
    hint: 'Click wire slot to place Measurement',
  },
};

// Generate contextual quantum mechanics hint when a gate is placed
function generateGatePlacementHint(gate, missionId = 'bell-state') {
  if (!gate) return null;
  const targetQ = gate.target !== undefined ? gate.target : gate.qubit ?? 0;
  const controlQ = gate.control !== undefined ? gate.control : (targetQ === 0 ? 1 : 0);

  const gateDetails = {
    H: {
      title: 'HADAMARD GATE',
      message: `H placed on q[${targetQ}]! Puts the qubit into equal superposition (|0⟩+|1⟩)/√2 with equal probability of measurement.`,
      hint: missionId === 'bell-state' ? 'Next: Connect a CNOT (q[0] → q[1]) to generate entanglement!' : 'Observe state vector'
    },
    CNOT: {
      title: 'CNOT ENTANGLER',
      message: `CNOT placed (Control: q[${controlQ}], Target: q[${targetQ}])! Inverts target when control is |1⟩. Combined with superposition, this entangles both wires!`,
      hint: 'Creates quantum entanglement'
    },
    X: {
      title: 'PAULI-X (NOT)',
      message: `Pauli-X placed on q[${targetQ}]! Executes a bit-flip rotation (|0⟩ ↔ |1⟩) by π around the X-axis.`,
      hint: 'Inverts computational state'
    },
    Z: {
      title: 'PAULI-Z (PHASE-FLIP)',
      message: `Pauli-Z placed on q[${targetQ}]! Inverts relative phase (|1⟩ → -|1⟩) leaving |0⟩ untouched.`,
      hint: 'Flips relative phase'
    },
    Y: {
      title: 'PAULI-Y',
      message: `Pauli-Y placed on q[${targetQ}]! Applies both a bit-flip and a phase-flip with an imaginary factor.`,
      hint: 'Bit + Phase rotation'
    },
    S: {
      title: 'PHASE (S)',
      message: `S gate placed on q[${targetQ}]! Imparts a π/2 phase shift to state |1⟩ (square root of Z).`,
      hint: 'Quarter-turn phase shift'
    },
    T: {
      title: 'T GATE (π/8)',
      message: `T gate placed on q[${targetQ}]! Imparts a π/4 phase shift, essential for universal quantum logic.`,
      hint: 'Universal quantum phase'
    },
    SWAP: {
      title: 'SWAP GATE',
      message: `SWAP connected! Exchanges quantum amplitudes between qubit wires q[0] and q[1].`,
      hint: 'Exchanges qubit amplitudes'
    },
    Rx: {
      title: 'Rx ROTATION',
      message: `Rx gate placed on q[${targetQ}]! Rotates the state vector continuously around the Bloch sphere X-axis.`,
      hint: 'Continuous X rotation'
    },
    Ry: {
      title: 'Ry ROTATION',
      message: `Ry gate placed on q[${targetQ}]! Rotates state amplitudes around the Y-axis.`,
      hint: 'Continuous Y rotation'
    },
    Rz: {
      title: 'Rz ROTATION',
      message: `Rz gate placed on q[${targetQ}]! Rotates relative phase around the Z-axis.`,
      hint: 'Continuous Z rotation'
    },
    Measure: {
      title: 'MEASUREMENT',
      message: `Measurement placed on q[${targetQ}]! Collapses quantum superposition into classical 0 or 1.`,
      hint: 'Wavefunction collapse'
    }
  };

  const detail = gateDetails[gate.type] || {
    title: `${gate.type} GATE`,
    message: `${gate.type} gate applied to wire q[${targetQ}]. Quantum operator added to circuit.`,
    hint: 'Simulate circuit to evaluate'
  };

  return {
    status: 'HINT',
    title: `NOVA TIP // ${detail.title}`,
    message: detail.message,
    hint: detail.hint,
    id: Date.now()
  };
}

/**
 * AIAssistantBubble — Intelligent VOICE + VISUAL Quantum Lab Companion with Glassmorphism.
 * 
 * Capabilities:
 * 1. Fixed position (bottom-right) with premium frosted glassmorphism styling.
 * 2. Instant Gate Placement Hints with tactical Web Audio synthesized chimes.
 * 3. Strict Mutual Exclusion: Notification toast and chat panel never open simultaneously.
 * 4. Ultra-smooth spring physics pop & exit animations.
 * 5. Voice Input: Web Speech API microphone with auto-transcribe & auto-send.
 * 6. Text-to-Speech (TTS): Bilingual Hindi (hi-IN) + English (en-IN/en-US) voice output with per-message controls.
 * 7. Circuit Awareness: Real-time structured context synchronization with LabPage circuit state.
 * 8. Responsive Visual States: IDLE, LISTENING, THINKING, SPEAKING, SUCCESS, WARNING.
 */
export default function AIAssistantBubble({
  circuit = null,
  circuitData = null,
  simulationResult = null,
  lessonId = null,
  missionId = 'bell-state',
}) {
  const activeCircuit = useMemo(() => circuit || circuitData || [], [circuit, circuitData]);

  const [isOpen, setIsOpen] = useState(false);
  const [isClosingChat, setIsClosingChat] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'init-msg',
      sender: 'nova',
      text: "Cadet! I'm Nova, your quantum lab companion. I can see your circuit wires in real time. Ask me by voice or text, in English or हिन्दी!",
      mood: 'happy',
      lang: 'en',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  // Voice & Language state
  const [voiceLang, setVoiceLang] = useState('en'); // 'en' | 'hi'
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [availableVoices, setAvailableVoices] = useState([]);

  // Visual state: 'idle' | 'listening' | 'thinking' | 'speaking' | 'success' | 'warning'
  const [visualState, setVisualState] = useState('idle');

  // Scrapbook Toast Notification for circuit correctness and gate hints
  const [toast, setToast] = useState(null);
  const [isExitingToast, setIsExitingToast] = useState(false);
  const lastToastMsgRef = useRef('');
  const hasUserInteractedRef = useRef(false);
  const toastTimerRef = useRef(null);

  // Circuit tracking for real-time gate placement detection
  const prevCircuitSigRef = useRef(JSON.stringify(activeCircuit));
  const prevCircuitLengthRef = useRef(activeCircuit.length);
  const isInitialMountRef = useRef(true);

  // Sync state refs to avoid effect re-runs on UI interactions
  const isOpenRef = useRef(isOpen);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const voiceLangRef = useRef(voiceLang);
  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);

  const chatContainerRef = useRef(null);

  // Speech Recognition & Utterance Refs
  const recognitionRef = useRef(null);
  const activeUtteranceRef = useRef(null);
  const speechTimeoutRef = useRef(null);

  // Cleanup speech timeout and speech queue on unmount
  useEffect(() => {
    return () => {
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Scroll chat to bottom on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, loading]);

  // Load available speech synthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        setAvailableVoices(voices);
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Smooth Toast Dismissal
  const dismissToast = useCallback(() => {
    if (!toast) return;
    setIsExitingToast(true);
    playUiSound('close');
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setTimeout(() => {
      setToast(null);
      setIsExitingToast(false);
    }, 220);
  }, [toast]);

  // 1. Gate Selection Listener: Triggers instant NOVA TIP when any gate is selected in the toolbox
  useEffect(() => {
    const handleGateSelected = (event) => {
      const { gateType, label } = event.detail || {};
      if (!gateType) return;

      const normalized = gateType.toUpperCase();
      const tipData = GATE_TIPS[normalized] || {
        title: `${label || gateType} GATE`,
        message: `${label || gateType} gate selected. Click any slot in the quantum wire grid to attach it.`,
        hint: 'Click wire slot to place',
      };

      const novaTip = {
        status: 'HINT',
        title: `NOVA TIP // ${tipData.title}`,
        message: tipData.message,
        hint: tipData.hint,
        id: Date.now(),
      };

      if (isOpenRef.current) {
        // Strict mutual exclusion: Chat is open, append tip directly to conversation
        setMessages(prev => [
          ...prev,
          {
            id: `gate-tip-${Date.now()}`,
            sender: 'nova',
            text: `💡 ${novaTip.title}\n${novaTip.message}`,
            mood: 'happy',
            lang: voiceLangRef.current,
          },
        ]);
        playUiSound('hint');
        setVisualState('speaking');
        setTimeout(() => setVisualState('idle'), 2400);
      } else {
        // Chat is closed: Pop smooth glassmorphic toast notification
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setIsExitingToast(false);
        setToast(novaTip);
        playUiSound('hint');
        setVisualState('speaking');
        setTimeout(() => setVisualState('idle'), 2500);

        toastTimerRef.current = setTimeout(() => {
          setIsExitingToast(true);
          setTimeout(() => {
            setToast(null);
            setIsExitingToast(false);
          }, 220);
        }, 5000);
      }
    };

    window.addEventListener('qq:gate-selected', handleGateSelected);
    return () => window.removeEventListener('qq:gate-selected', handleGateSelected);
  }, []);

  // 2. Real-Time Circuit & Gate Evaluation: Strictly triggers ONLY when circuit changes
  useEffect(() => {
    if (!Array.isArray(activeCircuit)) return;

    const circuitSig = JSON.stringify(activeCircuit);

    // Initial mount: record signature without triggering any toast or check
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      prevCircuitSigRef.current = circuitSig;
      prevCircuitLengthRef.current = activeCircuit.length;
      return;
    }

    // CRITICAL FIX: Only evaluate if the circuit has ACTUALLY changed!
    // Never trigger on language button clicks, clear chat, or UI state toggles.
    if (circuitSig === prevCircuitSigRef.current) {
      return;
    }

    hasUserInteractedRef.current = true;
    const isGateAdded = activeCircuit.length > prevCircuitLengthRef.current;
    prevCircuitSigRef.current = circuitSig;
    prevCircuitLengthRef.current = activeCircuit.length;

    // Validate the updated circuit against the active mission rules
    const validation = validateCircuit(activeCircuit, missionId || 'bell-state');
    const isChatCurrentlyOpen = isOpenRef.current;
    const currentLang = voiceLangRef.current;

    // If the circuit is INCORRECT (violates rules, wrong qubit, reversed CNOT, unneeded gate):
    if (validation.status === 'INVALID') {
      const novaCheck = {
        status: 'INVALID',
        title: '⚠ NOVA CHECK',
        message: validation.message,
        hint: validation.hint,
        id: Date.now(),
      };

      if (isChatCurrentlyOpen) {
        setMessages(prev => [
          ...prev,
          {
            id: `check-invalid-${Date.now()}`,
            sender: 'nova',
            text: `⚠ ${novaCheck.title}\n${novaCheck.message}`,
            mood: 'thinking',
            lang: currentLang,
          },
        ]);
        playUiSound('hint');
        setVisualState('warning');
        setTimeout(() => setVisualState('idle'), 3000);
      } else {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setIsExitingToast(false);
        setToast(novaCheck);
        playUiSound('hint');
        setVisualState('warning');
        setTimeout(() => setVisualState('idle'), 3000);

        toastTimerRef.current = setTimeout(() => {
          setIsExitingToast(true);
          setTimeout(() => {
            setToast(null);
            setIsExitingToast(false);
          }, 220);
        }, 5500);
      }
      return;
    }

    // If the circuit is VALID (satisfies mission goal):
    if (validation.status === 'VALID') {
      const novaCheckValid = {
        status: 'VALID',
        title: '✓ NOVA CHECK',
        message: validation.message,
        hint: validation.hint,
        id: Date.now(),
      };

      if (isChatCurrentlyOpen) {
        setMessages(prev => [
          ...prev,
          {
            id: `check-valid-${Date.now()}`,
            sender: 'nova',
            text: `✓ ${novaCheckValid.title}\n${novaCheckValid.message}`,
            mood: 'celebrating',
            lang: currentLang,
          },
        ]);
        playUiSound('hint');
        setVisualState('success');
        setTimeout(() => setVisualState('idle'), 3500);
      } else {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setIsExitingToast(false);
        setToast(novaCheckValid);
        playUiSound('hint');
        setVisualState('success');
        setTimeout(() => setVisualState('idle'), 3500);

        toastTimerRef.current = setTimeout(() => {
          setIsExitingToast(true);
          setTimeout(() => {
            setToast(null);
            setIsExitingToast(false);
          }, 220);
        }, 5500);
      }
      return;
    }

    // If user placed a gate and circuit is on track (INCOMPLETE): give contextual NOVA TIP for next step
    if (isGateAdded && validation.status === 'INCOMPLETE') {
      const newGate = activeCircuit[activeCircuit.length - 1];
      const gateHint = generateGatePlacementHint(newGate, missionId || 'bell-state');
      const novaTip = {
        status: 'HINT',
        title: 'NOVA TIP',
        message: `${gateHint?.message || ''} ${validation.message}`.trim(),
        hint: validation.hint || gateHint?.hint,
        id: Date.now(),
      };

      if (isChatCurrentlyOpen) {
        setMessages(prev => [
          ...prev,
          {
            id: `tip-incomplete-${Date.now()}`,
            sender: 'nova',
            text: `💡 ${novaTip.title}\n${novaTip.message}`,
            mood: 'happy',
            lang: currentLang,
          },
        ]);
        playUiSound('hint');
        setVisualState('speaking');
        setTimeout(() => setVisualState('idle'), 2400);
      } else {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setIsExitingToast(false);
        setToast(novaTip);
        playUiSound('hint');
        setVisualState('speaking');
        setTimeout(() => setVisualState('idle'), 3000);

        toastTimerRef.current = setTimeout(() => {
          setIsExitingToast(true);
          setTimeout(() => {
            setToast(null);
            setIsExitingToast(false);
          }, 220);
        }, 5500);
      }
    }
  }, [activeCircuit, missionId]);

  // TTS Speech Player: Female Light and Smooth Voice with Native Hindi + Phonetic Fallback
  const speakText = useCallback((text, targetLang = voiceLang, messageId = null) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    // Clear any pending speak timeout
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
    }

    // Stop ongoing speech safely
    window.speechSynthesis.cancel();
    if (activeUtteranceRef.current) {
      activeUtteranceRef.current.onstart = null;
      activeUtteranceRef.current.onend = null;
      activeUtteranceRef.current.onerror = null;
      activeUtteranceRef.current = null;
    }

    const hasDevanagari = /[\u0900-\u097F]/.test(text || '');
    const isHindi = targetLang === 'hi' || hasDevanagari || detectHindiLanguage(text);
    const cleanSpeech = cleanTextForSpeech(text, isHindi);
    if (!cleanSpeech) return;

    // Query voices list directly from window for immediate availability
    const allVoices = (window.speechSynthesis.getVoices && window.speechSynthesis.getVoices().length > 0)
      ? window.speechSynthesis.getVoices()
      : (availableVoices.length > 0 ? availableVoices : []);

    // Pick the most soothing, light, smooth female voice
    const voiceMatch = findBestFemaleVoice(allVoices, isHindi);
    const selectedVoice = voiceMatch ? voiceMatch.voice : null;
    const isNativeHindi = voiceMatch ? voiceMatch.isNativeHindi : false;

    // If Hindi text has Devanagari characters, but NO native Hindi voice is installed on this OS,
    // transliterate into phonetic Romanized Hindi (Hinglish) so an Indian-English or English female voice
    // can pronounce the Hindi words aloud smoothly without failing silently or getting muted!
    let textToSpeak = cleanSpeech;
    if (isHindi && hasDevanagari && !isNativeHindi) {
      textToSpeak = devanagariToPhoneticRoman(cleanSpeech);
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    activeUtteranceRef.current = utterance;
    // Persist on window to guarantee Chromium V8 never garbage-collects active speech
    window._novaActiveUtterance = utterance;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = isNativeHindi ? (selectedVoice.lang || 'hi-IN') : (selectedVoice.lang || 'en-IN');
    } else {
      utterance.lang = isHindi ? 'hi-IN' : 'en-US';
    }

    // Light, smooth, gentle female acoustic profile
    // Pitch 1.18: Light, feminine, clear, and melodious without cartoonish distortion
    // Rate 0.95: Gentle, calm, articulate, and smooth cadence
    utterance.pitch = 1.18;
    utterance.rate = 0.95;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setSpeakingMessageId(messageId);
      setVisualState('speaking');
    };

    const handleSpeechFinished = () => {
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      setVisualState('idle');
      activeUtteranceRef.current = null;
      window._novaActiveUtterance = null;
    };

    utterance.onend = handleSpeechFinished;
    utterance.onerror = (e) => {
      console.warn('[Nova TTS] Speech synthesis event:', e.error || e);
      handleSpeechFinished();
    };

    // Chrome/Edge race-condition safeguard: small timeout after cancel() prevents instant cancellation
    speechTimeoutRef.current = setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error('[Nova TTS] Speak invocation error:', err);
        handleSpeechFinished();
      }
    }, 45);
  }, [availableVoices, voiceLang]);

  const stopSpeaking = useCallback(() => {
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (activeUtteranceRef.current) {
      activeUtteranceRef.current.onstart = null;
      activeUtteranceRef.current.onend = null;
      activeUtteranceRef.current.onerror = null;
      activeUtteranceRef.current = null;
    }
    window._novaActiveUtterance = null;
    setIsSpeaking(false);
    setSpeakingMessageId(null);
    setVisualState('idle');
  }, []);

  // Smooth Chat Toggle Handlers (Guarantees Toast & Chat never open simultaneously)
  const handleToggleChat = useCallback(() => {
    if (isOpen) {
      // Smooth exit
      setIsClosingChat(true);
      playUiSound('close');
      setTimeout(() => {
        setIsOpen(false);
        setIsClosingChat(false);
      }, 200);
    } else {
      // Mutual exclusion: immediately dismiss toast when opening chat
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast(null);
      setIsExitingToast(false);

      setIsOpen(true);
      playUiSound('pop');
    }
  }, [isOpen]);

  const handleCloseChat = useCallback(() => {
    stopSpeaking();
    setIsClosingChat(true);
    playUiSound('close');
    setTimeout(() => {
      setIsOpen(false);
      setIsClosingChat(false);
    }, 200);
  }, [stopSpeaking]);

  // Send message to Nova backend with full circuit awareness
  const handleSend = useCallback(async (queryText = null, autoSpeak = false) => {
    const query = (queryText !== null ? queryText : inputValue).trim();
    if (!query) return;

    playUiSound('pop');
    const msgId = `msg-${Date.now()}`;
    const detectedLang = detectHindiLanguage(query) ? 'hi' : voiceLang;
    if (detectedLang === 'hi' && voiceLang !== 'hi') {
      setVoiceLang('hi');
    }

    setMessages(prev => [...prev, { id: msgId, sender: 'user', text: query, lang: detectedLang }]);
    setInputValue('');
    setLoading(true);
    setVisualState('thinking');

    // Build structured real-time circuit context for NOVA
    const circuitContext = buildNovaCircuitContext(activeCircuit, missionId || 'bell-state', simulationResult);

    let answerText = '';
    let answerMood = 'happy';

    try {
      // 1. Primary: RAG endpoint /api/ai/ask
      const ragRes = await fetch(`${API_BASE_URL}/api/ai/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          lesson_id: lessonId || 'Entanglement & Bell States',
          mission_id: missionId || 'bell-state',
          circuit: circuitContext,
          simulation_result: simulationResult,
        }),
      });

      if (ragRes.ok) {
        const ragData = await ragRes.json();
        answerText = ragData.answer || 'Calculation verified.';
        answerMood = ragData.mood || 'happy';
      } else {
        throw new Error('RAG request returned non-OK');
      }
    } catch {
      // 2. Fallback: /api/nova/chat
      try {
        const res = await fetch(`${API_BASE_URL}/api/nova/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: query,
            context: 'lab_circuit',
            circuit_data: circuitContext,
            simulation_result: simulationResult,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          answerText = data.reply || "Quantum calculation parsed.";
          answerMood = data.mood || 'happy';
        } else {
          throw new Error('Fallback API error');
        }
      } catch {
        answerText = detectedLang === 'hi'
          ? "क्वांटम सिग्नल में कुछ रुकावट आई है, कैडेट! कृपया दोबारा प्रयास करें।"
          : "Quantum signal noise encountered. Check your connection or try again, cadet!";
        answerMood = 'thinking';
      }
    } finally {
      setLoading(false);
      setVisualState('idle');
    }

    const replyId = `reply-${Date.now()}`;
    setMessages(prev => [
      ...prev,
      {
        id: replyId,
        sender: 'nova',
        text: answerText,
        mood: answerMood,
        lang: detectedLang,
      },
    ]);

    // If query originated from voice input, speak response automatically
    if (autoSpeak) {
      speakText(answerText, detectedLang, replyId);
    }
  }, [inputValue, activeCircuit, simulationResult, lessonId, missionId, voiceLang, speakText]);

  // Voice Input (SpeechRecognition) Setup with robust browser permission handling
  const toggleVoiceInput = useCallback(async () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      const errMsg = "Voice input is supported in Chrome, Edge, and Safari. Please use a supported browser or text chat below!";
      if (isOpenRef.current) {
        setMessages(prev => [...prev, {
          id: `voice-unsupported-${Date.now()}`,
          sender: 'nova',
          text: errMsg,
          mood: 'thinking',
          lang: voiceLangRef.current
        }]);
      } else {
        setToast({
          status: 'WARNING',
          title: 'VOICE UNAVAILABLE',
          message: errMsg,
          hint: 'Use text chat below',
          id: Date.now(),
        });
      }
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      setVisualState('idle');
      return;
    }

    // Stop TTS if speaking when user starts voice input
    stopSpeaking();

    // Clean up any stale recognition instance before creating a new one
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    // Request microphone permission if needed
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Release the test stream immediately; SpeechRecognition will use the microphone
        stream.getTracks().forEach(t => t.stop());
      }
    } catch (micErr) {
      console.warn('[Nova Voice] Mic permission error:', micErr);
      const permMsg = "Microphone access was blocked or denied. Please enable microphone permissions in your browser address bar to speak with Nova!";
      if (isOpenRef.current) {
        setMessages(prev => [...prev, {
          id: `mic-blocked-${Date.now()}`,
          sender: 'nova',
          text: permMsg,
          mood: 'thinking',
          lang: voiceLangRef.current
        }]);
      } else {
        setToast({
          status: 'INVALID',
          title: 'MIC PERMISSION',
          message: permMsg,
          hint: 'Allow microphone access',
          id: Date.now(),
        });
      }
      setIsListening(false);
      setVisualState('idle');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = voiceLangRef.current === 'hi' 
        ? 'hi-IN' 
        : (navigator.language || 'en-US');

      let finalTranscript = '';

      recognition.onstart = () => {
        setIsListening(true);
        setVisualState('listening');
        playUiSound('pop');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        const currentText = (finalTranscript || interim).trim();
        if (currentText) {
          setInputValue(currentText);
        }
      };

      recognition.onerror = (event) => {
        console.warn('[Nova Voice] Speech recognition error:', event.error);
        setIsListening(false);
        setVisualState('idle');

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          const deniedMsg = "Microphone access is not permitted. Please allow microphone permissions in your browser URL bar.";
          if (isOpenRef.current) {
            setMessages(prev => [...prev, {
              id: `mic-denied-${Date.now()}`,
              sender: 'nova',
              text: deniedMsg,
              mood: 'thinking',
              lang: voiceLangRef.current
            }]);
          } else {
            setToast({
              status: 'INVALID',
              title: 'MIC PERMISSION',
              message: deniedMsg,
              hint: 'Allow microphone',
              id: Date.now(),
            });
          }
        } else if (event.error === 'no-speech') {
          // Ignored - user simply didn't speak in time
        } else if (event.error === 'network') {
          if (isOpenRef.current) {
            setMessages(prev => [...prev, {
              id: `mic-net-${Date.now()}`,
              sender: 'nova',
              text: "Speech recognition service encountered a network issue. Please check your connection or type your question below!",
              mood: 'thinking',
              lang: voiceLangRef.current
            }]);
          }
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setVisualState('idle');
        const textToSend = finalTranscript.trim();
        if (textToSend) {
          handleSend(textToSend, true);
        }
      };

      recognition.start();
    } catch (err) {
      console.error('[Nova Voice] Recognition start error:', err);
      setIsListening(false);
      setVisualState('idle');
      if (isOpenRef.current) {
        setMessages(prev => [...prev, {
          id: `mic-start-err-${Date.now()}`,
          sender: 'nova',
          text: "Could not start voice recognition. Please try clicking the microphone again or type in the chat box.",
          mood: 'thinking',
          lang: voiceLangRef.current
        }]);
      }
    }
  }, [isListening, handleSend, stopSpeaking]);

  const handleClearChat = () => {
    stopSpeaking();
    setMessages([
      {
        id: `clear-${Date.now()}`,
        sender: 'nova',
        text: voiceLang === 'hi'
          ? "क्वांटम चैनल रीसेट हो गया है! अब हम किस सर्किट का विश्लेषण करें?"
          : "Quantum channel refreshed. What circuit shall we analyze next, cadet?",
        mood: 'happy',
        lang: voiceLang,
      },
    ]);
  };

  // Determine current active mascot visual state
  const mascotState = loading
    ? 'thinking'
    : visualState === 'listening'
      ? 'listening'
      : visualState === 'speaking'
        ? 'speaking'
        : visualState === 'success'
          ? 'celebrating'
          : visualState === 'warning'
            ? 'hint'
            : (isOpen || isClosingChat)
              ? 'speaking'
              : 'idle';

  return (
    <>
      {/* Real-Time Circuit Validation & Gate Hint Frosted Glass Toast (Strictly Hidden when Chat is Open) */}
      {toast && !isOpen && !isClosingChat && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-24 right-6 sm:bottom-24 sm:right-24 z-[9995] w-76 max-w-[calc(100vw-2rem)] select-none shadow-[0_16px_36px_rgba(0,0,0,0.6)] rounded-2xl p-3.5 border border-white/15 backdrop-blur-xl bg-slate-950/80 text-slate-100 ring-1 ring-white/10 transition-all ${
            isExitingToast ? 'animate-toast-exit' : 'animate-toast-pop'
          }`}
        >
          {/* Scrapbook Masking Tape Accent with frosted glass effect */}
          <div className="absolute -top-2 left-6 w-16 h-3 bg-amber-200/30 backdrop-blur-xs border border-amber-300/40 transform -rotate-2 pointer-events-none rounded-xs" />

          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {toast.status === 'VALID' ? (
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-500/40 backdrop-blur-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              ) : toast.status === 'INVALID' ? (
                <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0 border border-amber-500/40 backdrop-blur-xs">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0 border border-cyan-500/40 backdrop-blur-xs">
                  <Lightbulb className="w-3.5 h-3.5" />
                </div>
              )}
              <span className={`font-mono text-[11px] font-bold tracking-wider ${
                toast.status === 'VALID' ? 'text-emerald-300' :
                toast.status === 'INVALID' ? 'text-amber-300' : 'text-cyan-300'
              }`}>
                {toast.title}
              </span>
            </div>

            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="font-sans text-xs text-slate-200 mt-1.5 leading-snug">
            {toast.message}
          </p>

          {toast.hint && (
            <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-emerald-300">
              <span>HINT: {toast.hint}</span>
              <button
                type="button"
                onClick={() => {
                  dismissToast();
                  handleToggleChat();
                }}
                className="text-slate-400 hover:text-emerald-300 underline cursor-pointer"
              >
                Ask Nova
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating Glassmorphic Circular Bubble (Fixed Bottom-Right Position, No Drag) */}
      <button
        type="button"
        onClick={handleToggleChat}
        className={`fixed bottom-6 right-6 z-[9990] w-14 h-14 rounded-full cursor-pointer select-none transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center backdrop-blur-xl border ${
          isListening
            ? 'bg-rose-950/60 border-rose-400/80 shadow-[0_0_25px_rgba(244,63,94,0.5),0_8px_32px_rgba(0,0,0,0.5)]'
            : isSpeaking
              ? 'bg-blue-950/60 border-blue-400/80 shadow-[0_0_25px_rgba(96,165,250,0.5),0_8px_32px_rgba(0,0,0,0.5)]'
              : (isOpen || isClosingChat)
                ? 'bg-slate-900/70 border-emerald-400/70 shadow-[0_8px_32px_0_rgba(0,0,0,0.5),0_0_20px_rgba(16,185,129,0.35)] ring-2 ring-emerald-400/30'
                : 'bg-slate-950/50 hover:bg-slate-900/60 border-white/20 hover:border-emerald-400/60 shadow-[0_8px_32px_0_rgba(0,0,0,0.45),0_0_18px_rgba(16,185,129,0.25)]'
        }`}
        title={isOpen ? "Close Nova AI Assistant" : "Nova AI Companion — Click to chat"}
        aria-label={isOpen ? "Close Nova AI Assistant" : "Open Nova AI Assistant"}
        aria-expanded={isOpen}
      >
        {/* Specular curved glass reflection */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/25 via-white/5 to-transparent pointer-events-none" />

        {/* Mascot */}
        <NovaMascot
          size="sm"
          state={mascotState}
          className="pointer-events-none z-10"
        />

        {/* Listening / Speaking animated glass rings */}
        {isListening && (
          <span className="absolute inset-0 rounded-full border-2 border-rose-400/80 animate-ping opacity-75 pointer-events-none" />
        )}
        {isSpeaking && (
          <span className="absolute inset-0 rounded-full border-2 border-blue-400/80 animate-pulse opacity-75 pointer-events-none" />
        )}

        {/* Closed Sparkle badge */}
        {!isOpen && !isClosingChat && !isListening && !isSpeaking && (
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400/90 text-slate-950 border border-white/50 backdrop-blur-xs flex items-center justify-center shadow-md">
            <Sparkles className="w-2.5 h-2.5" />
          </div>
        )}

        {/* Active open state close indicator */}
        {(isOpen || isClosingChat) && (
          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500/90 text-white border border-white/40 backdrop-blur-xs flex items-center justify-center shadow-md">
            <X className="w-2.5 h-2.5 stroke-[2.5]" />
          </div>
        )}

        {/* Voice indicator badge on bubble */}
        {(isListening || isSpeaking) && !isOpen && (
          <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center shadow-md border border-white/40 backdrop-blur-xs ${
            isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-blue-400 text-slate-950'
          }`}>
            {isListening ? <Mic className="w-2.5 h-2.5" /> : <Volume2 className="w-2.5 h-2.5" />}
          </div>
        )}
      </button>

      {/* Floating Glassmorphic Chat Panel (Smooth Pop & Exit Spring Physics) */}
      {(isOpen || isClosingChat) && (
        <div
          className={`fixed bottom-24 right-6 z-[9989] w-[370px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[calc(100vh-7.5rem)] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_25px_rgba(16,185,129,0.15)] border border-white/15 bg-slate-950/75 backdrop-blur-2xl ring-1 ring-white/10 flex flex-col ${
            isClosingChat ? 'animate-panel-exit' : 'animate-panel-pop'
          }`}
        >
          {/* Top Edge Specular Glare */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

          {/* Frosted Glass Header */}
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-white/[0.04] backdrop-blur-md border-b border-white/10">
            <div className="flex items-center gap-2">
              <NovaMascot size="xs" state={mascotState} mood="happy" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-emerald-300 tracking-wider">
                    NOVA AI
                  </span>
                  <span className="font-mono text-[9px] text-emerald-400/80 font-bold hidden sm:inline">
                    // QUANTUM COMPANION
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-[9px] text-emerald-300/80 uppercase">
                    Circuit Sync Active ({activeCircuit.length} Gates)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language Switcher */}
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setVoiceLang(prev => {
                    const nextLang = prev === 'en' ? 'hi' : 'en';
                    if (nextLang === 'hi') {
                      setMessages(prevMsgs => {
                        const hasHiMsg = prevMsgs.some(m => m.id === 'hi-intro-msg');
                        if (!hasHiMsg && prevMsgs.length <= 2) {
                          return [
                            ...prevMsgs,
                            {
                              id: 'hi-intro-msg',
                              sender: 'nova',
                              text: 'नमस्ते कैडेट! मैं नोवा हूँ, आपकी क्वांटम साथी। आप मुझसे हिन्दी में कोई भी सवाल पूछ सकते हैं या माइक से बात कर सकते हैं!',
                              mood: 'happy',
                              lang: 'hi',
                            },
                          ];
                        }
                        return prevMsgs;
                      });
                    }
                    return nextLang;
                  });
                }}
                className={`px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold border backdrop-blur-xs transition-colors ${
                  voiceLang === 'hi'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                    : 'bg-white/10 text-emerald-300 border-white/15 hover:bg-white/15'
                }`}
                title="Toggle Voice Language (English / हिन्दी)"
                aria-label="Toggle Voice Language"
              >
                {voiceLang === 'hi' ? 'हिन्दी (HI)' : 'ENG (EN)'}
              </button>

              {/* Clear Chat */}
              <button
                type="button"
                onClick={handleClearChat}
                className="p-1.5 rounded-lg text-slate-300 hover:text-emerald-300 hover:bg-white/10 transition-colors"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              {/* Close */}
              <button
                type="button"
                onClick={handleCloseChat}
                className="p-1.5 rounded-lg text-slate-300 hover:text-rose-400 hover:bg-white/10 transition-colors"
                title="Close chat"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Frosted Voice Status Banners */}
          {isListening && (
            <div className="px-3 py-1.5 bg-rose-500/15 backdrop-blur-md border-b border-rose-500/30 flex items-center justify-between text-xs font-mono text-rose-200 animate-pulse">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span className="font-bold">🎙 NOVA IS LISTENING...</span>
                <span className="text-[10px] opacity-80">({voiceLang === 'hi' ? 'हिन्दी' : 'English'})</span>
              </div>
              <button
                type="button"
                onClick={toggleVoiceInput}
                className="text-[10px] underline hover:text-white"
              >
                Stop
              </button>
            </div>
          )}

          {isSpeaking && (
            <div className="px-3 py-1.5 bg-blue-500/15 backdrop-blur-md border-b border-blue-500/30 flex items-center justify-between text-xs font-mono text-blue-200">
              <div className="flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                <span className="font-bold">🔊 NOVA IS SPEAKING...</span>
              </div>
              <button
                type="button"
                onClick={stopSpeaking}
                aria-label="Stop speaking"
                className="text-[10px] bg-blue-500/20 hover:bg-blue-500/30 px-2 py-0.5 rounded text-blue-200 border border-blue-400/30 flex items-center gap-1 backdrop-blur-xs"
              >
                <VolumeX className="w-2.5 h-2.5" />
                <span>Stop</span>
              </button>
            </div>
          )}

          {/* Messages Container with Glass Bubbles */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 crt-scanlines bg-black/25 backdrop-blur-xs"
          >
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              const isCurrentlySpeaking = isSpeaking && speakingMessageId === m.id;

              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? 'justify-end' : 'items-start gap-2 group'}`}
                >
                  {!isUser && (
                    <NovaMascot
                      size="xs"
                      state={isCurrentlySpeaking ? 'speaking' : 'idle'}
                      className="mt-1 flex-shrink-0"
                    />
                  )}
                  <div className="max-w-[85%] flex flex-col">
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed backdrop-blur-md shadow-sm ${
                        isUser
                          ? 'bg-emerald-500/20 text-emerald-100 border border-emerald-400/30 rounded-br-xs font-sans'
                          : 'bg-white/[0.08] text-slate-100 border border-white/10 rounded-tl-xs font-sans whitespace-pre-line'
                      }`}
                    >
                      {m.text}
                    </div>

                    {/* Per-message TTS Speaker Control */}
                    {!isUser && (
                      <div className="flex items-center gap-2 mt-1 px-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (isCurrentlySpeaking) {
                              stopSpeaking();
                            } else {
                              speakText(m.text, m.lang || voiceLang, m.id);
                            }
                          }}
                          aria-label={isCurrentlySpeaking ? "Stop speaking this message" : "Speak response aloud"}
                          className={`inline-flex items-center gap-1 text-[10px] font-mono transition-colors rounded-md px-1.5 py-0.5 hover:bg-white/10 ${
                            isCurrentlySpeaking
                              ? 'text-blue-400 font-bold'
                              : 'text-slate-400 hover:text-emerald-300'
                          }`}
                          title={isCurrentlySpeaking ? "Stop speaking" : "Read aloud"}
                        >
                          {isCurrentlySpeaking ? (
                            <>
                              <Volume2 className="w-3 h-3 animate-pulse" />
                              <span>Speaking...</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-2">
                <NovaMascot size="xs" state="thinking" className="mt-1 flex-shrink-0" />
                <div className="bg-white/[0.06] backdrop-blur-md text-emerald-300 border border-emerald-400/30 rounded-2xl px-3.5 py-2.5 text-xs font-mono flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full border border-emerald-400 border-t-transparent animate-spin" />
                  <span>Synthesizing circuit state...</span>
                </div>
              </div>
            )}
          </div>

          {/* Frosted Chat & Voice Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(null, false);
            }}
            className="p-3 bg-white/[0.03] backdrop-blur-md border-t border-white/10 flex items-center gap-2"
          >
            {/* Microphone Button */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              className={`p-2.5 rounded-xl transition-all flex items-center justify-center flex-shrink-0 backdrop-blur-sm ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.6)] border border-rose-400/60'
                  : 'bg-white/10 hover:bg-white/15 border border-white/15 text-emerald-300 hover:text-emerald-200'
              }`}
              title={
                !speechSupported
                  ? "Voice input unsupported in this browser"
                  : isListening
                    ? "Stop listening"
                    : `Speak to Nova (${voiceLang === 'hi' ? 'हिन्दी' : 'English'})`
              }
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Input field */}
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                isListening
                  ? "Listening to quantum frequency..."
                  : voiceLang === 'hi'
                    ? "नोवा से सर्किट के बारे में पूछें..."
                    : "Ask Nova about your circuit..."
              }
              className="flex-1 bg-black/35 backdrop-blur-md border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-400 font-sans focus:outline-none focus:border-emerald-400/60 focus:bg-black/45 focus:ring-1 focus:ring-emerald-400/30 transition-all"
            />

            {/* Send button */}
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-30 text-slate-950 font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.35)] flex items-center justify-center flex-shrink-0"
              title="Send message"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
