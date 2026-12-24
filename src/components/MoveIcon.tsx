import {
  Anchor,
  Bot,
  Compass,
  Crown,
  Feather,
  Flame,
  Gem,
  Ghost,
  Hand,
  Moon,
  Mountain,
  Orbit,
  Scissors,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Sword,
  Zap,
} from 'lucide-react';
import type { MoveIconKey } from '../types/game';

interface MoveIconProps {
  icon: MoveIconKey;
  className?: string;
  strokeWidth?: number;
}

export function MoveIcon({ icon, className = 'w-6 h-6', strokeWidth = 2 }: MoveIconProps) {
  switch (icon) {
    case 'mountain': return <Mountain className={className} strokeWidth={strokeWidth} />;
    case 'hand': return <Hand className={className} strokeWidth={strokeWidth} />;
    case 'scissors': return <Scissors className={className} strokeWidth={strokeWidth} />;
    case 'flame': return <Flame className={className} strokeWidth={strokeWidth} />;
    case 'zap': return <Zap className={className} strokeWidth={strokeWidth} />;
    case 'shield': return <Shield className={className} strokeWidth={strokeWidth} />;
    case 'skull': return <Skull className={className} strokeWidth={strokeWidth} />;
    case 'snowflake': return <Snowflake className={className} strokeWidth={strokeWidth} />;
    case 'sun': return <Sun className={className} strokeWidth={strokeWidth} />;
    case 'moon': return <Moon className={className} strokeWidth={strokeWidth} />;
    case 'crown': return <Crown className={className} strokeWidth={strokeWidth} />;
    case 'sword': return <Sword className={className} strokeWidth={strokeWidth} />;
    case 'sparkles': return <Sparkles className={className} strokeWidth={strokeWidth} />;
    case 'ghost': return <Ghost className={className} strokeWidth={strokeWidth} />;
    case 'gem': return <Gem className={className} strokeWidth={strokeWidth} />;
    case 'orbit': return <Orbit className={className} strokeWidth={strokeWidth} />;
    case 'feather': return <Feather className={className} strokeWidth={strokeWidth} />;
    case 'compass': return <Compass className={className} strokeWidth={strokeWidth} />;
    case 'bot': return <Bot className={className} strokeWidth={strokeWidth} />;
    case 'anchor': return <Anchor className={className} strokeWidth={strokeWidth} />;
    default: return <Sparkles className={className} strokeWidth={strokeWidth} />;
  }
}
