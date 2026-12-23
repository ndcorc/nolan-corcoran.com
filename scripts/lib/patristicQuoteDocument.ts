import { plainTextToPatristicQuoteBlocks } from '../../src/lib/apologetics/patristicQuoteText';
import { resolvePatristicEra } from '../../src/lib/apologetics/patristicQuotesEras';
import { normalizePatristicFatherTitle } from '../../src/lib/apologetics/patristicFatherAliases';
import type { QuotePosition } from '../../src/lib/apologetics/patristicQuotePositions';
import { parseDiedSort, type PatristicQuoteCsvRow } from './patristicQuotesCsv';
import { patristicVocabularyReference } from './patristicVocabulary';
import { taxonomySubtopicReferences, type PatristicQuoteTaxonomyEntry } from './patristicQuoteTaxonomyCsv';
import {
    loadQuotePositionReviews,
    parseQuotePositions,
    positionReferences,
    quotePositionId
} from './patristicQuotePositionsCsv';

/** The approved positions of a reviewed quote, and the CSV's Position column for the rest. */
export function resolvePositions(rows: PatristicQuoteCsvRow[]): Map<string, QuotePosition[]> {
    const reviews = loadQuotePositionReviews(rows);
    const errors: string[] = [];
    const positions = new Map(
        rows.map((row) => {
            const id = row.ID.trim();
            return [id, reviews.get(id)?.approved ?? parseQuotePositions(row.Position, id, errors)] as const;
        })
    );
    if (errors.length > 0) throw new Error(errors.join('\n'));
    return positions;
}

export function toSanityDocument(
    row: PatristicQuoteCsvRow,
    placement: PatristicQuoteTaxonomyEntry,
    positions: QuotePosition[]
) {
    const legacyId = row.ID.trim();
    const father = normalizePatristicFatherTitle(row.Father);
    const era = resolvePatristicEra(father, row.Era);

    return {
        _id: `patristicQuote-${legacyId.toLowerCase()}`,
        _type: 'patristicQuote' as const,
        legacyId,
        slug: { _type: 'slug' as const, current: placement.slug },
        father: patristicVocabularyReference('patristicFather', father),
        died: row.Died_AD.trim(),
        diedSort: parseDiedSort(row.Died_AD),
        era: patristicVocabularyReference('patristicEra', era),
        sourceWork: patristicVocabularyReference('patristicWork', row.Source_Work),
        sourceRef: row.Source_Ref.trim(),
        quoteText: plainTextToPatristicQuoteBlocks(row.Quote_Text.trim()),
        taxonomySubtopics: taxonomySubtopicReferences(placement.subtopics),
        positions: positionReferences(positions.map(quotePositionId)),
        book: patristicVocabularyReference('patristicSource', row.Book),
        section: row.Section.trim(),
        notes: row.Notes.trim()
    };
}
