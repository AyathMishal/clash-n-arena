import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { SlidersHorizontal, Sparkles, Swords, Volume2, VolumeX } from 'lucide-react';
import type { MoveItem, RoundCommitment, RoundResult } from './types/game';
import { getDefaultMoves, resolveOutcome } from './game/rules';
import { createRoundCommitment } from './game/crypto';
import {
  playClashSound,
  playClickSound,
  playDrawSound,
  playLoseSound,
  playWinSound,
} from './game/sound';
import { ArenaView } from './components/ArenaView';
import { SettingsView } from './components/SettingsView';
import { OracleDrawer } from './components/OracleDrawer';

type ViewMode = 'arena' | 'settings';

export function App() {
  const [moves, setMoves] = useState<MoveItem[]>(() => getDefaultMoves());
  const [view, setView] = useState<ViewMode>('arena');
  const [oracleOpen, setOracleOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [roundNumber, setRoundNumber] = useState(1);
  const [commitment, setCommitment] = useState<RoundCommitment | null>(null);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const revealTimerRef = useRef<number | null>(null);

  const prepareCommitment = useCallback(
    async (activeMoves: MoveItem[], nextRound: number) => {
      const next = await createRoundCommitment(activeMoves, nextRound);
      setCommitment(next);
      return next;
    },
    [],
  );

  useEffect(() => {
    void prepareCommitment(moves, 1);
    return () => {
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    };
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectMove = async (playerIndex: number) => {
    if (isRevealing) return;
    playClickSound(soundEnabled);

    // If the user already finished a round and clicks a move card directly for a rematch,
    // immediately generate a fresh pre-round commitment and resolve against it.
    let activeCommitment = commitment;
    let activeRound = roundNumber;
    if (result || !activeCommitment) {
      activeRound = result ? roundNumber + 1 : roundNumber;
      setRoundNumber(activeRound);
      setResult(null);
      activeCommitment = await prepareCommitment(moves, activeRound);
    }

    const roundCommitment = activeCommitment;
    setIsRevealing(true);
    playClashSound(soundEnabled);

    revealTimerRef.current = window.setTimeout(() => {
      const outcome = resolveOutcome(
        playerIndex,
        roundCommitment.computerMoveIndex,
        moves.length,
      );
      const roundRes: RoundResult = {
        commitment: roundCommitment,
        playerMoveIndex: playerIndex,
        playerMove: moves[playerIndex],
        outcome,
      };
      setResult(roundRes);
      setLastResult(roundRes);
      setIsRevealing(false);

      if (outcome === 'win') {
        playWinSound(soundEnabled);
        confetti({
          particleCount: 90,
          spread: 72,
          origin: { y: 0.52 },
          colors: ['#22d3ee', '#34d399', '#a855f7', '#fde047'],
        });
      } else if (outcome === 'lose') {
        playLoseSound(soundEnabled);
      } else {
        playDrawSound(soundEnabled);
      }
    }, 420);
  };

  const handleNextRound = async () => {
    playClickSound(soundEnabled);
    const nextRound = roundNumber + 1;
    setRoundNumber(nextRound);
    setResult(null);
    await prepareCommitment(moves, nextRound);
  };

  const handleApplySettings = async (nextMoves: MoveItem[]) => {
    playClickSound(soundEnabled);
    setMoves(nextMoves);
    setView('arena');
    setResult(null);
    setLastResult(null);
    setIsRevealing(false);
    setRoundNumber(1);
    await prepareCommitment(nextMoves, 1);
  };

  return (
    <div className="arena-grid relative flex min-h-screen flex-col">
      {/* Top Game Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d1a]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setView('arena')}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600 shadow-lg shadow-cyan-500/25">
              <Swords className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-black leading-none tracking-tight">
                <span className="shimmer-text">CLASH//{moves.length}</span>
              </div>
              <div className="mt-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Nontransitive Arena
              </div>
            </div>
          </button>

          {/* Navigation Controls */}
          <nav className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setView('arena');
              }}
              className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                view === 'arena'
                  ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Arena</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setView('settings');
              }}
              className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                view === 'settings'
                  ? 'border border-purple-500/40 bg-purple-500/15 text-purple-200'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Settings</span>
              <span className="rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                {moves.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setOracleOpen(true);
              }}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-gradient-to-r from-cyan-500/15 to-purple-500/15 px-3 py-2 text-xs font-bold text-cyan-100 transition hover:border-cyan-400/70 hover:brightness-115"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden sm:inline">AI Oracle</span>
              <span className="sm:hidden">AI</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-xl border border-slate-800 bg-slate-900/70 text-slate-400 transition hover:border-slate-600 hover:text-white"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-cyan-300" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {view === 'arena' ? (
          <ArenaView
            moves={moves}
            commitment={commitment}
            result={result}
            isRevealing={isRevealing}
            onSelectMove={handleSelectMove}
            onNextRound={handleNextRound}
            onOpenSettings={() => setView('settings')}
            onOpenOracle={() => setOracleOpen(true)}
          />
        ) : (
          <SettingsView
            activeMoves={moves}
            onApply={handleApplySettings}
            onCancel={() => setView('arena')}
          />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-slate-800/60 bg-slate-950/40 px-4 py-3 text-center text-[11px] text-slate-500">
        No registration · Provably fair HMAC-SHA256 commit–reveal · Built with React, TypeScript &amp; Tailwind CSS
      </footer>

      {/* Floating AI Oracle Quick Button (when drawer is closed) */}
      {!oracleOpen && (
        <button
          type="button"
          onClick={() => setOracleOpen(true)}
          aria-label="Open AI Oracle Help Bot"
          className="fixed bottom-5 right-5 z-20 flex h-13 w-13 cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 text-white shadow-xl shadow-cyan-500/30 transition hover:scale-105 hover:brightness-110 active:scale-95"
        >
          <Sparkles className="h-6 w-6" />
          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#080a14] bg-emerald-400" />
        </button>
      )}

      {/* AI Help Bot Drawer */}
      <OracleDrawer
        isOpen={oracleOpen}
        onClose={() => setOracleOpen(false)}
        moves={moves}
        currentCommitment={commitment}
        lastResult={lastResult}
      />
    </div>
  );
}

export default App;
