import Papers from '@/components/Papers';
import { TAB } from '@/lib/papers';

export const metadata = {
  title: `${TAB} · GATE CS full papers · CrackGATE CSE`,
  description: 'GATE CS 2022 to 2026 full papers (2026 CS1, CS2, 2025 CS1, CS2, 2024 CS1, CS2, 2023, 2022) with answers, short explanations and tricks. 2026 CS1 is free; ₹10 opens the other 7 for 4 days.',
};
export default function Page() { return <Papers />; }
