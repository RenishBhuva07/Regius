import React from 'react';
import {
  Compass,
  Crosshair,
  Star,
  TrendingUp,
  Zap,
  Target,
  Trophy,
  Crown,
} from 'lucide-react-native';

export interface MilestoneEmblemProps {
  level: number;
  size: number;
  color: string;
  strokeWidth?: number;
}

/**
 * Consistent visual emblem for each Regius milestone level:
 * 0: Regius Explorer (Compass)
 * 1: Focus Seeker (Crosshair focus reticle)
 * 2: Rising Star (Star)
 * 3: Momentum Builder (TrendingUp)
 * 4: Productive Master (Zap)
 * 5: Goal Master (Target)
 * 6: Regius Champion (Trophy)
 * 7+: Regius Legend (Official Regius Crown)
 */
export const MilestoneEmblem: React.FC<MilestoneEmblemProps> = ({
  level,
  size,
  color,
  strokeWidth = 2.2,
}) => {
  switch (level) {
    case 0:
      return <Compass size={size} color={color} strokeWidth={strokeWidth} />;
    case 1:
      return <Crosshair size={size} color={color} strokeWidth={strokeWidth} />;
    case 2:
      return <Star size={size} color={color} strokeWidth={strokeWidth} />;
    case 3:
      return <TrendingUp size={size} color={color} strokeWidth={strokeWidth} />;
    case 4:
      return <Zap size={size} color={color} strokeWidth={strokeWidth} />;
    case 5:
      return <Target size={size} color={color} strokeWidth={strokeWidth} />;
    case 6:
      return <Trophy size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Crown size={size} color={color} strokeWidth={strokeWidth} />;
  }
};
