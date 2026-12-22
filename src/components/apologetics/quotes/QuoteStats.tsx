import { Group, Badge, Text } from '@mantine/core';
import { ERA_COLORS, POSITION_COLORS } from '@/lib/apologetics/patristicQuotesTheme';
import type { QuotePosition } from '@/lib/apologetics/patristicQuotePositions';
import type { PatristicQuoteStats } from '@/types/apologetics/patristicQuote';

interface QuoteStatsProps {
    stats: PatristicQuoteStats;
}

function positionStatLabel(position: QuotePosition, count: number): string {
    if (position === 'Nuanced') return count === 1 ? 'nuanced case' : 'nuanced cases';
    return `${count === 1 ? 'supports' : 'support'} the ${position} position`;
}

export function QuoteStats({ stats }: QuoteStatsProps) {
    return (
        <Group gap="xs" mt="md">
            {stats.byPosition.map(({ position, count }) => {
                const colors = POSITION_COLORS[position];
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
                        <strong>{count}</strong> {positionStatLabel(position, count)}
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
            {stats.hasSharedPositions ? (
                <Text size="sm" c="dimmed" w="100%">
                    A quotation can support more than one position, so the position counts overlap.
                </Text>
            ) : null}
        </Group>
    );
}
