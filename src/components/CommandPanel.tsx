import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  RotateCw,
  RotateCcw,
  Play,
  Pause,
  StepForward,
  RotateCcw as ResetIcon,
  Trash2,
  Repeat,
  HelpCircle,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Minus,
  Plus,
} from 'lucide-react';
import { ExecutionStatus, PlaybackSpeed } from '../types/game';

interface CommandPanelProps {
  code: string;
  onCodeChange: (newCode: string) => void;
  status: ExecutionStatus;
  errorMessage: string | null;
  errorLine: number | null;
  activeLine: number | null;
  hint: string | null;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onRun: () => void;
  onPause: () => void;
  onStep: () => void;
  onResetBoard: () => void;
  onClearCode: () => void;
  onNextLevel?: () => void;
  hasNextLevel: boolean;
  isSandbox: boolean;
  stepsExecuted: number;
  optimalSteps?: number;
  commandCount: number;
}

export const CommandPanel: React.FC<CommandPanelProps> = ({
  code,
  onCodeChange,
  status,
  errorMessage,
  errorLine,
  activeLine,
  hint,
  speed,
  onSpeedChange,
  onRun,
  onPause,
  onStep,
  onResetBoard,
  onClearCode,
  onNextLevel,
  hasNextLevel,
  isSandbox,
  stepsExecuted,
  optimalSteps,
  commandCount,
}) => {
  const [stepAmount, setStepAmount] = useState<number>(1);
  const [showHint, setShowHint] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const maxStep = isSandbox ? 20 : 10;

  useEffect(() => {
    setShowHint(false);
  }, [hint]);

  useEffect(() => {
    setStepAmount((prev) => Math.min(prev, maxStep));
  }, [maxStep]);

  const lines = code.split(/\r?\n/);
  const lineCount = Math.max(lines.length, 9);

  const insertCommand = (cmd: string) => {
    const trimmed = code.replace(/\s+$/, '');
    const nextCode = trimmed.length > 0 ? `${trimmed}\n${cmd}` : cmd;
    onCodeChange(nextCode);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (status === 'running') {
        onPause();
      } else {
        onRun();
      }
    }
  };

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isWon = status === 'won';

  return (
    <section
      aria-label="Buyrıq paneli"
      className="bg-[#0E1525] border border-slate-800/90 rounded-2xl shadow-[0_16px_48px_rgba(2,6,23,0.55)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#131D35] via-[#111A2E] to-[#171936] border-b border-slate-800 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-white">
            Buyrıq paneli
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Qısqartırılǵan buyrıqlardı tańlań yamasa kod jazıń
          </p>
        </div>

        {hint && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showHint
                ? 'bg-amber-400 border-amber-300 text-slate-950'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Járdem</span>
          </button>
        )}
      </div>

      {/* Collapsible Hint Box */}
      {hint && showHint && (
        <div className="px-5 py-3 bg-amber-500/10 border-b border-amber-500/25 text-xs leading-relaxed text-amber-200">
          <span className="font-bold text-amber-300">Keńes: </span>
          {hint}
        </div>
      )}

      {/* Luminous Color-Coded Command Palette */}
      <div className="p-4 bg-[#0B1120] border-b border-slate-800/90 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-300">
            Tez qosıw túymeleri
          </span>

          {/* Step Count Stepper */}
          <div className="flex items-center gap-1.5 bg-[#131C31] px-2 py-1 rounded-lg border border-slate-700/80">
            <span className="text-xs text-slate-400 mr-1">Qádem:</span>
            <button
              type="button"
              onClick={() => setStepAmount((s) => Math.max(1, s - 1))}
              aria-label="Qádem sanın kemeytiw"
              className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-6 text-center font-mono text-xs font-bold text-cyan-300 tabular-nums">
              {stepAmount}
            </span>
            <button
              type="button"
              onClick={() => setStepAmount((s) => Math.min(maxStep, s + 1))}
              aria-label="Qádem sanın arttırıw"
              className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Core Abbreviated Command Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => insertCommand(`FD ${stepAmount}`)}
            disabled={isRunning}
            className="flex items-center gap-2.5 px-3 py-2.5 bg-sky-500/10 border border-sky-500/25 rounded-xl hover:bg-sky-500/20 hover:border-sky-400/50 active:scale-[0.99] transition-all text-left disabled:opacity-50 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-sky-600 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(56,189,248,0.3)]">
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-sky-200">
                FD {stepAmount}
              </div>
              <div className="text-[11px] text-sky-300/75 truncate">
                Aldınǵa (FORWARD)
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => insertCommand(`BK ${stepAmount}`)}
            disabled={isRunning}
            className="flex items-center gap-2.5 px-3 py-2.5 bg-orange-500/10 border border-orange-500/25 rounded-xl hover:bg-orange-500/20 hover:border-orange-400/50 active:scale-[0.99] transition-all text-left disabled:opacity-50 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-rose-500 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(251,146,60,0.3)]">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-orange-200">
                BK {stepAmount}
              </div>
              <div className="text-[11px] text-orange-300/75 truncate">
                Artqa (BACK)
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => insertCommand('RT 90')}
            disabled={isRunning}
            className="flex items-center gap-2.5 px-3 py-2.5 bg-emerald-500/10 border border-emerald-500/25 rounded-xl hover:bg-emerald-500/20 hover:border-emerald-400/50 active:scale-[0.99] transition-all text-left disabled:opacity-50 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(52,211,153,0.3)]">
              <RotateCw className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-emerald-200">
                RT 90
              </div>
              <div className="text-[11px] text-emerald-300/75 truncate">
                Ońǵa (RIGHT 90°)
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => insertCommand('LT 90')}
            disabled={isRunning}
            className="flex items-center gap-2.5 px-3 py-2.5 bg-violet-500/10 border border-violet-500/25 rounded-xl hover:bg-violet-500/20 hover:border-violet-400/50 active:scale-[0.99] transition-all text-left disabled:opacity-50 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(167,139,250,0.3)]">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-violet-200">
                LT 90
              </div>
              <div className="text-[11px] text-violet-300/75 truncate">
                Solǵa (LEFT 90°)
              </div>
            </div>
          </button>
        </div>

        {/* REPEAT Cycle Button */}
        <button
          type="button"
          onClick={() => insertCommand('REPEAT 4 [\n  FD 2\n  RT 90\n]')}
          disabled={isRunning}
          className="w-full flex items-center justify-between px-3 py-2 bg-amber-500/10 border border-amber-500/25 rounded-xl hover:bg-amber-500/20 hover:border-amber-400/50 transition-all text-left disabled:opacity-50 cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(251,191,36,0.25)]">
              <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs font-bold text-amber-200">
              REPEAT 4 [ FD 2 RT 90 ]
            </span>
          </div>
          <span className="text-[11px] font-medium text-amber-300/80 whitespace-nowrap shrink-0">
            Sikl qosıw
          </span>
        </button>
      </div>

      {/* Deep Obsidian Code Editor */}
      <div className="flex-1 flex flex-col min-h-[230px] bg-[#050811]">
        <div className="px-4 py-2 bg-[#080D1B] border-b border-slate-800/90 flex items-center justify-between text-xs text-slate-400">
          <span className="font-medium text-slate-300">Programma kodı</span>
          <span className="font-mono tabular-nums text-slate-400">
            Ctrl + Enter — Isletiw
          </span>
        </div>

        <div className="relative flex flex-1 font-mono text-sm leading-6 overflow-hidden">
          <div
            aria-hidden="true"
            className="select-none py-3 px-2.5 bg-[#070B16] border-r border-slate-800/80 text-right text-xs leading-6 text-slate-600 tabular-nums min-w-[2.5rem]"
          >
            {Array.from({ length: lineCount }, (_, idx) => {
              const lineNum = idx + 1;
              const isErr = errorLine === lineNum;
              const isActive = activeLine === lineNum;
              return (
                <div
                  key={lineNum}
                  className={`px-1 rounded ${
                    isErr
                      ? 'bg-rose-500/25 text-rose-300 font-bold'
                      : isActive
                        ? 'bg-cyan-500/25 text-cyan-300 font-bold'
                        : ''
                  }`}
                >
                  {lineNum}
                </div>
              );
            })}
          </div>

          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="characters"
            autoComplete="off"
            aria-label="Robot buyrıqları redaktorı"
            placeholder={'Máselen:\nFD 5\nRT 90\nFD 3'}
            className="flex-1 w-full p-3 bg-[#050811] text-slate-100 placeholder:text-slate-600 resize-none focus:outline-none font-mono text-sm leading-6 min-h-[210px] caret-cyan-400"
          />
        </div>
      </div>

      {/* Execution Feedback Area */}
      {(errorMessage || isWon) && (
        <div className="p-3 bg-[#0B1120] border-t border-slate-800">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-xs leading-relaxed"
            >
              <AlertCircle
                className="w-4 h-4 text-rose-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <span className="font-bold text-rose-300">Qátelik: </span>
                {errorMessage}
              </div>
            </div>
          )}

          {isWon && !errorMessage && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-100"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-xs leading-relaxed">
                  <div className="font-bold text-emerald-200">
                    Ájayıp! Tapsırma tabıslı orınlandı!
                  </div>
                  <div className="text-emerald-300/80 mt-0.5 tabular-nums">
                    Buyrıqlar: {commandCount}
                    {optimalSteps !== undefined
                      ? ` · Optimal: ${optimalSteps}`
                      : ''}
                    {' · '}
                    Qádemler: {stepsExecuted}
                  </div>
                </div>
              </div>

              {hasNextLevel && onNextLevel && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 text-xs font-bold rounded-lg shadow-[0_0_16px_rgba(52,211,153,0.3)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Kelesi</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Playback & Speed Controls */}
      <div className="p-4 bg-[#0E1525] border-t border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {isRunning ? (
            <button
              type="button"
              onClick={onPause}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-sm font-bold rounded-xl shadow-[0_0_18px_rgba(251,191,36,0.25)] transition-all whitespace-nowrap cursor-pointer"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>Toqtatıw</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 hover:from-cyan-300 hover:to-indigo-300 text-slate-950 text-sm font-bold rounded-xl shadow-[0_0_22px_rgba(56,189,248,0.28)] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{isPaused ? 'Dawam etiw' : 'Isletiw'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onStep}
            disabled={isRunning}
            title="Bir buyrıqtı qádemlep orınlaw"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <StepForward className="w-4 h-4" aria-hidden="true" />
            <span>Qádemlep</span>
          </button>

          <button
            type="button"
            onClick={onResetBoard}
            title="Robotdı baslanǵısh orınǵa qaytarıw"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ResetIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Qaytarıw</span>
          </button>

          <button
            type="button"
            onClick={onClearCode}
            disabled={isRunning}
            title="Barlıq buyrıqlardı óshiriw"
            aria-label="Kodtı óshiriw"
            className="inline-flex items-center justify-center p-2.5 bg-slate-800 hover:bg-rose-500/20 hover:border-rose-500/40 hover:text-rose-300 border border-slate-700 text-slate-400 rounded-xl transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs text-slate-400">
            {isSandbox ? 'Erkin maydan (0–20) · Tezlik:' : 'Háreket tezligi:'}
          </span>
          <div className="flex items-center gap-1 p-1 bg-[#080D1B] border border-slate-800 rounded-lg">
            {(
              [
                { id: 'slow', label: 'Áste' },
                { id: 'normal', label: 'Ortasha' },
                { id: 'fast', label: 'Tez' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSpeedChange(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  speed === opt.id
                    ? 'bg-slate-800 text-cyan-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <p className="pt-2.5 border-t border-slate-800/80 text-xs font-medium leading-relaxed text-sky-400">
          Qanlikól rayonı 25-sanlı mekteptıń informatika hám informaciyalıq texnologiyalar páni oqıtıwshısı Valiev Raxat Polatbaevich
        </p>
      </div>
    </section>
  );
};
