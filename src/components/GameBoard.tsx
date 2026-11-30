import React, { useEffect, useState } from 'react';
import { Check, Flag, Star, Ban } from 'lucide-react';
import {
  ChapterInfo,
  ExecutionStatus,
  LevelConfig,
  PathSegment,
  PlaybackSpeed,
  Point,
  RobotPose,
} from '../types/game';
import { getHeadingLabel, pointsEqual } from '../utils/logoParser';
import { CHAPTERS, SANDBOX_PRESETS } from '../data/levels';

interface GameBoardProps {
  mode: 'levels' | 'sandbox';
  levels: LevelConfig[];
  currentLevel: LevelConfig;
  completedLevelIds: number[];
  onSelectLevel: (levelId: number) => void;
  onLoadSandboxPreset: (code: string) => void;
  robotPose: RobotPose;
  walkPhase: number;
  pathSegments: PathSegment[];
  collectedCheckpoints: Point[];
  status: ExecutionStatus;
  speed: PlaybackSpeed;
  commandCount: number;
  penDown: boolean;
}

const CHAPTER_STYLES: Record<
  ChapterInfo['accent'],
  { activeTab: string; badgeText: string; activeLevel: string }
> = {
  sky: {
    activeTab: 'bg-sky-500/20 text-sky-200 border-sky-400/60',
    badgeText: 'text-cyan-400',
    activeLevel:
      'bg-gradient-to-br from-cyan-400 to-sky-500 border-cyan-300 text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.35)]',
  },
  emerald: {
    activeTab: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60',
    badgeText: 'text-emerald-400',
    activeLevel:
      'bg-gradient-to-br from-emerald-400 to-teal-500 border-emerald-300 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.35)]',
  },
  indigo: {
    activeTab: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/60',
    badgeText: 'text-indigo-400',
    activeLevel:
      'bg-gradient-to-br from-indigo-400 to-violet-500 border-indigo-300 text-slate-950 shadow-[0_0_12px_rgba(129,140,248,0.35)]',
  },
  amber: {
    activeTab: 'bg-amber-500/20 text-amber-200 border-amber-400/60',
    badgeText: 'text-amber-400',
    activeLevel:
      'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-300 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.35)]',
  },
  rose: {
    activeTab: 'bg-rose-500/20 text-rose-200 border-rose-400/60',
    badgeText: 'text-rose-400',
    activeLevel:
      'bg-gradient-to-br from-rose-400 to-pink-500 border-rose-300 text-slate-950 shadow-[0_0_12px_rgba(251,113,133,0.35)]',
  },
};

