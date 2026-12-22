import { QuoteBadge } from './QuoteBadge';
import { POSITION_COLORS } from '@/lib/apologetics/patristicQuotesTheme';
import type { QuotePosition } from '@/lib/apologetics/patristicQuotePositions';

/** One badge per position; the parent lays them out. */
export function QuotePositionBadges({ positions }: { positions: QuotePosition[] }) {
    return positions.map((position) => (
        <QuoteBadge key={position} label={position} style={POSITION_COLORS[position]} />
    ));
}
