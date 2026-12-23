import { Button, Group, Text } from '@mantine/core';
import { isQuickFilterActive, type PatristicQuoteQuickFilter } from '@/lib/apologetics/patristicQuoteQuickFilters';
import type { PatristicQuoteFilters } from '@/types/apologetics/patristicQuote';

interface QuoteQuickFiltersProps {
    quickFilters: PatristicQuoteQuickFilter[];
    filters: PatristicQuoteFilters;
    onToggle: (quickFilter: PatristicQuoteQuickFilter) => void;
}

export function QuoteQuickFilters({ quickFilters, filters, onToggle }: QuoteQuickFiltersProps) {
    if (quickFilters.length === 0) return null;

    return (
        <Group gap="xs" mt="md" role="group" aria-labelledby="patristic-quotes-quick-filters-label">
            <Text id="patristic-quotes-quick-filters-label" size="sm" c="dimmed" fw={500}>
                Quick filters
            </Text>
            {quickFilters.map((quickFilter) => {
                const isActive = isQuickFilterActive(quickFilter, filters);
                return (
                    <Button
                        key={quickFilter.label}
                        size="compact-md"
                        variant="light"
                        color="gray"
                        className="patristic-quotes-quick-filter"
                        data-active={isActive || undefined}
                        aria-pressed={isActive}
                        onClick={() => onToggle(quickFilter)}>
                        {quickFilter.label}
                    </Button>
                );
            })}
        </Group>
    );
}