export const GameBoard: React.FC<GameBoardProps> = ({
  mode,
  levels,
  currentLevel,
  completedLevelIds,
  onSelectLevel,
  onLoadSandboxPreset,
  robotPose,
  walkPhase,
  pathSegments,
  collectedCheckpoints,
  status,
  speed,
  commandCount,
  penDown,
}) => {
  const isSandbox = mode === 'sandbox';
  const [selectedChapterId, setSelectedChapterId] = useState<number>(
    currentLevel.chapterId
  );

  useEffect(() => {
    setSelectedChapterId(currentLevel.chapterId);
  }, [currentLevel.chapterId]);

  // Sandbox uses 0..20 grid with smaller unit scale and larger canvas; Levels use 0..10
  const gridMax = isSandbox ? 20 : 10;
  const cellSize = isSandbox ? 24 : 44;
  const padding = isSandbox ? 38 : 42;
  const svgSize = padding * 2 + gridMax * cellSize;
  const robotScale = isSandbox ? 0.62 : 0.92;

  const isActivelyWalking =
    (status === 'running' || status === 'paused') && walkPhase > 0;
  const strideSign = !isActivelyWalking
    ? 0
    : walkPhase % 2 === 1
      ? 1
      : -1;
  const leftFootY = -5 * strideSign;
  const rightFootY = 5 * strideSign;
  const leftArmY = 3 * strideSign;
  const rightArmY = -3 * strideSign;
  const torsoTilt = 3.5 * strideSign;

  const toSvgX = (x: number) => padding + x * cellSize;
  const toSvgY = (y: number) => padding + (gridMax - y) * cellSize;

  const activeChapter =
    CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0];
  const chapterLevels = levels.filter((l) => l.chapterId === activeChapter.id);
  const currentChapterStyle =
    CHAPTER_STYLES[
      CHAPTERS.find((c) => c.id === currentLevel.chapterId)?.accent ?? 'sky'
    ];
  const viewedChapterStyle = CHAPTER_STYLES[activeChapter.accent];

  const transitionMs =
    speed === 'slow' ? 320 : speed === 'normal' ? 175 : 75;

  const robotSvgX = toSvgX(robotPose.x);
  const robotSvgY = toSvgY(robotPose.y);

  const isCheckpointCollected = (cp: Point) =>
    collectedCheckpoints.some((c) => pointsEqual(c, cp));

  const progressPct = Math.round((completedLevelIds.length / levels.length) * 100);

  return (
    <section
      aria-label="Oyın maydanı"
      className="bg-[#0E1525] border border-slate-800/90 rounded-2xl shadow-[0_16px_48px_rgba(2,6,23,0.55)] flex flex-col overflow-hidden"
    >
      {/* Top Stage Header */}
      <div className="px-5 py-4 border-b border-slate-800 space-y-3 bg-gradient-to-r from-[#11192E] via-[#0E1525] to-[#141A33]">
        {!isSandbox ? (
          <>
            {/* Overall Progress Bar */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 h-2 bg-slate-800/90 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="text-xs font-semibold text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                Progress: {completedLevelIds.length} / {levels.length}
              </div>
            </div>

            {/* 5 Chapters Selector */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Bólimler"
            >
              {CHAPTERS.map((chap) => {
                const isChapActive = chap.id === activeChapter.id;
                const chapDone = levels.filter(
                  (l) =>
                    l.chapterId === chap.id && completedLevelIds.includes(l.id)
                ).length;
                const style = CHAPTER_STYLES[chap.accent];
                return (
                  <button
                    key={chap.id}
                    type="button"
                    role="tab"
                    aria-selected={isChapActive}
                    onClick={() => setSelectedChapterId(chap.id)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isChapActive
                        ? style.activeTab
                        : 'bg-[#090E1B] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <span>
                      {chap.range[0]}–{chap.range[1]}: {chap.title}
                    </span>
                    <span
                      className={`ml-1.5 font-mono tabular-nums ${
                        isChapActive ? 'opacity-90' : 'text-slate-500'
                      }`}
                    >
                      ({chapDone}/10)
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 10 Levels inside Selected Chapter */}
            <div
              className="grid grid-cols-5 sm:grid-cols-10 gap-1.5"
              role="tablist"
              aria-label="Tapsırmalar dizimi"
            >
              {chapterLevels.map((lvl) => {
                const isActive = lvl.id === currentLevel.id;
                const isDone = completedLevelIds.includes(lvl.id);
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectLevel(lvl.id)}
                    className={`inline-flex items-center justify-center gap-1 py-1.5 px-1 text-xs font-mono font-bold rounded-lg border transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? viewedChapterStyle.activeLevel
                        : isDone
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                          : 'bg-[#090E1B] border-slate-800 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <span>{lvl.id}</span>
                    {isDone && (
                      <Check
                        className={`w-3 h-3 ${isActive ? 'text-slate-950' : 'text-emerald-400'}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Current Level Title & Objective */}
            <div className="pt-1">
              <div
                className={`text-xs font-semibold ${currentChapterStyle.badgeText}`}
              >
                {currentLevel.id}-tapsırma · {currentLevel.subtitle}
              </div>
              <h1 className="font-display text-lg font-bold text-white text-balance mt-0.5">
                {currentLevel.title}
              </h1>
              <p className="text-sm text-slate-300 mt-0.5">
                {currentLevel.objective}
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-lg font-bold text-white">
                Erkin oyın maydanı (0–20)
              </h1>
              <p className="text-sm text-slate-300 mt-0.5">
                Keńeytilgen 20×20 koordinata torında qálegen geometriyalıq figuralar sızıń.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400 mr-1">Úlgiler:</span>
              {SANDBOX_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onLoadSandboxPreset(preset.code)}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Unboxed Tabular Live Telemetry Strip */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 tabular-nums">
          <span>
            Orını:{' '}
            <strong className="font-mono text-cyan-300">
              ({Math.round(robotPose.x * 10) / 10},{' '}
              {Math.round(robotPose.y * 10) / 10})
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>
            Baǵıtı:{' '}
            <strong className="font-mono text-slate-100">
              {getHeadingLabel(robotPose.angle)}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span>
            Buyrıqlar:{' '}
            <strong className="font-mono text-slate-100">{commandCount}</strong>
            {!isSandbox && ` / Optimal: ${currentLevel.optimalSteps}`}
          </span>
          {isSandbox && (
            <>
              <span aria-hidden="true" className="text-slate-700">
                ·
              </span>
              <span>
                Maydan:{' '}
                <strong className="font-mono text-indigo-300">0–20</strong>
              </span>
              <span aria-hidden="true" className="text-slate-700">
                ·
              </span>
              <span>
                Qálem:{' '}
                <strong className="font-mono text-slate-100">
                  {penDown ? 'Túsirilgen (PD)' : 'Kóterilgen (PU)'}
                </strong>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main SVG Coordinate Grid Stage */}
      <div className="flex-1 p-4 sm:p-5 bg-[radial-gradient(circle_at_top,#131D38_0%,#080D1B_75%)] flex flex-col items-center justify-center">
        <div
          className={`w-full bg-[#090F1E] border border-slate-800 rounded-2xl p-2.5 shadow-[inset_0_0_40px_rgba(56,189,248,0.04)] ${
            isSandbox ? 'max-w-[660px]' : 'max-w-[540px]'
          }`}
        >
          <svg
            viewBox={`0 0 ${svgSize} ${svgSize}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Robot háreketleniw koordinata maydanı"
          >
            <defs>
              <linearGradient id="board-bg-ai" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#080E1C" />
                <stop offset="100%" stopColor="#0C1428" />
              </linearGradient>
              <linearGradient id="robot-chassis" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
              <marker
                id="path-arrow-ai"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#F43F5E" />
              </marker>
              <marker
                id="path-arrow-back-ai"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#FB923C" />
              </marker>
            </defs>

            {/* Grid Background */}
            <rect
              x={padding}
              y={padding}
              width={gridMax * cellSize}
              height={gridMax * cellSize}
              fill="url(#board-bg-ai)"
              rx={4}
            />

            {/* Grid Lines & Axis Labels */}
            {Array.from({ length: gridMax + 1 }, (_, i) => {
              const posX = toSvgX(i);
              const posY = toSvgY(i);
              const isEdge = i === 0 || i === gridMax;
              const isMajor = isSandbox ? i % 5 === 0 : i === 5;
              return (
                <g key={i}>
                  <line
                    x1={posX}
                    y1={padding}
                    x2={posX}
                    y2={padding + gridMax * cellSize}
                    stroke={
                      isEdge ? '#475569' : isMajor ? '#334155' : '#1A243D'
                    }
                    strokeWidth={isEdge ? 1.6 : isMajor ? 1.15 : 0.85}
                  />
                  <line
                    x1={padding}
                    y1={posY}
                    x2={padding + gridMax * cellSize}
                    y2={posY}
                    stroke={
                      isEdge ? '#475569' : isMajor ? '#334155' : '#1A243D'
                    }
                    strokeWidth={isEdge ? 1.6 : isMajor ? 1.15 : 0.85}
                  />
                  <text
                    x={posX}
                    y={padding + gridMax * cellSize + (isSandbox ? 16 : 20)}
                    textAnchor="middle"
                    className={`${
                      isMajor || isEdge ? 'fill-cyan-300/90' : 'fill-slate-500'
                    } ${
                      isSandbox ? 'text-[9.5px]' : 'text-[11px]'
                    } font-mono font-semibold tabular-nums`}
                  >
                    {i}
                  </text>
                  <text
                    x={padding - (isSandbox ? 10 : 14)}
                    y={posY + 3.5}
                    textAnchor="end"
                    className={`${
                      isMajor || isEdge ? 'fill-cyan-300/90' : 'fill-slate-500'
                    } ${
                      isSandbox ? 'text-[9.5px]' : 'text-[11px]'
                    } font-mono font-semibold tabular-nums`}
                  >
                    {i}
                  </text>
                </g>
              );
            })}

            {/* Axis Titles */}
            <text
              x={padding + (gridMax * cellSize) / 2}
              y={svgSize - 5}
              textAnchor="middle"
              className="fill-slate-500 text-[10px] font-mono font-medium"
            >
              X oqı
            </text>
            <text
              x={11}
              y={padding + (gridMax * cellSize) / 2}
              textAnchor="middle"
              transform={`rotate(-90, 11, ${padding + (gridMax * cellSize) / 2})`}
              className="fill-slate-500 text-[10px] font-mono font-medium"
            >
              Y oqı
            </text>

            {/* Start Point Marker */}
            <circle
              cx={toSvgX(isSandbox ? 10 : currentLevel.start.x)}
              cy={toSvgY(isSandbox ? 10 : currentLevel.start.y)}
              r={isSandbox ? 4.5 : 6}
              fill="#0E172A"
              stroke="#38BDF8"
              strokeWidth={1.5}
            />

            {/* Obstacles (Modern AI Cyber-Barrier Tiles) */}
            {!isSandbox &&
              currentLevel.obstacles.map((obs, idx) => {
                const cx = toSvgX(obs.x);
                const cy = toSvgY(obs.y);
                return (
                  <g
                    key={`obs-${idx}`}
                    transform={`translate(${cx}, ${cy})`}
                    aria-label={`Tosıq (${obs.x}, ${obs.y})`}
                  >
                    <rect
                      x={-15}
                      y={-15}
                      width={30}
                      height={30}
                      rx={8}
                      fill="#1E293B"
                      stroke="#475569"
                      strokeWidth={1.2}
                    />
                    <rect
                      x={-11}
                      y={-11}
                      width={22}
                      height={22}
                      rx={5}
                      fill="#0F172A"
                    />
                    <path
                      d="M -6 -6 L 6 6 M 6 -6 L -6 6"
                      stroke="#FB7185"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

            {/* Checkpoints (Luminous Stars) */}
            {!isSandbox &&
              currentLevel.checkpoints.map((cp, idx) => {
                const cx = toSvgX(cp.x);
                const cy = toSvgY(cp.y);
                const collected = isCheckpointCollected(cp);
                return (
                  <g
                    key={`cp-${idx}`}
                    transform={`translate(${cx}, ${cy})`}
                    aria-label={`Juldızsha (${cp.x}, ${cp.y})`}
                  >
                    <circle
                      r={15}
                      fill={collected ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.18)'}
                      stroke={collected ? '#34D399' : '#FBBF24'}
                      strokeWidth={1.75}
                    />
                    <polygon
                      points="0,-9 2.6,-3 9,-2.4 4.2,1.9 5.6,8.2 0,4.8 -5.6,8.2 -4.2,1.9 -9,-2.4 -2.6,-3"
                      fill={collected ? '#34D399' : '#FBBF24'}
                    />
                  </g>
                );
              })}

            {/* Target Goal Flag */}
            {!isSandbox && (
              <g
                transform={`translate(${toSvgX(currentLevel.target.x)}, ${toSvgY(currentLevel.target.y)})`}
                aria-label={`Bayraqsha (${currentLevel.target.x}, ${currentLevel.target.y})`}
              >
                <circle
                  r={18}
                  fill={
                    status === 'won'
                      ? 'rgba(16,185,129,0.28)'
                      : 'rgba(16,185,129,0.14)'
                  }
                  stroke="#34D399"
                  strokeWidth={2}
                  strokeDasharray={status === 'won' ? 'none' : '4 3'}
                />
                <line
                  x1={-5}
                  y1={9}
                  x2={-5}
                  y2={-9}
                  stroke="#A7F3D0"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
                <polygon points="-4,-9 10,-4 -4,1.5" fill="#34D399" />
              </g>
            )}

            {/* Robot Path Segments */}
            {pathSegments.map((seg, idx) => {
              if (!seg.penDown) return null;
              const x1 = toSvgX(seg.from.x);
              const y1 = toSvgY(seg.from.y);
              const x2 = toSvgX(seg.to.x);
              const y2 = toSvgY(seg.to.y);
              const isLast = idx === pathSegments.length - 1;
              return (
                <line
                  key={`seg-${idx}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={seg.isBackward ? '#FB923C' : '#F43F5E'}
                  strokeWidth={isSandbox ? 2.3 : 3.2}
                  strokeLinecap="round"
                  strokeDasharray={seg.isBackward ? '5 4' : undefined}
                  markerEnd={
                    isLast
                      ? seg.isBackward
                        ? 'url(#path-arrow-back-ai)'
                        : 'url(#path-arrow-ai)'
                      : undefined
                  }
                />
              );
            })}

            {/* Little Stepping/Walking AI Robot */}
            <g
              style={{
                transform: `translate(${robotSvgX}px, ${robotSvgY}px) rotate(${robotPose.angle}deg) scale(${robotScale})`,
                transition: `transform ${transitionMs}ms cubic-bezier(0.16, 1, 0.3, 1)`,
              }}
            >
              {/* Forward Laser Direction Ray */}
              <line
                x1={0}
                y1={-16}
                x2={0}
                y2={-33}
                stroke="#38BDF8"
                strokeWidth={1.6}
                strokeDasharray="3 3"
                opacity={0.7}
              />

              {/* Articulated Walking Sub-Assembly */}
              <g
                style={{
                  transform: `rotate(${torsoTilt}deg)`,
                  transition: `transform ${Math.round(transitionMs * 0.8)}ms ease-out`,
                }}
              >
                {/* Left Foot / Boot */}
                <g
                  style={{
                    transform: `translateY(${leftFootY}px)`,
                    transition: `transform ${Math.round(transitionMs * 0.8)}ms ease-out`,
                  }}
                >
                  <rect
                    x={-9}
                    y={-5}
                    width={6.5}
                    height={12}
                    rx={3}
                    fill="#1E293B"
                    stroke="#38BDF8"
                    strokeWidth={1.3}
                  />
                  <rect
                    x={-8}
                    y={-4.5}
                    width={4.5}
                    height={3}
                    rx={1.5}
                    fill="#38BDF8"
                  />
                </g>

                {/* Right Foot / Boot */}
                <g
                  style={{
                    transform: `translateY(${rightFootY}px)`,
                    transition: `transform ${Math.round(transitionMs * 0.8)}ms ease-out`,
                  }}
                >
                  <rect
                    x={2.5}
                    y={-5}
                    width={6.5}
                    height={12}
                    rx={3}
                    fill="#1E293B"
                    stroke="#38BDF8"
                    strokeWidth={1.3}
                  />
                  <rect
                    x={3.5}
                    y={-4.5}
                    width={4.5}
                    height={3}
                    rx={1.5}
                    fill="#38BDF8"
                  />
                </g>

                {/* Left Arm */}
                <rect
                  x={-14.5}
                  y={-5}
                  width={4.5}
                  height={10.5}
                  rx={2.2}
                  fill="#94A3B8"
                  stroke="#0F172A"
                  strokeWidth={1}
                  style={{
                    transform: `translateY(${leftArmY}px)`,
                    transition: `transform ${Math.round(transitionMs * 0.8)}ms ease-out`,
                  }}
                />

                {/* Right Arm */}
                <rect
                  x={10}
                  y={-5}
                  width={4.5}
                  height={10.5}
                  rx={2.2}
                  fill="#94A3B8"
                  stroke="#0F172A"
                  strokeWidth={1}
                  style={{
                    transform: `translateY(${rightArmY}px)`,
                    transition: `transform ${Math.round(transitionMs * 0.8)}ms ease-out`,
                  }}
                />

                {/* Robot Torso / Shoulders */}
                <rect
                  x={-10.5}
                  y={-7.5}
                  width={21}
                  height={15}
                  rx={5.5}
                  fill="url(#robot-chassis)"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />

                {/* Robot Head & Forward Visor */}
                <rect
                  x={-8}
                  y={-14}
                  width={16}
                  height={12}
                  rx={5}
                  fill="#0F172A"
                  stroke="#E0F2FE"
                  strokeWidth={1.5}
                />
                {/* Forward Glowing Visor */}
                <rect
                  x={-6}
                  y={-12.5}
                  width={12}
                  height={5.5}
                  rx={2.5}
                  fill={
                    status === 'won'
                      ? '#34D399'
                      : status === 'error'
                        ? '#FB7185'
                        : '#38BDF8'
                  }
                />
                {/* Twin Eyes */}
                <circle cx={-2.5} cy={-9.8} r={1.2} fill="#0F172A" />
                <circle cx={2.5} cy={-9.8} r={1.2} fill="#0F172A" />
                {/* Side Antennae */}
                <circle cx={-9.5} cy={-8} r={1.8} fill="#38BDF8" />
                <circle cx={9.5} cy={-8} r={1.8} fill="#38BDF8" />
                {/* Backpack Core */}
                <circle
                  cx={0}
                  cy={3}
                  r={2.8}
                  fill={
                    status === 'won'
                      ? '#34D399'
                      : status === 'error'
                        ? '#FB7185'
                        : '#0F172A'
                  }
                />
              </g>
            </g>
          </svg>
        </div>

        {/* Compact Legend Below Grid */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 inline-block rounded bg-sky-400 border border-white" />
            <span>Robot</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-1 rounded bg-rose-500 inline-block" />
            <span>Aldınǵa jol (FD)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-orange-400 inline-block" />
            <span>Artqa jol (BK)</span>
          </span>
          {!isSandbox && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Maqset</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                <span>Juldızsha</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Ban className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
                <span>Tosıq</span>
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
