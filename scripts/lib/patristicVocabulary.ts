import {
    getPatristicFatherAliases,
    normalizePatristicFatherTitle
} from '@/lib/apologetics/patristicFatherAliases';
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
