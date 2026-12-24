import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  Lock,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import type { MoveItem, RoundCommitment, RoundResult } from '../types/game';
import { getMoveRelations, hslAccent } from '../game/rules';
import { MoveIcon } from './MoveIcon';
import { HmacVerifier } from './HmacVerifier';
import { RulesWheel } from './RulesWheel';

interface ArenaViewProps {
  moves: MoveItem[];
  commitment: RoundCommitment | null;
  result: RoundResult | null;
  isRevealing: boolean;
  onSelectMove: (index: number) => void;
  onNextRound: () => void;
  onOpenSettings: () => void;
  onOpenOracle: () => void;
}

export function ArenaView({
  moves,
  commitment,
  result,
  isRevealing,
  onSelectMove,
  onNextRound,
  onOpenSettings,
  onOpenOracle,
}: ArenaViewProps) {
  const [hoveredMoveIdx, setHoveredMoveIdx] = useState<number | null>(null);
  const [showVerifier, setShowVerifier] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [copiedHmac, setCopiedHmac] = useState(false);

  const activeCommitment = result ? result.commitment : commitment;
  const half = (moves.length - 1) / 2;

  const copyHmac = async () => {
    if (!activeCommitment) return;
    try {
      await navigator.clipboard.writeText(activeCommitment.hmacHex);
      setCopiedHmac(true);
      setTimeout(() => setCopiedHmac(false), 1500);
    } catch {
      // Ignore
    }
  };

  const outcomeStyles =
    result?.outcome === 'win'
      ? {
          badge: 'VICTORY!',
          sub: `${result.playerMove.name} defeats ${result.commitment.computerMove.name}`,
          border: 'border-emerald-400/50',
          bg: 'from-emerald-500/20 via-slate-900/90 to-cyan-500/10',
          text: 'text-emerald-300',
          glow: 'shadow-emerald-500/25',
        }
      : result?.outcome === 'lose'
        ? {
            badge: 'DEFEAT',
            sub: `${result.commitment.computerMove.name} defeats ${result.playerMove.name}`,
            border: 'border-rose-400/50',
            bg: 'from-rose-500/20 via-slate-900/90 to-purple-500/10',
            text: 'text-rose-300',
            glow: 'shadow-rose-500/25',
          }
        : {
            badge: 'DRAW!',
            sub: `Both combatants forged ${result?.playerMove.name}`,
            border: 'border-amber-400/50',
            bg: 'from-amber-500/15 via-slate-900/90 to-slate-900/80',
            text: 'text-amber-300',
            glow: 'shadow-amber-500/20',
          };

  const hoveredRelations =
    hoveredMoveIdx !== null && hoveredMoveIdx < moves.length
      ? getMoveRelations(moves, hoveredMoveIdx)
      : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Hero Stage Banner */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-cyan-300">
                <Swords className="h-3 w-3" />
                Round #{activeCommitment?.roundNumber ?? 1}
              </span>
              <span className="rounded-full border border-slate-700/70 bg-slate-900/80 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-slate-300">
                {moves.length} Moves • Each beats {half}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
              {result
                ? 'Clash Resolved'
                : isRevealing
                  ? 'Clashing...'
                  : 'Choose Your Weapon'}
            </h1>
            <p className="mt-0.5 text-sm text-slate-400">
              {result
                ? 'Verify the computer’s pre-round HMAC proof below or start a new clash.'
                : 'The computer has already locked its secret move via HMAC-SHA256 before you click.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowWheel((v) => !v)}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {showWheel ? 'Hide Graph' : 'Rules Graph'}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-purple-400/50 hover:text-purple-200"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Edit Moves
            </button>
          </div>
        </div>

        {/* Pre-Round HMAC Commitment Strip */}
        <div className="relative mt-4 flex flex-col gap-2 rounded-2xl border border-slate-800/90 bg-slate-950/75 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                result
                  ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300'
              }`}
            >
              {result ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest">
                <span className={result ? 'text-emerald-300 font-bold' : 'text-cyan-300 font-bold'}>
                  {result ? 'HMAC Unlocked — Ready to Verify' : 'Computer Move Committed (HMAC-SHA256)'}
                </span>
              </div>
              <p className="truncate font-mono text-[11.5px] text-slate-200">
                {activeCommitment?.hmacHex ?? 'Generating cryptographic commitment…'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!activeCommitment}
            onClick={copyHmac}
            className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-cyan-400/60 hover:text-cyan-200 disabled:opacity-40"
          >
            {copiedHmac ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedHmac ? 'Copied Hash' : 'Copy HMAC'}
          </button>
        </div>
      </section>

      {/* Optional collapsible Rules Wheel */}
      {showWheel && (
        <section className="glass-panel animate-slide-in-up rounded-3xl p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Nontransitive Matchup Graph
            </h2>
            <button
              type="button"
              onClick={onOpenOracle}
              className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI Oracle
            </button>
          </div>
          <RulesWheel moves={moves} highlightedIndex={hoveredMoveIdx} />
        </section>
      )}

      {/* Clash Result Stage */}
      {(result || isRevealing) && (
        <section
          className={`animate-clash-pop rounded-3xl border bg-gradient-to-br p-6 shadow-2xl ${
            result
              ? `${outcomeStyles.border} ${outcomeStyles.bg} ${outcomeStyles.glow}`
              : 'border-cyan-500/40 from-cyan-500/15 via-slate-900/90 to-purple-500/15 shadow-cyan-500/15'
          }`}
        >
          {isRevealing && !result ? (
            <div className="flex flex-col items-center justify-center gap-3 py-8">
              <div className="relative flex h-16 w-16 items-center justify-center">
                <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-cyan-400" />
                <Zap className="h-8 w-8 animate-pulse text-cyan-300" />
              </div>
              <p className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-cyan-200">
                Revealing Computer Move...
              </p>
            </div>
          ) : result ? (
            <div>
              {/* Outcome headline */}
              <div className="mb-5 text-center">
                <div className={`inline-flex items-center gap-2 text-4xl font-black tracking-tight sm:text-5xl ${outcomeStyles.text}`}>
                  {result.outcome === 'win' && <Trophy className="h-9 w-9 text-amber-300 drop-shadow" />}
                  {outcomeStyles.badge}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-200">{outcomeStyles.sub}</p>
              </div>

              {/* Fighter Duel Cards */}
              <div className="mx-auto grid max-w-2xl grid-cols-3 items-center gap-3 sm:gap-5">
                {/* Player */}
                <div
                  className="flex flex-col items-center rounded-2xl border bg-slate-950/65 p-4 text-center"
                  style={{
                    borderColor: hslAccent(result.playerMove.hue, 0.55),
                    boxShadow:
                      result.outcome === 'win'
                        ? `0 0 28px ${hslAccent(result.playerMove.hue, 0.35)}`
                        : undefined,
                  }}
                >
                  <span className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    You
                  </span>
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border"
                    style={{
                      borderColor: hslAccent(result.playerMove.hue, 0.6),
                      backgroundColor: hslAccent(result.playerMove.hue, 0.16),
                      color: hslAccent(result.playerMove.hue, 1),
                    }}
                  >
                    <MoveIcon icon={result.playerMove.icon} className="h-7 w-7" />
                  </div>
                  <span className="mt-2.5 text-base font-extrabold text-white">
                    {result.playerMove.name}
                  </span>
                </div>

                {/* VS emblem */}
                <div className="flex flex-col items-center justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900 font-mono text-xs font-black tracking-widest text-slate-300 shadow-inner">
                    VS
                  </div>
                </div>

                {/* Computer */}
                <div
                  className="flex flex-col items-center rounded-2xl border bg-slate-950/65 p-4 text-center"
                  style={{
                    borderColor: hslAccent(result.commitment.computerMove.hue, 0.55),
                    boxShadow:
                      result.outcome === 'lose'
                        ? `0 0 28px ${hslAccent(result.commitment.computerMove.hue, 0.35)}`
                        : undefined,
                  }}
                >
                  <span className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-purple-300">
                    Computer
                  </span>
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border"
                    style={{
                      borderColor: hslAccent(result.commitment.computerMove.hue, 0.6),
                      backgroundColor: hslAccent(result.commitment.computerMove.hue, 0.16),
                      color: hslAccent(result.commitment.computerMove.hue, 1),
                    }}
                  >
                    <MoveIcon icon={result.commitment.computerMove.icon} className="h-7 w-7" />
                  </div>
                  <span className="mt-2.5 text-base font-extrabold text-white">
                    {result.commitment.computerMove.name}
                  </span>
                </div>
              </div>

              {/* Action row */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowVerifier(false);
                    onNextRound();
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 active:scale-95"
                >
                  <RefreshCw className="h-4 w-4" />
                  Play Next Round
                </button>
                <button
                  type="button"
                  onClick={() => setShowVerifier((v) => !v)}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/20"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Verify Fairness (HMAC)
                  {showVerifier ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
              </div>

              {/* Expandable HMAC Verifier */}
              {showVerifier && <HmacVerifier commitment={result.commitment} />}
            </div>
          ) : null}
        </section>
      )}

      {/* Move Selection Deck */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400">
            {result ? 'Or pick directly for a rematch' : 'Select your move'}
          </span>
          <div className="min-h-[20px] text-xs">
            {hoveredRelations && hoveredMoveIdx !== null ? (
              <span className="animate-slide-in-up text-slate-300">
                <strong className="text-white">{moves[hoveredMoveIdx].name}</strong> beats{' '}
                <span className="font-semibold text-emerald-300">
                  {hoveredRelations.beats.slice(0, 3).map((m) => m.name).join(', ')}
                  {hoveredRelations.beats.length > 3 ? ` +${hoveredRelations.beats.length - 3}` : ''}
                </span>
                {' · '}loses to{' '}
                <span className="font-semibold text-rose-300">
                  {hoveredRelations.losesTo.slice(0, 3).map((m) => m.name).join(', ')}
                  {hoveredRelations.losesTo.length > 3 ? ` +${hoveredRelations.losesTo.length - 3}` : ''}
                </span>
              </span>
            ) : (
              <span className="text-slate-500">Hover any move card to preview its matchups</span>
            )}
          </div>
        </div>

        <div
          className={`grid gap-3.5 ${
            moves.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : moves.length <= 5
                ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
          }`}
        >
          {moves.map((move, idx) => {
            const isPlayerPick = result?.playerMoveIndex === idx;
            const isCompPick = result?.commitment.computerMoveIndex === idx;
            const { beats } = getMoveRelations(moves, idx);

            return (
              <button
                key={move.id}
                type="button"
                disabled={isRevealing || !commitment}
                onMouseEnter={() => setHoveredMoveIdx(idx)}
                onMouseLeave={() => setHoveredMoveIdx(null)}
                onClick={() => {
                  setShowVerifier(false);
                  onSelectMove(idx);
                }}
                className="arcade-card group relative flex cursor-pointer flex-col items-center overflow-hidden rounded-2xl border bg-slate-900/75 px-4 py-6 text-center disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  borderColor:
                    isPlayerPick || isCompPick
                      ? hslAccent(move.hue, 0.85)
                      : 'rgba(148, 163, 184, 0.18)',
                  boxShadow: isPlayerPick
                    ? `0 0 24px ${hslAccent(move.hue, 0.3)}`
                    : undefined,
                }}
              >
                {/* Hover ambient glow */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 50% 30%, ${hslAccent(move.hue, 0.2)}, transparent 72%)`,
                  }}
                />

                {/* Corner index */}
                <span className="absolute left-3 top-2.5 font-mono text-[10px] font-bold text-slate-500">
                  #{idx + 1}
                </span>

                {/* Icon medallion */}
                <div
                  className="relative flex h-16 w-16 items-center justify-center rounded-2xl border transition-transform duration-200 group-hover:scale-110"
                  style={{
                    borderColor: hslAccent(move.hue, 0.5),
                    backgroundColor: hslAccent(move.hue, 0.12),
                    color: hslAccent(move.hue, 1),
                    boxShadow: `0 6px 20px ${hslAccent(move.hue, 0.16)}`,
                  }}
                >
                  <MoveIcon icon={move.icon} className="h-8 w-8" />
                </div>

                {/* Title */}
                <span className="relative mt-3.5 text-lg font-extrabold tracking-tight text-white">
                  {move.name}
                </span>

                {/* Subtle beats preview */}
                <span className="relative mt-1 line-clamp-1 text-[11px] font-medium text-emerald-300/80">
                  Beats {beats.slice(0, 2).map((b) => b.name).join(', ')}
                  {beats.length > 2 ? ` +${beats.length - 2}` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Subtle AI Oracle callout */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/8 via-slate-900/60 to-purple-500/8 px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-300">
          <Sparkles className="h-4 w-4 shrink-0 text-cyan-300" />
          <span>
            Confused who beats whom? Ask the{' '}
            <strong className="text-white">AI Oracle</strong> — e.g.{' '}
            <em className="text-cyan-200">
              “What move wins against {moves[moves.length - 1]?.name}?”
            </em>
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenOracle}
          className="cursor-pointer rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          Open AI Oracle
        </button>
      </div>
    </div>
  );
}
