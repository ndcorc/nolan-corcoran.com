import type { SanityClient } from '@sanity/client';
import { getPatristicFatherAliases, normalizePatristicFatherTitle } from '@/lib/apologetics/patristicFatherAliases';
import { slugify } from './patristicQuotesCsv';

export const PATRISTIC_VOCABULARY_TYPES = [
    'patristicEra',
    'patristicFather',
    'patristicSource',
    'patristicWork',
    'patristicPosition'
] as const;

export type PatristicVocabularyType = (typeof PATRISTIC_VOCABULARY_TYPES)[number];

export function patristicVocabularyId(type: PatristicVocabularyType, title: string): string {
    return `${type}-${slugify(title)}`;
}

export function patristicVocabularyDocument(type: PatristicVocabularyType, title: string) {
    const trimmed = (type === 'patristicFather' ? normalizePatristicFatherTitle(title) : title).trim();
    const doc: {
        _id: string;
        _type: PatristicVocabularyType;
        title: string;
        slug: { _type: 'slug'; current: string };
        aliases?: string[];
    } = {
        _id: patristicVocabularyId(type, trimmed),
        _type: type,
        title: trimmed,
        slug: { _type: 'slug' as const, current: slugify(trimmed) }
    };

    if (type === 'patristicFather') {
        const aliases = getPatristicFatherAliases(trimmed);
        if (aliases.length > 0) {
            doc.aliases = aliases;
        }
    }

    return doc;
}

export function patristicVocabularyReference(type: PatristicVocabularyType, title: string) {
    const trimmed = (type === 'patristicFather' ? normalizePatristicFatherTitle(title) : title).trim();
    if (!trimmed) return undefined;

    return {
        _type: 'reference' as const,
        _ref: patristicVocabularyId(type, trimmed)
    };
}

type PatristicVocabularyDocument = ReturnType<typeof patristicVocabularyDocument>;

/**
 * Matches label documents to the ones in Sanity by title, since some have another ID there.
 * `refs` gives the ID to point to for each wanted `_id`; `toCreate` holds the labels that are new.
 */
export async function resolvePatristicVocabulary(client: SanityClient, wanted: PatristicVocabularyDocument[]) {
    const existing = await client.fetch<Array<{ _id: string; _type: string; title: string }>>(
        '*[_type in $types && !(_id in path("drafts.**"))] { _id, _type, title }',
        { types: [...PATRISTIC_VOCABULARY_TYPES] }
    );
    const refs = new Map<string, string>();
    const toCreate = new Map<string, PatristicVocabularyDocument>();
    const problems: string[] = [];

    for (const doc of wanted) {
        const sameTitle = existing.filter((e) => e._type === doc._type && e.title === doc.title);
        const match = sameTitle.find((e) => e._id === doc._id) ?? sameTitle[0];
        const sameId = existing.find((e) => e._id === doc._id);
        if (match) refs.set(doc._id, match._id);
        else if (sameId) problems.push(`${doc._id} exists as "${sameId.title}", not "${doc.title}"`);
        else {
            refs.set(doc._id, doc._id);
            toCreate.set(doc._id, doc);
        }
    }
    return { refs, toCreate: [...toCreate.values()], problems };
}
