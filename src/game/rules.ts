import type { MoveIconKey, MoveItem, RoundOutcome } from '../types/game';

/**
 * Curated list of vivid, memorable, game-ready move names.
 * Includes the classic examples ("Osiris", "Fire", "Borg") plus plenty more
 * so users never see ugly placeholders like "Untitled move 1" or "undefined".
 */
const NICE_NAMES: string[] = [
  'Osiris',
  'Fire',
  'Borg',
  'Zephyr',
  'Kraken',
  'Nova',
  'Vortex',
  'Phoenix',
  'Obsidian',
  'Aether',
  'Valkyrie',
  'Titan',
  'Cipher',
  'Eclipse',
  'Solstice',
  'Mirage',
  'Quartz',
  'Glacier',
  'Tempest',
  'Phantom',
  'Bastion',
  'Lumen',
  'Stratos',
  'Solaris',
  'Draco',
  'Nimbus',
  'Specter',
  'Pulse',
  'Rune',
  'Rift',
  'Cobalt',
  'Onyx',
  'Orion',
  'Atlas',
  'Echo',
  'Apex',
  'Golem',
  'Hydra',
  'Siren',
  'Lotus',
  'Prism',
  'Vector',
  'Pyro',
  'Frost',
  'Viper',
  'Falcon',
  'Sphinx',
  'Aegis',
  'Ember',
  'Comet',
  'Astral',
  'Nebula',
  'Nexus',
  'Chrono',
  'Helios',
  'Vesper',
  'Anubis',
  'Shogun',
  'Wraith',
  'Gryphon',
  'Zenith',
  'Magnet',
  'Plasma',
  'Meteor',
  'Mantis',
  'Jackal',
  'Oracle',
  'Knight',
  'Viking',
  'Samurai',
  'Jester',
  'Wyvern',
];

const ADJECTIVES = [
  'Astral', 'Neon', 'Iron', 'Jade', 'Solar', 'Lunar', 'Crimson', 'Gilded',
  'Silver', 'Arcane', 'Storm', 'Azure', 'Elder', 'Wild', 'Silent', 'Velvet',
  'Hollow', 'Primal', 'Cinder', 'Frozen', 'Golden', 'Cobalt', 'Amber', 'Mystic',
];

const NOUNS = [
  'Fang', 'Crown', 'Blade', 'Forge', 'Spark', 'Talon', 'Wave', 'Thorn',
  'Spire', 'Arrow', 'Claw', 'Shield', 'Comet', 'Star', 'Hound', 'Raven',
  'Flame', 'Tide', 'Stone', 'Bolt', 'Wing', 'Heart', 'Shard', 'Core',
];

const EXTRA_ICONS: MoveIconKey[] = [
  'flame', 'zap', 'shield', 'skull', 'snowflake', 'sun', 'moon', 'crown',
  'sword', 'sparkles', 'ghost', 'gem', 'orbit', 'feather', 'compass', 'bot', 'anchor',
];

const NEON_HUES = [190, 275, 35, 155, 335, 220, 12, 85, 295, 50, 170, 250];

