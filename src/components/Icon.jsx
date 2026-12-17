import {
  PartyPopper, Bath, Flower2, Sparkles, CalendarCheck, Users, Smile, Award,
  UtensilsCrossed, ChefHat, ShieldCheck, Clock, HeartHandshake,
} from 'lucide-react';

const MAP = {
  party: PartyPopper,
  bath: Bath,
  flower: Flower2,
  sparkles: Sparkles,
  calendar: CalendarCheck,
  users: Users,
  smile: Smile,
  award: Award,
  plate: UtensilsCrossed,
  chef: ChefHat,
  shield: ShieldCheck,
  clock: Clock,
  heart: HeartHandshake,
};

export default function Icon({ name, size = 24, strokeWidth = 1.6 }) {
  const Cmp = MAP[name] || Sparkles;
  return <Cmp size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
