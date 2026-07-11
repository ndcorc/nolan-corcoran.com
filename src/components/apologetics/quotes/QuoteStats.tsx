import { Group, Badge } from '@mantine/core';
import { ERA_COLORS, POSITION_COLORS } from '@/lib/apologetics/patristicQuotesTheme';
import type { PatristicQuoteStats } from '@/types/apologetics/patristicQuote';

interface QuoteStatsProps {
    stats: PatristicQuoteStats;
}

/** Position tags which tradition a quote supports; stats describe the opposing side in apologetic use. */
const OPPOSING_POSITION: Record<string, string> = {
    Reformed: 'Roman Catholic',
    'Roman Catholic': 'Reformed'
};

function positionStatLabel(position: string): string {
    if (position === 'Nuanced') return 'nuanced cases';
    const opposing = OPPOSING_POSITION[position];
    return opposing ? `used against ${opposing} position` : `${position} position`;
}

export function QuoteStats({ stats }: QuoteStatsProps) {
    return (
        <Group gap="xs" mt="md">
            {Object.entries(stats.byPosition).map(([position, count]) => {
                const colors = POSITION_COLORS[position] || {};
                return (
                    <Badge
                        key={position}
                        size="lg"
                        variant="light"
                        className="patristic-quote-stat"
                        style={{
                            backgroundColor: colors.bg,
                            color: colors.text,
                            border: colors.border ? `1px solid ${colors.border}` : undefined
                        }}>
                        <strong>{count}</strong> {positionStatLabel(position)}
                    </Badge>
                );
            })}
            {Object.entries(stats.byEra).map(([era, count]) => {
                const colors = ERA_COLORS[era] || {};
                return (
                    <Badge
                        key={era}
                        size="lg"
                        variant="light"
                        className="patristic-quote-stat"
                        style={{ backgroundColor: colors.bg, color: colors.text }}>
                        <strong>{count}</strong> {era}
                    </Badge>
                );
            })}
        </Group>
    );
}
