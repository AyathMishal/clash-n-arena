import type { MoveItem, RoundCommitment, RoundResult } from '../types/game';
import { getMoveRelations, resolveOutcome } from './rules';

export interface OracleContext {
  moves: MoveItem[];
  currentCommitment: RoundCommitment | null;
  lastResult: RoundResult | null;
}

export interface OracleAnswer {
  text: string;
  tag: string;
  suggestions: string[];
}

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function fuzzyHasWord(words: string[], target: string, maxDist = 1): boolean {
  for (const w of words) {
    if (w === target) return true;
    if (target.length >= 4 && Math.abs(w.length - target.length) <= maxDist) {
      if (levenshtein(w, target) <= maxDist) return true;
    }
  }
  return false;
}

function fuzzyHasAny(text: string, words: string[], targets: string[]): boolean {
  for (const t of targets) {
    if (t.includes(' ')) {
      if (text.includes(t)) return true;
    } else if (fuzzyHasWord(words, t, t.length >= 6 ? 2 : 1)) {
      return true;
    }
  }
  return false;
}

interface MentionedMove {
  index: number;
  move: MoveItem;
  position: number;
}

/**
 * Finds all moves from the live game configuration mentioned in the user's question,
 * preserving the order they appear in the sentence and tolerating minor typos.
 */
