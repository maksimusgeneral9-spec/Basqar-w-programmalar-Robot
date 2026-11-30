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
  pathSegments: PathSegment[];
  collectedCheckpoints: Point[];
  status: ExecutionStatus;
  speed: PlaybackSpeed;
  commandCount: number;
  penDown: boolean;
}

const GRID_MAX = 10;
const CELL_SIZE = 44;
const PADDING = 42;
const SVG_SIZE = PADDING * 2 + GRID_MAX * CELL_SIZE;

function toSvgX(x: number): number {
  return PADDING + x * CELL_SIZE;
}

function toSvgY(y: number): number {
  return PADDING + (GRID_MAX - y) * CELL_SIZE;
}

const CHAPTER_STYLES: Record<
  ChapterInfo['accent'],
  { activeTab: string; badgeText: string; activeLevel: string }
> = {
  sky: {
    activeTab: 'bg-sky-600 text-white border-sky-600 shadow-xs',
    badgeText: 'text-sky-700',
    activeLevel: 'bg-sky-600 border-sky-600 text-white shadow-xs',
  },
  emerald: {
    activeTab: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
    badgeText: 'text-emerald-700',
    activeLevel: 'bg-emerald-600 border-emerald-600 text-white shadow-xs',
  },
  indigo: {
    activeTab: 'bg-indigo-600 text-white border-indigo-600 shadow-xs',
    badgeText: 'text-indigo-700',
    activeLevel: 'bg-indigo-600 border-indigo-600 text-white shadow-xs',
  },
  amber: {
    activeTab: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    badgeText: 'text-amber-700',
    activeLevel: 'bg-amber-500 border-amber-500 text-white shadow-xs',
  },
  rose: {
    activeTab: 'bg-rose-600 text-white border-rose-600 shadow-xs',
    badgeText: 'text-rose-700',
    activeLevel: 'bg-rose-600 border-rose-600 text-white shadow-xs',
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

  // Sync viewed chapter when advancing/selecting a level
  useEffect(() => {
    setSelectedChapterId(currentLevel.chapterId);
  }, [currentLevel.chapterId]);

  const activeChapter =
    CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0];
  const chapterLevels = levels.filter((l) => l.chapterId === activeChapter.id);
  const currentChapterStyle =
    CHAPTER_STYLES[
      CHAPTERS.find((c) => c.id === currentLevel.chapterId)?.accent ?? 'sky'
    ];
  const viewedChapterStyle = CHAPTER_STYLES[activeChapter.accent];

  const transitionMs =
    speed === 'slow' ? 520 : speed === 'normal' ? 280 : 120;

  const robotSvgX = toSvgX(robotPose.x);
  const robotSvgY = toSvgY(robotPose.y);

  const isCheckpointCollected = (cp: Point) =>
    collectedCheckpoints.some((c) => pointsEqual(c, cp));

  const progressPct = Math.round((completedLevelIds.length / levels.length) * 100);

  return (
    <section
      aria-label="Oyın maydanı"
      className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_8px_30px_rgb(15,23,42,0.05)] flex flex-col overflow-hidden"
    >
      {/* Top Stage Header */}
      <div className="px-5 py-4 border-b border-slate-200/80 space-y-3 bg-gradient-to-b from-slate-50/70 to-white">
        {!isSandbox ? (
          <>
            {/* Overall Progress Bar across 50 levels */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap shrink-0">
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
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      {chap.range[0]}–{chap.range[1]}: {chap.title}
                    </span>
                    <span
                      className={`ml-1.5 font-mono tabular-nums ${
                        isChapActive ? 'opacity-90' : 'text-slate-400'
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
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{lvl.id}</span>
                    {isDone && (
                      <Check
                        className={`w-3 h-3 ${isActive ? 'text-white' : 'text-emerald-600'}`}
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
              <h1 className="font-display text-lg font-bold text-slate-900 text-balance mt-0.5">
                {currentLevel.title}
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">
                {currentLevel.objective}
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900">
                Erkin oyın maydanı
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">
                Qálegen buyrıqlardı sınap kóriń hám geometriyalıq figuralar sızıń.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1">Úlgiler:</span>
              {SANDBOX_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onLoadSandboxPreset(preset.code)}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Unboxed Tabular Live Telemetry Strip */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
          <span>
            Orını:{' '}
            <strong className="font-mono text-slate-900">
              ({Math.round(robotPose.x * 10) / 10},{' '}
              {Math.round(robotPose.y * 10) / 10})
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            Baǵıtı:{' '}
            <strong className="font-mono text-slate-900">
              {getHeadingLabel(robotPose.angle)}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            Buyrıqlar:{' '}
            <strong className="font-mono text-slate-900">{commandCount}</strong>
            {!isSandbox && ` / Optimal: ${currentLevel.optimalSteps}`}
          </span>
          {isSandbox && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>
                Qálem:{' '}
                <strong className="font-mono text-slate-900">
                  {penDown ? 'Túsirilgen (PD)' : 'Kóterilgen (PU)'}
                </strong>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main SVG Coordinate Grid Stage */}
      <div className="flex-1 p-4 sm:p-6 bg-gradient-to-br from-sky-50/70 via-slate-50/40 to-indigo-50/70 flex flex-col items-center justify-center">
        <div className="w-full max-w-[530px] bg-white border border-indigo-100 rounded-2xl p-2.5 shadow-sm">
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Robot háreketleniw koordinata maydanı"
          >
            <defs>
              <linearGradient id="board-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#F8FAFF" />
              </linearGradient>
              <linearGradient id="robot-body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
              <marker
                id="path-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EF4444" />
              </marker>
              <marker
                id="path-arrow-back"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#F97316" />
              </marker>
            </defs>

            {/* Grid Background */}
            <rect
              x={PADDING}
              y={PADDING}
              width={GRID_MAX * CELL_SIZE}
              height={GRID_MAX * CELL_SIZE}
              fill="url(#board-bg)"
              rx={4}
            />

            {/* Grid Lines & Axis Labels */}
            {Array.from({ length: GRID_MAX + 1 }, (_, i) => {
              const posX = toSvgX(i);
              const posY = toSvgY(i);
              const isEdge = i === 0 || i === GRID_MAX;
              const isMid = i === 5;
              return (
                <g key={i}>
                  <line
                    x1={posX}
                    y1={PADDING}
                    x2={posX}
                    y2={PADDING + GRID_MAX * CELL_SIZE}
                    stroke={isEdge ? '#64748B' : isMid ? '#94A3B8' : '#E2E8F0'}
                    strokeWidth={isEdge ? 1.75 : isMid ? 1.2 : 1}
                  />
                  <line
                    x1={PADDING}
                    y1={posY}
                    x2={PADDING + GRID_MAX * CELL_SIZE}
                    y2={posY}
                    stroke={isEdge ? '#64748B' : isMid ? '#94A3B8' : '#E2E8F0'}
                    strokeWidth={isEdge ? 1.75 : isMid ? 1.2 : 1}
                  />
                  <text
                    x={posX}
                    y={PADDING + GRID_MAX * CELL_SIZE + 20}
                    textAnchor="middle"
                    className="fill-indigo-500/80 text-[11px] font-mono font-semibold tabular-nums"
                  >
                    {i}
                  </text>
                  <text
                    x={PADDING - 14}
                    y={posY + 4}
                    textAnchor="end"
                    className="fill-indigo-500/80 text-[11px] font-mono font-semibold tabular-nums"
                  >
                    {i}
                  </text>
                </g>
              );
            })}

            {/* Axis Titles */}
            <text
              x={PADDING + (GRID_MAX * CELL_SIZE) / 2}
              y={SVG_SIZE - 5}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-mono font-medium"
            >
              X oqı
            </text>
            <text
              x={12}
              y={PADDING + (GRID_MAX * CELL_SIZE) / 2}
              textAnchor="middle"
              transform={`rotate(-90, 12, ${PADDING + (GRID_MAX * CELL_SIZE) / 2})`}
              className="fill-slate-400 text-[10px] font-mono font-medium"
            >
              Y oqı
            </text>

            {/* Start Point Marker */}
            <circle
              cx={toSvgX(isSandbox ? 5 : currentLevel.start.x)}
              cy={toSvgY(isSandbox ? 5 : currentLevel.start.y)}
              r={6}
              fill="#E0F2FE"
              stroke="#0284C7"
              strokeWidth={1.5}
            />

            {/* Obstacles (Modern Beveled Barrier Tiles) */}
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
                      stroke="#334155"
                      strokeWidth={1.5}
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

            {/* Checkpoints (Glowing Golden Stars) */}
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
                      fill={collected ? '#D1FAE5' : '#FEF3C7'}
                      stroke={collected ? '#10B981' : '#F59E0B'}
                      strokeWidth={1.75}
                    />
                    <polygon
                      points="0,-9 2.6,-3 9,-2.4 4.2,1.9 5.6,8.2 0,4.8 -5.6,8.2 -4.2,1.9 -9,-2.4 -2.6,-3"
                      fill={collected ? '#10B981' : '#F59E0B'}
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
                  fill={status === 'won' ? '#A7F3D0' : '#ECFDF5'}
                  stroke={status === 'won' ? '#059669' : '#10B981'}
                  strokeWidth={2.2}
                  strokeDasharray={status === 'won' ? 'none' : '4 3'}
                />
                <line
                  x1={-5}
                  y1={9}
                  x2={-5}
                  y2={-9}
                  stroke="#065F46"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                />
                <polygon points="-4,-9 10,-4 -4,1.5" fill="#10B981" />
              </g>
            )}

            {/* Robot Path Segments (Vivid Red / Orange Trail) */}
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
                  stroke={seg.isBackward ? '#F97316' : '#EF4444'}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  strokeDasharray={seg.isBackward ? '6 4' : undefined}
                  markerEnd={
                    isLast
                      ? seg.isBackward
                        ? 'url(#path-arrow-back)'
                        : 'url(#path-arrow)'
                      : undefined
                  }
                />
              );
            })}

            {/* Modern Stylized Triangle Robot */}
            <g
              style={{
                transform: `translate(${robotSvgX}px, ${robotSvgY}px) rotate(${robotPose.angle}deg)`,
                transition: `transform ${transitionMs}ms cubic-bezier(0.16, 1, 0.3, 1)`,
              }}
            >
              {/* Direction Ray */}
              <line
                x1={0}
                y1={-17}
                x2={0}
                y2={-32}
                stroke="#0284C7"
                strokeWidth={1.75}
                strokeDasharray="3 3"
                opacity={0.7}
              />
              {/* Thruster Glow */}
              <polygon
                points="-6,13 6,13 0,18"
                fill="#38BDF8"
                opacity={status === 'running' ? 0.9 : 0.35}
              />
              {/* Triangle Robot Chassis */}
              <polygon
                points="0,-18 14,13 -14,13"
                fill="url(#robot-body)"
                stroke={status === 'error' ? '#E11D48' : '#0F172A'}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {/* Visor / Sensor Core */}
              <polygon
                points="0,-10 5,4 -5,4"
                fill={
                  status === 'won'
                    ? '#10B981'
                    : status === 'error'
                      ? '#F43F5E'
                      : '#0284C7'
                }
              />
            </g>
          </svg>
        </div>

        {/* Compact Legend Below Grid */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 inline-block border-2 border-slate-900 bg-sky-100 rotate-45" />
            <span>Robot</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-1 rounded bg-red-500 inline-block" />
            <span>Aldınǵa jol (FD)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-orange-500 inline-block" />
            <span>Artqa jol (BK)</span>
          </span>
          {!isSandbox && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Maqset</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                <span>Juldızsha</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Ban className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                <span>Tosıq</span>
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
