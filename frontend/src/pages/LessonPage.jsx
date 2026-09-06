import React, { useState } from 'react';
import Pushpin from '../components/Pushpin';
import Tape from '../components/Tape';
import Stamp from '../components/Stamp';
import NovaMascot from '../components/NovaMascot';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Cpu 
} from 'lucide-react';

export default function LessonPage({ 
  level, 
  onBack, 
  onGoToMission, 
  onQuizComplete 
}) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(null);

  const quiz = level?.quiz || [];

  const handleSelectOption = (qId, optionIdx) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    quiz.forEach(q => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    setQuizScore(score);
    setSubmitted(true);

    if (score === quiz.length) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      if (onQuizComplete) {
        onQuizComplete(level.id, 50);
      }
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto">
      {/* Navigation Top Bar */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold rounded-lg border border-slate-600 transition-all flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Mission Control
        </button>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-amber-300 font-bold bg-amber-400/20 px-2.5 py-1 rounded border border-amber-400/30">
            SECTOR {level?.number}: {level?.title?.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Main Manila Notebook File */}
      <div className="relative bg-cream rounded-2xl p-6 md:p-10 shadow-paper-lift border-2 border-amber-300 text-slate-800 mb-10">
        <Pushpin color="red" className="absolute -top-3 left-10" />
        <Pushpin color="blue" className="absolute -top-3 right-10" />
        <Tape position="top" angle="-rotate-1" color="#f5ea92" className="-top-3 left-1/3 w-36" />

        {/* Notebook Header */}
        <div className="border-b-2 border-slate-300 pb-4 mb-6">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-wider">
                QUANTUM LAB NOTEBOOK // RESEARCH DOSSIER
              </span>
              <h1 className="text-3xl font-extrabold text-slate-950 font-sans mt-1">
                {level?.title}
              </h1>
              <p className="font-hand text-xl text-amber-900 mt-0.5">
                {level?.subtitle}
              </p>
            </div>

            {submitted && quizScore === quiz.length && (
              <Stamp text="TEST PASSED" color="green" className="scale-110" />
            )}
          </div>
        </div>

        {/* Lesson Sections (Educational Content from markdown docs) */}
        <div className="space-y-6 mb-10">
          {level?.sections?.map((sec, idx) => (
            <div key={idx} className="bg-white/70 p-4 rounded-xl border border-amber-200/80 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 font-sans mb-1.5">
                {sec.heading}
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 font-sans whitespace-pre-line mb-3">
                {sec.content}
              </p>
              {sec.note && (
                <div className="p-2.5 bg-amber-50 rounded-lg border-l-4 border-amber-400 text-xs font-mono text-amber-900 flex items-start gap-2.5">
                  <NovaMascot size="xs" state="idle" className="mt-0.5" />
                  <div>
                    <strong className="text-amber-950">NOVA Field Note:</strong> {sec.note}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Quiz / Knowledge Check Section (Matching quiz.png) */}
        {quiz.length > 0 && (
          <div className="pt-6 border-t-2 border-slate-300">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold uppercase bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded border border-indigo-300">
                    KNOWLEDGE CHECK
                  </span>
                  <span className="text-xs font-mono text-slate-500">+50 XP REWARD</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 font-sans mt-1">
                  Sector Comprehension Questions
                </h2>
              </div>

              {submitted && (
                <div className="font-mono text-xs font-bold px-3 py-1 bg-slate-900 text-white rounded-lg">
                  SCORE: {quizScore} / {quiz.length}
                </div>
              )}
            </div>

            <div className="space-y-6 mb-6">
              {quiz.map((q, qIndex) => {
                const selected = selectedAnswers[q.id];
                const isCorrect = selected === q.correctIndex;

                return (
                  <div key={q.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                    <div className="flex items-start gap-2 font-sans font-semibold text-slate-900 text-sm mb-3">
                      <span className="font-mono text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        Q{qIndex + 1}
                      </span>
                      <span>{q.question}</span>
                    </div>

                    {/* Options */}
                    <div className="space-y-2">
                      {q.options.map((opt, optIndex) => {
                        const isThisSelected = selected === optIndex;
                        let optionStyle = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50';

                        if (submitted) {
                          if (optIndex === q.correctIndex) {
                            optionStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                          } else if (isThisSelected && !isCorrect) {
                            optionStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                          }
                        } else if (isThisSelected) {
                          optionStyle = 'bg-amber-100 border-amber-400 text-amber-950 font-semibold ring-2 ring-amber-300';
                        }

                        return (
                          <button
                            key={optIndex}
                            type="button"
                            onClick={() => handleSelectOption(q.id, optIndex)}
                            className={`w-full text-left p-3 rounded-lg border text-xs font-sans transition-all flex items-center justify-between ${optionStyle}`}
                          >
                            <span>{opt}</span>
                            {submitted && optIndex === q.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                            )}
                            {submitted && isThisSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation if submitted */}
                    {submitted && (
                      <div className={`mt-3 p-2.5 rounded-lg text-xs font-sans flex items-start gap-2.5 ${isCorrect ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-rose-50 text-rose-900 border border-rose-200'}`}>
                        <NovaMascot size="xs" state={isCorrect ? 'celebrating' : 'hint'} className="mt-0.5" />
                        <div>
                          <strong>{isCorrect ? '✓ Correct! ' : '✗ Explanation: '}</strong>
                          {q.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit / Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              {!submitted ? (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(selectedAnswers).length < quiz.length}
                  className={`px-6 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all shadow ${
                    Object.keys(selectedAnswers).length < quiz.length
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-600 text-slate-950 active:scale-95'
                  }`}
                >
                  Verify Quiz Answers
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => { setSubmitted(false); setSelectedAnswers({}); }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-xs font-semibold rounded-lg border border-slate-300 transition-all"
                  >
                    Retake Quiz
                  </button>
                  <span className="text-xs font-mono text-emerald-700 font-bold flex items-center gap-1.5">
                    <NovaMascot size="xs" state="celebrating" />
                    +50 XP Credited to Cadet Profile!
                  </span>
                </div>
              )}

              {onGoToMission && (
                <button
                  onClick={onGoToMission}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
                >
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Launch Bell State Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