function findMentionedMoves(rawQuery: string, moves: MoveItem[]): MentionedMove[] {
  const normQuery = normalize(rawQuery);
  const tokens = normQuery.split(' ').filter(Boolean);
  const found: MentionedMove[] = [];
  const usedMoveIndices = new Set<number>();

  // 1. Exact phrase matches first (longest names first to avoid partial collisions)
  const indexed = moves
    .map((move, index) => ({ move, index, norm: normalize(move.name) }))
    .filter((x) => x.norm.length > 0)
    .sort((a, b) => b.norm.length - a.norm.length);

  for (const item of indexed) {
    const regex = new RegExp(`\\b${item.norm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    const match = regex.exec(normQuery);
    if (match && !usedMoveIndices.has(item.index)) {
      found.push({ index: item.index, move: item.move, position: match.index });
      usedMoveIndices.add(item.index);
    }
  }

  // 2. Fuzzy token match for typos (e.g., "osirs" -> "Osiris", "papre" -> "Paper")
  for (const item of indexed) {
    if (usedMoveIndices.has(item.index)) continue;
    const itemTokens = item.norm.split(' ');
    if (itemTokens.length !== 1) continue;
    const target = itemTokens[0];
    if (target.length < 3) continue;
    const maxDist = target.length <= 4 ? 1 : 2;
    for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
      const tok = tokens[tIdx];
      // Avoid matching generic English stop words / verbs to short move names
      if (['beat', 'beats', 'win', 'wins', 'lose', 'loses', 'best', 'bets', 'what', 'does', 'that', 'this', 'with', 'from', 'move', 'play', 'game', 'fair', 'hmac', 'rule', 'list', 'show', 'help', 'draw', 'good', 'more', 'less', 'your', 'will'].includes(tok)) {
        continue;
      }
      if (Math.abs(tok.length - target.length) <= maxDist && levenshtein(tok, target) <= maxDist) {
        found.push({
          index: item.index,
          move: item.move,
          position: normQuery.indexOf(tok),
        });
        usedMoveIndices.add(item.index);
        break;
      }
    }
  }

  return found.sort((a, b) => a.position - b.position);
}

function formatList(items: MoveItem[]): string {
  const names = items.map((m) => `**${m.name}**`);
  if (names.length === 0) return 'none';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function buildDefaultSuggestions(moves: MoveItem[]): string[] {
  const a = moves[0]?.name ?? 'Rock';
  const b = moves[1]?.name ?? 'Paper';
  const c = moves[moves.length - 1]?.name ?? 'Scissors';
  return [
    `What move wins against ${c}?`,
    `Does ${b} beat ${a}?`,
    'What is the best strategy?',
    'How does HMAC fairness work?',
  ];
}

export function answerQuestion(rawQuery: string, ctx: OracleContext): OracleAnswer {
  const { moves, lastResult } = ctx;
  const n = moves.length;
  const half = Math.floor((n - 1) / 2);
  const norm = normalize(rawQuery);
  const words = norm.split(' ').filter(Boolean);
  const defaults = buildDefaultSuggestions(moves);

  if (!norm) {
    return {
      text: `Ask me anything about the current **${n}-move** arena! I can check matchups, explain counters, outline optimal game-theory strategy, or walk through HMAC fairness verification.`,
      tag: 'Ready',
      suggestions: defaults,
    };
  }

  // Greeting
  if (words.length <= 3 && fuzzyHasAny(norm, words, ['hi', 'hello', 'hey', 'sup', 'yo', 'greetings'])) {
    return {
      text: `Hey challenger! I'm the **AI Oracle**, synced live to your **${n}-move** lineup (${moves.map((m) => m.name).join(' → ')}). Ask me what beats any move, whether X defeats Y, or what the optimal strategy is.`,
      tag: 'Oracle',
      suggestions: defaults,
    };
  }

  const mentioned = findMentionedMoves(rawQuery, moves);

  // Two-move matchup question: "Does Paper beat Rock?", "Who wins between X and Y?", "X vs Y"
  if (mentioned.length >= 2) {
    const first = mentioned[0];
    const second = mentioned[1];
    const firstVsSecond = resolveOutcome(first.index, second.index, n);

    const asksAgainstFirst =
      norm.includes(`against ${normalize(first.move.name)}`) ||
      norm.includes(`loses to ${normalize(second.move.name)}`) ||
      norm.includes(`lose to ${normalize(second.move.name)}`);

    const isYesNoQuestion =
      /^(does|do|can|will|would|is|did)\b/.test(norm) ||
      norm.includes('beat') ||
      norm.includes('defeat') ||
      norm.includes('win against') ||
      norm.includes('win over') ||
      norm.includes('crush') ||
      norm.includes('counter');

    if (first.index === second.index) {
      return {
        text: `**${first.move.name}** vs **${second.move.name}** is always a **Draw**.`,
        tag: 'Matchup',
        suggestions: [`What beats ${first.move.name}?`, 'Show all matchups', ...defaults.slice(2)],
      };
    }

    const firstBeatsSecond = firstVsSecond === 'win';
    const winner = firstBeatsSecond ? first.move : second.move;
    const loser = firstBeatsSecond ? second.move : first.move;
    const winnerIdx = firstBeatsSecond ? first.index : second.index;
    const loserIdx = firstBeatsSecond ? second.index : first.index;
    const step = (winnerIdx - loserIdx + n) % n;

    let lead = '';
    if (isYesNoQuestion && !asksAgainstFirst && !norm.includes(' vs ') && !norm.includes('versus') && !norm.includes('between')) {
      const asksLose = fuzzyHasAny(norm, words, ['lose', 'loses', 'lost', 'weak']);
      if (asksLose) {
        lead = firstBeatsSecond
          ? `**No** — **${first.move.name}** actually **beats** **${second.move.name}**!`
          : `**Yes** — **${first.move.name}** **loses to** **${second.move.name}**.`;
      } else {
        lead = firstBeatsSecond
          ? `**Yes!** **${first.move.name}** **beats** **${second.move.name}**.`
          : `**No.** **${first.move.name}** **loses to** **${second.move.name}**.`;
      }
    } else {
      lead = `In the clash **${first.move.name}** vs **${second.move.name}**, **${winner.name}** wins!`;
    }

    return {
      text: `${lead}\n\nBecause the ring has **${n} moves** (each beats the **${half}** immediately behind it), **${winner.name}** (#${winnerIdx + 1}) sits **${step}** slot${step > 1 ? 's' : ''} ahead of **${loser.name}** (#${loserIdx + 1}), so **${winner.name} → ${loser.name}**.`,
      tag: 'Matchup',
      suggestions: [
        `What wins against ${winner.name}?`,
        `What does ${loser.name} beat?`,
        'Show a nontransitive cycle',
      ],
    };
  }

  // Last round / current commitment questions
  if (
    fuzzyHasAny(norm, words, ['last', 'previous', 'earlier', 'cheat', 'cheating', 'rigged']) &&
    (norm.includes('round') || norm.includes('computer') || norm.includes('move') || norm.includes('fair') || norm.includes('cheat') || norm.includes('rigged'))
  ) {
    if (lastResult && (norm.includes('last') || norm.includes('previous') || norm.includes('earlier'))) {
      return {
        text: `In **Round #${lastResult.commitment.roundNumber}**, you played **${lastResult.playerMove.name}** and the computer revealed **${lastResult.commitment.computerMove.name}** — result: **${lastResult.outcome.toUpperCase()}**.\n\nIts pre-round commitment was \`${lastResult.commitment.hmacHex.slice(0, 16)}…\`. Open the **Verify Fairness** panel below the clash card to recompute \`HMAC-SHA256(key, "${lastResult.commitment.computerMove.name}")\` and confirm it matches bit-for-bit!`,
        tag: 'Last Round',
        suggestions: ['How does HMAC fairness work?', 'What is the best strategy?', ...defaults.slice(0, 2)],
      };
    }
  }

  // Best / optimal strategy (handles "bets", "stratgy", "nash", "how to win", etc.)
  if (
    fuzzyHasAny(norm, words, ['strategy', 'strategies', 'tactic', 'optimal', 'nash', 'equilibrium', 'bets', 'best', 'advice', 'tip', 'tips']) &&
    mentioned.length === 0
  ) {
    const pct = ((1 / n) * 100).toFixed(1);
    const winPct = ((half / n) * 100).toFixed(1);
    return {
      text: `Against a **provably fair, cryptographically random** computer (using CSPRNG + HMAC-SHA256), the **Nash equilibrium** strategy is to **choose every move uniformly at random** (**${pct}%** chance each).\n\n- Every single move in this balanced **${n}-move** ring has the exact same odds: **${half}/${n} (${winPct}%)** win, **${half}/${n} (${winPct}%)** lose, and **1/${n} (${pct}%)** draw.\n- No fixed move or repeating pattern can gain an edge over a fair opponent — your expected win rate is always symmetric!\n- *Against humans*, you'd look for bias and pick the **${half}** moves ahead of their favorite. Want a random pick? Just ask *"Pick a move for me"*!`,
      tag: 'Game Theory',
      suggestions: [
        'Pick a move for me',
        'How does HMAC fairness work?',
        `What wins against ${moves[0].name}?`,
      ],
    };
  }

  // Pick a random move for the user
  if (
    norm.includes('pick') ||
    norm.includes('choose for me') ||
    norm.includes('recommend') ||
    norm.includes('what should i play') ||
    norm.includes('suggest a move')
  ) {
    const idx = Math.floor(Math.random() * n);
    const pick = moves[idx];
    const rel = getMoveRelations(moves, idx);
    return {
      text: `By fair coin-flip logic, I'd roll **${pick.name}** (#${idx + 1})! It defeats ${formatList(rel.beats)} and only falls to ${formatList(rel.losesTo)}.\n\n*(Since every move shares identical odds against the CSPRNG, randomizing keeps you unexploitable.)*`,
      tag: 'Recommendation',
      suggestions: [`What beats ${pick.name}?`, 'What is the best strategy?', 'Explain the rules'],
    };
  }

  // HMAC / Fairness / Verification / Cheating
  if (
    fuzzyHasAny(norm, words, ['hmac', 'hash', 'sha256', 'sha', 'crypto', 'cryptographic', 'fair', 'fairness', 'verify', 'verification', 'cheat', 'cheating', 'rigged', 'secret', 'proof', 'provably'])
  ) {
    return {
      text: `Fairness uses a **commit–reveal** protocol powered by **HMAC-SHA256**:\n\n1. **Commit (before you click):** The computer picks its move with CSPRNG, generates a fresh 256-bit secret key, and locks in \`HMAC-SHA256(key, moveName)\`. You see that hash *before* choosing.\n2. **Reveal (after you click):** The computer reveals both its move and the secret key.\n3. **Verify:** Recompute \`HMAC-SHA256(key, moveName)\` (with the 64-char hex key treated as UTF-8 text). If it matches the pre-round hash, the computer **mathematically could not have switched** its move after seeing yours!`,
      tag: 'HMAC Fairness',
      suggestions: [
        'What is the best strategy?',
        'Explain the rules',
        `What wins against ${moves[0].name}?`,
      ],
    };
  }

  // Single-move query: "What wins against Osiris?", "What does Paper beat?", "Tell me about Borg"
  if (mentioned.length === 1) {
    const { index, move } = mentioned[0];
    const { beats, losesTo } = getMoveRelations(moves, index);
    const prevMove = moves[(index - 1 + n) % n];
    const nextMove = moves[(index + 1) % n];

    const moveNorm = normalize(move.name);
    const asksWhatCountersIt =
      norm.includes('against ' + moveNorm) ||
      norm.includes('counter ' + moveNorm) ||
      norm.includes('counter') ||
      norm.includes('who beats') ||
      norm.includes('what beats') ||
      norm.includes('what beat') ||
      norm.includes('what can beat') ||
      norm.includes('which beats') ||
      norm.includes('which move beats') ||
      norm.includes('which moves beat') ||
      norm.includes('what wins') ||
      norm.includes('which move wins') ||
      norm.includes('which moves win') ||
      norm.includes('loses to') ||
      norm.includes('lose to') ||
      norm.includes('weak against') ||
      norm.includes('weak to') ||
      norm.includes('defeats ' + moveNorm) ||
      norm.includes('beats ' + moveNorm) ||
      norm.includes('beat ' + moveNorm);

    const asksWhatItBeats =
      norm.includes('does ' + moveNorm + ' beat') ||
      norm.includes('does ' + moveNorm + ' defeat') ||
      norm.includes('does ' + moveNorm + ' win') ||
      norm.includes('what does ' + moveNorm + ' win') ||
      norm.includes('can ' + moveNorm + ' beat') ||
      norm.includes('who does ' + moveNorm + ' beat') ||
      norm.includes(moveNorm + ' beats') ||
      norm.includes(moveNorm + ' beat') ||
      norm.includes('strong against') ||
      norm.includes('wins over') ||
      norm.includes('win over') ||
      norm.includes('loses against');

    if (asksWhatCountersIt && !asksWhatItBeats) {
      return {
        text: `To **win against ${move.name}** (#${index + 1}), play ${formatList(losesTo)}.\n\n*Full profile:* **${move.name}** loses to **${losesTo.length}** move${losesTo.length > 1 ? 's' : ''} ahead of it (${formatList(losesTo)}) and **beats** ${formatList(beats)}.`,
        tag: `Counter: ${move.name}`,
        suggestions: [
          `What does ${move.name} beat?`,
          `Does ${nextMove.name} beat ${prevMove.name}?`,
          'What is the best strategy?',
        ],
      };
    }

    if (asksWhatItBeats && !asksWhatCountersIt) {
      return {
        text: `**${move.name}** (#${index + 1}) **beats** ${formatList(beats)}.\n\n*Watch out for:* it **loses to** ${formatList(losesTo)}.`,
        tag: `Offense: ${move.name}`,
        suggestions: [
          `What wins against ${move.name}?`,
          'Show all matchups',
          'Explain the rules',
        ],
      };
    }

    return {
      text: `**${move.name}** is slot **#${index + 1}** of **${n}** in the arena ring:\n\n- **Beats (${beats.length}):** ${formatList(beats)}\n- **Loses to (${losesTo.length}):** ${formatList(losesTo)}\n- **Draws with:** ${move.name}`,
      tag: `Move: ${move.name}`,
      suggestions: [
        `What wins against ${move.name}?`,
        `Does ${move.name} beat ${prevMove.name}?`,
        'Explain the rules',
      ],
    };
  }

  // Nontransitive / cycle explanation
  if (fuzzyHasAny(norm, words, ['nontransitive', 'cycle', 'circular', 'loop', 'ring', 'transitive'])) {
    const chain = [...moves.map((m) => m.name), moves[0].name].reverse().join(' → ');
    return {
      text: `Yes! This game is strictly **nontransitive** — there is no "strongest" move.\n\nFollowing the winning arrows gives a closed cycle:\n**${chain}**\n\nNotice how the order you drag moves into in **Settings** directly reshapes every arrow in this cycle!`,
      tag: 'Nontransitive Cycle',
      suggestions: ['How do I reorder moves?', 'Explain the rules', 'What is the best strategy?'],
    };
  }

  // Rules / list all moves / matchups / settings help
  if (fuzzyHasAny(norm, words, ['settings', 'reorder', 'drag', 'drop', 'custom', 'rename', 'change', 'add', 'remove', 'edit'])) {
    return {
      text: `Open the **Settings** tab at the top to customize the arena:\n\n- **Add / Remove moves:** Click **+ Add Move** (or **+ Add Pair (+2)**) to keep an **odd number ≥ 3**. New moves automatically receive unique, fun names!\n- **Rename:** Edit any move's title inline.\n- **Reorder:** **Drag and drop** the grip handle (or use the up/down arrows) to redefine who beats whom.\n- Watch the live **Rules Wheel** update instantaneously as you drag!`,
      tag: 'Settings Help',
      suggestions: ['Explain the rules', 'Why must it be an odd number?', 'Show all matchups'],
    };
  }

  if (fuzzyHasAny(norm, words, ['odd', 'even', 'number', 'why'])) {
    return {
      text: `An **odd number of moves (≥ 3)** guarantees perfect balance! If there are **N** moves, removing the **1** self-draw leaves **N − 1** opponents. Only when **N** is odd can those opponents split evenly: **(N − 1) / 2** wins and **(N − 1) / 2** losses for every single move.`,
      tag: 'Math',
      suggestions: ['Show all matchups', 'What is the best strategy?', 'Explain the rules'],
    };
  }

  if (fuzzyHasAny(norm, words, ['rule', 'rules', 'how', 'explain', 'work', 'works', 'matchup', 'matchups', 'matrix', 'table', 'list', 'moves', 'all'])) {
    const lines = moves.map((m, i) => {
      const { beats } = getMoveRelations(moves, i);
      return `- **${m.name}** beats ${formatList(beats)}`;
    });
    return {
      text: `Current **${n}-move** ring (each move beats the **${half}** before it and loses to the **${half}** after it):\n\n${lines.join('\n')}`,
      tag: 'Active Rules',
      suggestions: [
        `What wins against ${moves[0].name}?`,
        'Show a nontransitive cycle',
        'How does HMAC fairness work?',
      ],
    };
  }

  // Fallback with helpful guidance
  return {
    text: `I didn't catch a specific move or rule question there — try asking in plain English about your **${n} active moves** (${moves.map((m) => `**${m.name}**`).join(', ')}):\n\n- *"What move wins against ${moves[moves.length - 1].name}?"*\n- *"Does ${moves[1].name} beat ${moves[0].name}?"*\n- *"What is the best possible strategy?"*\n- *"How does HMAC fairness work?"*`,
    tag: 'Oracle Help',
    suggestions: defaults,
  };
}
