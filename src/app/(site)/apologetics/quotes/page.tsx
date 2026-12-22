import { Box, Text, Title } from '@mantine/core';
import { PatristicQuotesAppLoader } from '@/components/apologetics/quotes/PatristicQuotesAppLoader';
import {
    getCachedPatristicQuotes,
    getCachedTheologicalTaxonomy
} from '@/lib/sanity/patristicQuotes.cache';

export const revalidate = false;

export default async function QuotesPage() {
    const [quotes, taxonomy] = await Promise.all([
        getCachedPatristicQuotes(),
        getCachedTheologicalTaxonomy()
    ]);

    return (
        <Box p={{ base: 'md', md: 'xl' }} maw={1200} mx="auto">
            <Title order={1} size="h2" mb="xs">
                Quotes
            </Title>
            <Text c="dimmed" mb="lg" style={{ fontSize: '18px' }}>
                Quotations from early church fathers and other primary sources, indexed from historical
                Reformed theological works.
            </Text>
            <PatristicQuotesAppLoader quotes={quotes} taxonomy={taxonomy} />
        </Box>
    );
}
