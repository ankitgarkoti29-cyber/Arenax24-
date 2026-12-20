import {
  Crosshair,
  Crown,
  Flame,
  Map,
  Moon,
  Shield,
  Skull,
  Swords,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { CategoryIconKey } from '../types/tournament';

interface CategoryIconProps {
  iconKey: CategoryIconKey;
  className?: string;
}

export function CategoryIcon({
  iconKey,
  className = 'w-4 h-4',
}: CategoryIconProps) {
  switch (iconKey) {
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'map':
      return <Map className={className} aria-hidden="true" />;
    case 'swords':
      return <Swords className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'crosshair':
      return <Crosshair className={className} aria-hidden="true" />;
    case 'crown':
      return <Crown className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'skull':
      return <Skull className={className} aria-hidden="true" />;
    case 'moon':
      return <Moon className={className} aria-hidden="true" />;
    default:
      return <Crosshair className={className} aria-hidden="true" />;
  }
}