let idCounter = 1;
export function createMoveId(): string {
  idCounter += 1;
  return `mv_${Date.now().toString(36)}_${idCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function pickNiceMoveName(existingNames: string[]): string {
  const used = new Set(existingNames.map((n) => n.trim().toLowerCase()));
  const available = NICE_NAMES.filter((name) => !used.has(name.toLowerCase()));

  if (available.length > 0) {
    const idx = Math.floor(Math.random() * available.length);
    return available[idx];
  }

  // Fallback to vivid adjective + noun pairs when all single names are taken
  for (let attempt = 0; attempt < 200; attempt++) {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    const candidate = `${adj} ${noun}`;
    if (!used.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  return `Titan ${existingNames.length + 1}`;
}

export function pickIconForName(name: string, index: number): MoveIconKey {
  const lower = name.toLowerCase();
  if (lower.includes('rock') || lower.includes('stone') || lower.includes('golem') || lower.includes('obsidian') || lower.includes('bastion') || lower.includes('atlas')) return 'mountain';
  if (lower.includes('paper') || lower.includes('scroll') || lower.includes('rune')) return 'hand';
  if (lower.includes('scissor') || lower.includes('blade') || lower.includes('fang')) return 'scissors';
  if (lower.includes('fire') || lower.includes('flame') || lower.includes('pyro') || lower.includes('ember') || lower.includes('phoenix') || lower.includes('cinder')) return 'flame';
  if (lower.includes('borg') || lower.includes('bot') || lower.includes('cipher') || lower.includes('vector') || lower.includes('pulse')) return 'bot';
  if (lower.includes('osiris') || lower.includes('anubis') || lower.includes('crown') || lower.includes('shogun') || lower.includes('sphinx') || lower.includes('king')) return 'crown';
  if (lower.includes('frost') || lower.includes('glacier') || lower.includes('ice') || lower.includes('frozen')) return 'snowflake';
  if (lower.includes('sun') || lower.includes('solaris') || lower.includes('helios') || lower.includes('solstice')) return 'sun';
  if (lower.includes('moon') || lower.includes('eclipse') || lower.includes('vesper') || lower.includes('lunar')) return 'moon';
  if (lower.includes('sword') || lower.includes('knight') || lower.includes('samurai') || lower.includes('viking')) return 'sword';
  if (lower.includes('shield') || lower.includes('aegis')) return 'shield';
  if (lower.includes('ghost') || lower.includes('phantom') || lower.includes('specter') || lower.includes('wraith')) return 'ghost';
  if (lower.includes('zap') || lower.includes('storm') || lower.includes('tempest') || lower.includes('bolt') || lower.includes('plasma')) return 'zap';
  if (lower.includes('gem') || lower.includes('quartz') || lower.includes('prism') || lower.includes('crystal')) return 'gem';
  if (lower.includes('nova') || lower.includes('orbit') || lower.includes('nebula') || lower.includes('comet') || lower.includes('meteor') || lower.includes('astral')) return 'orbit';
  if (lower.includes('kraken') || lower.includes('anchor') || lower.includes('tide') || lower.includes('wave')) return 'anchor';
  if (lower.includes('falcon') || lower.includes('zephyr') || lower.includes('feather') || lower.includes('wing') || lower.includes('gryphon')) return 'feather';
  if (lower.includes('skull') || lower.includes('draco') || lower.includes('hydra') || lower.includes('viper')) return 'skull';
  if (lower.includes('compass') || lower.includes('oracle') || lower.includes('chrono') || lower.includes('stratos')) return 'compass';
  return EXTRA_ICONS[index % EXTRA_ICONS.length];
}

export function createRandomMove(existingMoves: MoveItem[]): MoveItem {
  const name = pickNiceMoveName(existingMoves.map((m) => m.name));
  const usedHues = new Set(existingMoves.slice(-4).map((m) => m.hue));
  const hue =
    NEON_HUES.find((h) => !usedHues.has(h)) ??
    ((existingMoves.length * 137.5) % 360);
  return {
    id: createMoveId(),
    name,
    icon: pickIconForName(name, existingMoves.length),
    hue: Math.round(hue),
  };
}

export function getDefaultMoves(): MoveItem[] {
  return [
    { id: 'mv_rock', name: 'Rock', icon: 'mountain', hue: 215 },
    { id: 'mv_paper', name: 'Paper', icon: 'hand', hue: 165 },
    { id: 'mv_scissors', name: 'Scissors', icon: 'scissors', hue: 340 },
  ];
}

export function getPresetMoves(size: 3 | 5 | 7 | 9): MoveItem[] {
  if (size === 3) return getDefaultMoves();
  if (size === 5) {
    return [
      { id: createMoveId(), name: 'Rock', icon: 'mountain', hue: 215 },
      { id: createMoveId(), name: 'Paper', icon: 'hand', hue: 165 },
      { id: createMoveId(), name: 'Scissors', icon: 'scissors', hue: 340 },
      { id: createMoveId(), name: 'Osiris', icon: 'crown', hue: 42 },
      { id: createMoveId(), name: 'Borg', icon: 'bot', hue: 270 },
    ];
  }
  if (size === 7) {
    return [
      { id: createMoveId(), name: 'Rock', icon: 'mountain', hue: 215 },
      { id: createMoveId(), name: 'Paper', icon: 'hand', hue: 165 },
      { id: createMoveId(), name: 'Scissors', icon: 'scissors', hue: 340 },
      { id: createMoveId(), name: 'Fire', icon: 'flame', hue: 18 },
      { id: createMoveId(), name: 'Osiris', icon: 'crown', hue: 45 },
      { id: createMoveId(), name: 'Borg', icon: 'bot', hue: 275 },
      { id: createMoveId(), name: 'Zephyr', icon: 'feather', hue: 192 },
    ];
  }
  return [
    { id: createMoveId(), name: 'Rock', icon: 'mountain', hue: 215 },
    { id: createMoveId(), name: 'Paper', icon: 'hand', hue: 165 },
    { id: createMoveId(), name: 'Scissors', icon: 'scissors', hue: 340 },
    { id: createMoveId(), name: 'Fire', icon: 'flame', hue: 18 },
    { id: createMoveId(), name: 'Osiris', icon: 'crown', hue: 45 },
    { id: createMoveId(), name: 'Borg', icon: 'bot', hue: 275 },
    { id: createMoveId(), name: 'Zephyr', icon: 'feather', hue: 192 },
    { id: createMoveId(), name: 'Kraken', icon: 'anchor', hue: 230 },
    { id: createMoveId(), name: 'Nova', icon: 'orbit', hue: 305 },
  ];
}

/**
 * Generalized Nontransitive Cyclic Rules (for odd N >= 3):
 * Given ordered moves [M_0, M_1, ..., M_{N-1}] with half = (N - 1) / 2:
 *   Move j beats the `half` moves immediately BEFORE it cyclically:
 *     (j - 1) mod N, ..., (j - half) mod N
 *   Move i loses to the `half` moves immediately AFTER it cyclically:
 *     (i + 1) mod N, ..., (i + half) mod N
 *
 * Verification with default [Rock(0), Paper(1), Scissors(2)] (half = 1):
 *   Paper(1) beats Rock(0)        -> distance from Rock to Paper is +1 (<= half) -> Rock loses
 *   Scissors(2) beats Paper(1)    -> distance from Paper to Scissors is +1 -> Paper loses
 *   Rock(0) beats Scissors(2)     -> distance from Scissors to Rock is +1 -> Scissors loses
 */
export function resolveOutcome(playerIndex: number, computerIndex: number, totalMoves: number): RoundOutcome {
  if (playerIndex === computerIndex) return 'draw';
  const half = (totalMoves - 1) / 2;
  const distForward = (computerIndex - playerIndex + totalMoves) % totalMoves;
  return distForward <= half ? 'lose' : 'win';
}

export function getMoveRelations(moves: MoveItem[], index: number): {
  beats: MoveItem[];
  losesTo: MoveItem[];
} {
  const n = moves.length;
  const half = Math.floor((n - 1) / 2);
  const beats: MoveItem[] = [];
  const losesTo: MoveItem[] = [];

  for (let step = 1; step <= half; step++) {
    beats.push(moves[(index - step + n) % n]);
    losesTo.push(moves[(index + step) % n]);
  }

  return { beats, losesTo };
}

export function validateMoves(moves: MoveItem[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (moves.length < 3) {
    errors.push(`Need at least 3 moves (currently ${moves.length}).`);
  }
  if (moves.length % 2 === 0) {
    errors.push(`Move count must be odd (currently ${moves.length}). Add or remove 1 move to balance the arena.`);
  }
  const emptyCount = moves.filter((m) => !m.name.trim()).length;
  if (emptyCount > 0) {
    errors.push(`${emptyCount} move${emptyCount > 1 ? 's have' : ' has'} an empty name.`);
  }
  const seen = new Map<string, string>();
  const duplicates = new Set<string>();
  for (const m of moves) {
    const key = m.name.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) duplicates.add(m.name.trim());
    else seen.set(key, m.name.trim());
  }
  if (duplicates.size > 0) {
    errors.push(`Duplicate move names: ${Array.from(duplicates).join(', ')}. Every move needs a unique title.`);
  }
  return { valid: errors.length === 0, errors };
}

export function hslAccent(hue: number, alpha = 1): string {
  return `hsla(${hue}, 88%, 62%, ${alpha})`;
}
