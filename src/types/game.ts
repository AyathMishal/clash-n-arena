export type MoveIconKey =
  | 'mountain'
  | 'hand'
  | 'scissors'
  | 'flame'
  | 'zap'
  | 'shield'
  | 'skull'
  | 'snowflake'
  | 'sun'
  | 'moon'
  | 'crown'
  | 'sword'
  | 'sparkles'
  | 'ghost'
  | 'gem'
  | 'orbit'
  | 'feather'
  | 'compass'
  | 'bot'
  | 'anchor';

export interface MoveItem {
  id: string;
  name: string;
  icon: MoveIconKey;
  hue: number; // HSL hue 0-360 for cohesive neon accent
}

export type RoundOutcome = 'win' | 'lose' | 'draw';

export interface RoundCommitment {
  roundNumber: number;
  computerMoveIndex: number;
  computerMove: MoveItem;
  secretKeyHex: string; // 64-char hex string (used directly as UTF-8 HMAC key for universal external verifiability)
  hmacHex: string; // 64-char uppercase hex HMAC-SHA256(secretKeyHex, computerMove.name)
  createdAt: number;
}

export interface RoundResult {
  commitment: RoundCommitment;
  playerMoveIndex: number;
  playerMove: MoveItem;
  outcome: RoundOutcome;
}

export interface BotMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: number;
  suggestions?: string[];
  tag?: string;
}
