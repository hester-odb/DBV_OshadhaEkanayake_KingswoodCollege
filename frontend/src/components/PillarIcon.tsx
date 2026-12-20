import {
  Clock,
  HeartHandshake,
  KeyRound,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PillarId } from '../core/pillarCatalog';

interface PillarIconProps {
  pillarId: PillarId;
  size?: number;
}

export function PillarIcon({ pillarId, size = 20 }: PillarIconProps) {
  switch (pillarId) {
    case 'digital-rules':
      return <ShieldCheck size={size} />;
    case 'kindness-lab':
      return <HeartHandshake size={size} />;
    case 'screen-balance':
      return <Clock size={size} />;
    case 'scam-forensics':
      return <ScanSearch size={size} />;
    case 'password-vault':
      return <KeyRound size={size} />;
    case 'digital-detox':
      return <Sparkles size={size} />;
  }
}
