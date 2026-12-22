/** Quotes that were given a new legacy ID after their first pages went live. */
const REASSIGNED_LEGACY_IDS: Record<string, string> = {
    RC055: 'FC191',
    RC056: 'FC192'
};

/** Long slugs that were cut at 80 characters before reaching their legacy ID. */
const TRUNCATED_SLUG_LEGACY_IDS: Record<string, string> = {
    'bryennios-list-translated-by-edmon-gallagher-and-john-meade-the-biblical-canon-l': 'FC510',
    'andrew-horne-the-mirror-of-justices-london-b-quaritch-1895-the-publications-of-t': 'FC533',
    'desiderius-erasmus-translated-by-louis-a-perraud-collected-works-of-erasmus-spir': 'FC575'
};

export function getLegacyIdFromSlug(slug: string): string | null {
    const truncatedMatch = TRUNCATED_SLUG_LEGACY_IDS[slug];
    if (truncatedMatch) return truncatedMatch;

    const legacyId = slug.match(/-([a-z]+\d+)$/i)?.[1].toUpperCase();
    if (!legacyId) return null;

    return REASSIGNED_LEGACY_IDS[legacyId] ?? legacyId;
}
