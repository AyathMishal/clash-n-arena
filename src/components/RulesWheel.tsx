import { useState } from 'react';
import type { MoveItem } from '../types/game';
import { getMoveRelations, hslAccent, resolveOutcome } from '../game/rules';

interface RulesWheelProps {
  moves: MoveItem[];
  highlightedIndex?: number | null;
  compact?: boolean;
}

export function RulesWheel({ moves, highlightedIndex = null, compact = false }: RulesWheelProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activeIdx = hoveredIdx ?? highlightedIndex;
  const n = moves.length;
  const isOddValid = n >= 3 && n % 2 === 1;

  const size = compact ? 290 : 350;
  const cx = size / 2;
  const cy = size / 2;
  const radius = compact ? 102 : 126;
  const nodeR = n > 11 ? 14 : n > 7 ? 17 : 21;

  const points = moves.map((_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(n, 1);
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
      angle,
    };
  });

  // Build directed edges: source -> target means source BEATS target
  const edges: { from: number; to: number }[] = [];
  if (isOddValid) {
    // Cap rendered edges for huge N to keep diagram crisp (always show all edges when a node is active or N <= 11)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        if (resolveOutcome(i, j, n) === 'win') {
          if (n <= 11 || activeIdx === i || activeIdx === j) {
            edges.push({ from: i, to: j });
          }
        }
      }
    }
  }

  const activeRelations =
    isOddValid && activeIdx !== null && activeIdx < n
      ? getMoveRelations(moves, activeIdx)
      : null;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className={`w-full ${compact ? 'max-w-[290px]' : 'max-w-[350px]'} select-none overflow-visible`}
        aria-label="Nontransitive rules wheel"
      >
        <defs>
          <marker
            id="arrow-neutral"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(148, 163, 184, 0.45)" />
          </marker>
          <marker
            id="arrow-win"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
          <marker
            id="arrow-lose"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
          </marker>
        </defs>

        {/* Subtle ring guide */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.12)"
          strokeDasharray="4 6"
          strokeWidth="1.5"
        />

        {/* Edges */}
        {edges.map(({ from, to }) => {
          const p1 = points[from];
          const p2 = points[to];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const startX = p1.x + ux * (nodeR + 4);
          const startY = p1.y + uy * (nodeR + 4);
          const endX = p2.x - ux * (nodeR + 6);
          const endY = p2.y - uy * (nodeR + 6);

          const isWinEdge = activeIdx === from;
          const isLoseEdge = activeIdx === to;
          const isDimmed = activeIdx !== null && !isWinEdge && !isLoseEdge;

          // Slight inward curve for visual clarity on larger rings
          const midX = (startX + endX) / 2;
          const midY = (startY + endY) / 2;
          const pull = n === 3 ? 0 : 0.12;
          const ctrlX = midX + (cx - midX) * pull;
          const ctrlY = midY + (cy - midY) * pull;

          const stroke = isWinEdge
            ? '#34d399'
            : isLoseEdge
              ? '#fb7185'
              : 'rgba(148, 163, 184, 0.28)';

          const markerEnd = isWinEdge
            ? 'url(#arrow-win)'
            : isLoseEdge
              ? 'url(#arrow-lose)'
              : 'url(#arrow-neutral)';

          return (
            <path
              key={`${from}-${to}`}
              d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`}
              fill="none"
              stroke={stroke}
              strokeWidth={isWinEdge || isLoseEdge ? 2.4 : 1.25}
              opacity={isDimmed ? 0.18 : isWinEdge || isLoseEdge ? 0.98 : 0.72}
              markerEnd={markerEnd}
              className="transition-all duration-200"
            />
          );
        })}

        {/* Center label */}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          fill={isOddValid ? '#94a3b8' : '#fbbf24'}
          fontSize="11"
          fontWeight="600"
          className="font-mono uppercase tracking-widest"
        >
          {isOddValid ? `${n} MOVES` : 'INVALID N'}
        </text>
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          fill={isOddValid ? '#e2e8f0' : '#fcd34d'}
          fontSize="11"
          fontWeight="500"
        >
          {isOddValid ? `Each beats ${(n - 1) / 2}` : 'Need odd ≥ 3'}
        </text>

        {/* Nodes */}
        {moves.map((move, i) => {
          const p = points[i];
          const isActive = activeIdx === i;
          const isBeatenByActive =
            isOddValid && activeIdx !== null && activeIdx !== i && resolveOutcome(activeIdx, i, n) === 'win';
          const beatsActive =
            isOddValid && activeIdx !== null && activeIdx !== i && resolveOutcome(activeIdx, i, n) === 'lose';

          const ringColor = isActive
            ? hslAccent(move.hue, 1)
            : isBeatenByActive
              ? '#34d399'
              : beatsActive
                ? '#fb7185'
                : hslAccent(move.hue, 0.75);

          const labelR = radius + nodeR + (n > 11 ? 16 : 20);
          const lx = cx + labelR * Math.cos(p.angle);
          const ly = cy + labelR * Math.sin(p.angle);
          const shortName = move.name.trim() || `#${i + 1}`;
          const displayLabel = shortName.length > 10 ? `${shortName.slice(0, 9)}…` : shortName;

          return (
            <g
              key={move.id}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? nodeR + 4 : nodeR}
                fill="#0f172a"
                stroke={ringColor}
                strokeWidth={isActive ? 3 : 2}
                className="transition-all duration-200"
              />
              <text
                x={p.x}
                y={p.y + 4.5}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize={n > 11 ? 10 : 12}
                fontWeight="700"
                className="font-mono"
              >
                {i + 1}
              </text>
              {n <= 15 && (
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  fill={isActive ? '#ffffff' : isBeatenByActive ? '#6ee7b7' : beatsActive ? '#fda4af' : '#cbd5e1'}
                  fontSize="11"
                  fontWeight={isActive ? '700' : '600'}
                >
                  {displayLabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Dynamic hover legend */}
      <div className="mt-2 min-h-[44px] w-full text-center text-xs">
        {activeRelations && activeIdx !== null ? (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-700/60 bg-slate-900/70 px-3 py-2">
            <span className="font-semibold text-white">{moves[activeIdx].name}:</span>
            <span className="text-emerald-300">
              beats {activeRelations.beats.map((m) => m.name).join(', ')}
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-rose-300">
              loses to {activeRelations.losesTo.map((m) => m.name).join(', ')}
            </span>
          </div>
        ) : (
          <p className="text-slate-400">
            Hover any node to trace its arrows.{' '}
            <span className="text-emerald-400">Green</span> = wins,{' '}
            <span className="text-rose-400">Red</span> = loses.
          </p>
        )}
      </div>
    </div>
  );
}
