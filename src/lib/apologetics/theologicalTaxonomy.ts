import type { SanityTheologicalTaxonomy } from '@/types/sanity';

export interface TaxonomyTopic {
    title: string;
    slug: string;
    order: number;
    aliases: string[];
}

export interface TaxonomySubtopic {
    title: string;
    slug: string;
    order: number;
    topicSlug: string;
    parentSlug: string | null;
    kind: string;
    aliases: string[];
}

export interface TheologicalTaxonomy {
    topics: TaxonomyTopic[];
    subtopics: TaxonomySubtopic[];
}

export interface TaxonomyFilterOption {
    value: string;
    label: string;
}

export interface TaxonomySubtopicFilterOption extends TaxonomyFilterOption {
    topicSlug: string;
}

export function mapTheologicalTaxonomy(data: SanityTheologicalTaxonomy): TheologicalTaxonomy {
    return {
        topics: data.topics.map((topic) => ({
            title: topic.title,
            slug: topic.slug,
            order: topic.order,
            aliases: topic.aliases ?? []
        })),
        subtopics: data.subtopics.map((subtopic) => ({
            title: subtopic.title,
            slug: subtopic.slug,
            order: subtopic.order,
            topicSlug: subtopic.topicSlug,
            parentSlug: subtopic.parentSlug ?? null,
            kind: subtopic.kind ?? 'doctrine',
            aliases: subtopic.aliases ?? []
        }))
    };
}

/** Depth-first order within a topic for stable subtopic sorting. */
export function compareTaxonomySubtopics(
    a: Pick<TaxonomySubtopic, 'slug' | 'topicSlug' | 'order' | 'parentSlug'>,
    b: Pick<TaxonomySubtopic, 'slug' | 'topicSlug' | 'order' | 'parentSlug'>,
    taxonomy: TheologicalTaxonomy
): number {
    const topicA = taxonomy.topics.find((topic) => topic.slug === a.topicSlug);
    const topicB = taxonomy.topics.find((topic) => topic.slug === b.topicSlug);
    const topicOrderA = topicA?.order ?? Number.MAX_SAFE_INTEGER;
    const topicOrderB = topicB?.order ?? Number.MAX_SAFE_INTEGER;
    if (topicOrderA !== topicOrderB) return topicOrderA - topicOrderB;

    const rank = (subtopic: Pick<TaxonomySubtopic, 'slug' | 'parentSlug'>) => {
        const chain: string[] = [];
        let current = subtopic;
        const seen = new Set<string>();
        while (current) {
            if (seen.has(current.slug)) break;
            seen.add(current.slug);
            chain.unshift(current.slug);
            if (!current.parentSlug) break;
            const parent = taxonomy.subtopics.find((item) => item.slug === current.parentSlug);
            if (!parent) break;
            current = parent;
        }
        return chain;
    };

    const chainA = rank(a);
    const chainB = rank(b);
    const length = Math.max(chainA.length, chainB.length);
    for (let index = 0; index < length; index++) {
        const slugA = chainA[index];
        const slugB = chainB[index];
        if (slugA === slugB) continue;
        if (!slugA) return -1;
        if (!slugB) return 1;
        const nodeA = taxonomy.subtopics.find((item) => item.slug === slugA);
        const nodeB = taxonomy.subtopics.find((item) => item.slug === slugB);
        return (nodeA?.order ?? 0) - (nodeB?.order ?? 0);
    }

    return a.order - b.order;
}

export function buildTaxonomyFilterOptions(
    taxonomy: TheologicalTaxonomy,
    usedTopicSlugs: Set<string>,
    usedSubtopicSlugs: Set<string>
): {
    topics: TaxonomyFilterOption[];
    subtopics: TaxonomySubtopicFilterOption[];
} {
    const topics = taxonomy.topics
        .filter((topic) => usedTopicSlugs.has(topic.slug))
        .map((topic) => ({ value: topic.slug, label: topic.title }));

    const subtopics = taxonomy.subtopics
        .filter((subtopic) => usedSubtopicSlugs.has(subtopic.slug))
        .sort((a, b) => compareTaxonomySubtopics(a, b, taxonomy))
        .map((subtopic) => ({
            value: subtopic.slug,
            label: subtopic.title,
            topicSlug: subtopic.topicSlug
        }));

    return { topics, subtopics };
}

export function filterSubtopicOptionsForTopic(
    subtopics: TaxonomySubtopicFilterOption[],
    topicSlug: string | null
): TaxonomySubtopicFilterOption[] {
    if (!topicSlug) return subtopics;
    return subtopics.filter((subtopic) => subtopic.topicSlug === topicSlug);
}
