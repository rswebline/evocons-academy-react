import { Brain, Building2, ChartNoAxesColumnIncreasing, ShieldCheck, Users } from 'lucide-react';

const visuals = {
  AI: { theme: 'ai', Icon: Brain },
  DATA: { theme: 'data', Icon: ChartNoAxesColumnIncreasing },
  CYBER: { theme: 'cyber', Icon: ShieldCheck },
  BTR: { theme: 'business', Icon: Building2 },
};

export function jobFamilyVisual(code) {
  return Object.hasOwn(visuals, code) ? visuals[code] : { theme: 'ai', Icon: Users };
}
