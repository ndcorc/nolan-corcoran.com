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

export function buildSubtopicChildrenMap(
    taxonomy: TheologicalTaxonomy
): Map<string, string[]> {
    const children = new Map<string, string[]>();

    for (const subtopic of taxonomy.subtopics) {
        if (!subtopic.parentSlug) continue;
        const siblings = children.get(subtopic.parentSlug) ?? [];
        siblings.push(subtopic.slug);
        children.set(subtopic.parentSlug, siblings);
    }

    return children;
}

/** Returns the slug and all descendant slugs in the subtopic tree. */
export function getDescendantSlugs(
    slug: string,
    childrenMap: Map<string, string[]>
): Set<string> {
    const descendants = new Set<string>([slug]);
    const queue = [slug];

    while (queue.length > 0) {
        const current = queue.pop()!;
        for (const childSlug of childrenMap.get(current) ?? []) {
            if (descendants.has(childSlug)) continue;
            descendants.add(childSlug);
            queue.push(childSlug);
        }
    }

    return descendants;
}

export function expandSubtopicFilterSlugs(
    selectedSlugs: string[],
    childrenMap: Map<string, string[]>
): Set<string> {
    const expanded = new Set<string>();
    for (const slug of selectedSlugs) {
        for (const descendant of getDescendantSlugs(slug, childrenMap)) {
            expanded.add(descendant);
        }
    }
    return expanded;
}

export function buildTaxonomyFilterOptions(
    taxonomy: TheologicalTaxonomy,
    usedTopicSlugs: Set<string>
): {
    topics: TaxonomyFilterOption[];
    subtopics: TaxonomySubtopicFilterOption[];
} {
    const topics = taxonomy.topics
        .filter((topic) => usedTopicSlugs.has(topic.slug))
        .map((topic) => ({ value: topic.slug, label: topic.title }));

    const subtopics = taxonomy.subtopics
        .filter((subtopic) => usedTopicSlugs.has(subtopic.topicSlug))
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

/** Slugs assigned on quotes plus every ancestor subtopic (for filter dropdowns). */
export function collectFilterableSubtopicSlugs(
    assignedSlugs: string[],
    taxonomy: TheologicalTaxonomy
): Set<string> {
    const subtopicBySlug = new Map(taxonomy.subtopics.map((subtopic) => [subtopic.slug, subtopic]));
    const slugs = new Set<string>();

    for (const slug of assignedSlugs) {
        let currentSlug: string | null = slug;
        const seen = new Set<string>();

        while (currentSlug && !seen.has(currentSlug)) {
            seen.add(currentSlug);
            slugs.add(currentSlug);
            currentSlug = subtopicBySlug.get(currentSlug)?.parentSlug ?? null;
        }
    }

    return slugs;
}
