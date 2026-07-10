/**
 * Builds the expected Sanity documents for the theological taxonomy from
 * scripts/data/theologicalTaxonomy.ts. Shared by the seed script (writes them)
 * and the verify script (diffs them against the live dataset).
 */
import {
    slugify,
    TAGS,
    TOPICS,
    type SubtopicNode,
    type TopicDef
} from '../data/theologicalTaxonomy';

export interface FlatSubtopic {
    node: SubtopicNode;
    slug: string;
    topicSlug: string;
    parentSlug: string | null;
    order: number;
    depth: number;
}

export type TaxonomyDoc = Record<string, unknown> & { _id: string; _type: string };

export function topicId(slug: string) {
    return `topic-${slug}`;
}
export function subtopicId(slug: string) {
    return `subtopic-${slug}`;
}
export function tagId(slug: string) {
    return `tag-${slug}`;
}

function ref(id: string) {
    return { _type: 'reference' as const, _ref: id, _key: id };
}

function flattenTopic(topic: TopicDef, topicSlug: string): FlatSubtopic[] {
    const out: FlatSubtopic[] = [];

    function walk(
        nodes: SubtopicNode[],
        parentSlug: string | null,
        depth: number,
        inheritedRelated: string[]
    ) {
        nodes.forEach((node, index) => {
            const slug = node.slug ?? slugify(node.title);
            const mergedRelated = [
                ...new Set([...(node.related ?? []), ...inheritedRelated])
            ];
            const normalizedNode: SubtopicNode = {
                ...node,
                ...(mergedRelated.length ? { related: mergedRelated } : {})
            };
            out.push({
                node: normalizedNode,
                slug,
                topicSlug,
                parentSlug,
                order: index + 1,
                depth
            });
            if (node.children?.length) {
                walk(node.children, slug, depth + 1, mergedRelated);
            }
        });
    }

    walk(topic.subtopics, null, 1, []);
    return out;
}

function validate(
    topics: Array<{ def: TopicDef; slug: string }>,
    subtopics: FlatSubtopic[],
    resolveSlug: (slug: string) => string | undefined
) {
    const errors: string[] = [];

    const seen = new Map<string, string>();
    for (const { slug, def } of topics) {
        if (seen.has(slug)) errors.push(`Duplicate slug "${slug}" (${def.title} vs ${seen.get(slug)})`);
        seen.set(slug, `topic: ${def.title}`);
    }
    for (const s of subtopics) {
        if (seen.has(s.slug)) {
            errors.push(`Duplicate slug "${s.slug}" (${s.node.title} vs ${seen.get(s.slug)})`);
        }
        seen.set(s.slug, `subtopic: ${s.node.title}`);
    }

    const checkRefs = (owner: string, field: string, slugs: string[] | undefined) => {
        for (const slug of slugs ?? []) {
            if (!resolveSlug(slug)) {
                errors.push(`${owner}: ${field} references unknown slug "${slug}"`);
            }
        }
    };

    for (const { def, slug } of topics) {
        checkRefs(`topic "${slug}"`, 'related', def.related);
    }
    for (const s of subtopics) {
        const owner = `subtopic "${s.slug}"`;
        checkRefs(owner, 'related', s.node.related);
        checkRefs(owner, 'concerns', s.node.concerns);
        checkRefs(owner, 'additionalParents', s.node.additionalParents);
        for (const tag of s.node.tags ?? []) {
            if (!TAGS.some((t) => (t.slug ?? slugify(t.title)) === tag)) {
                errors.push(`${owner}: tags references unknown tag "${tag}"`);
            }
        }
        const kind = s.node.kind ?? 'doctrine';
        if (kind === 'heresy' && !s.node.concerns?.length) {
            errors.push(`${owner}: heresy is missing "concerns" links`);
        }
        if (kind !== 'heresy' && s.node.concerns?.length) {
            errors.push(`${owner}: only heresies may have "concerns" links`);
        }
        if (s.node.additionalParents?.some((p) => p === s.slug || p === s.parentSlug)) {
            errors.push(`${owner}: additionalParents duplicates self or primary parent`);
        }
    }

    return errors;
}

export interface TaxonomyBuild {
    docs: TaxonomyDoc[];
    errors: string[];
    topics: Array<{ def: TopicDef; slug: string }>;
    subtopics: FlatSubtopic[];
    tags: Array<{ def: { title: string; slug?: string; description?: string }; slug: string }>;
    stats: { topics: number; subtopics: number; tags: number; maxDepth: number; heresies: number };
}

export function buildTaxonomyDocs(): TaxonomyBuild {
    const topics = TOPICS.map((def) => ({ def, slug: def.slug ?? slugify(def.title) }));
    const subtopics = topics.flatMap(({ def, slug }) => flattenTopic(def, slug));
    const tags = TAGS.map((def) => ({ def, slug: def.slug ?? slugify(def.title) }));

    const topicSlugs = new Set(topics.map((t) => t.slug));
    const subtopicSlugs = new Set(subtopics.map((s) => s.slug));
    const resolveSlug = (slug: string): string | undefined => {
        if (topicSlugs.has(slug)) return topicId(slug);
        if (subtopicSlugs.has(slug)) return subtopicId(slug);
        return undefined;
    };

    const errors = validate(topics, subtopics, resolveSlug);

    const docs: TaxonomyDoc[] = [];

    for (const { def, slug } of tags) {
        docs.push({
            _id: tagId(slug),
            _type: 'tag',
            title: def.title,
            slug: { _type: 'slug', current: slug },
            ...(def.description ? { description: def.description } : {})
        });
    }

    topics.forEach(({ def, slug }, index) => {
        docs.push({
            _id: topicId(slug),
            _type: 'topic',
            title: def.title,
            slug: { _type: 'slug', current: slug },
            order: index + 1,
            ...(def.aliases?.length ? { aliases: def.aliases } : {}),
            ...(def.description ? { description: def.description } : {}),
            ...(def.related?.length
                ? { related: def.related.map((r) => ref(resolveSlug(r)!)) }
                : {})
        });
    });

    for (const s of subtopics) {
        docs.push({
            _id: subtopicId(s.slug),
            _type: 'subtopic',
            title: s.node.title,
            slug: { _type: 'slug', current: s.slug },
            kind: s.node.kind ?? 'doctrine',
            topic: { _type: 'reference', _ref: topicId(s.topicSlug) },
            order: s.order,
            ...(s.parentSlug
                ? { parent: { _type: 'reference', _ref: subtopicId(s.parentSlug) } }
                : {}),
            ...(s.node.aliases?.length ? { aliases: s.node.aliases } : {}),
            ...(s.node.description ? { description: s.node.description } : {}),
            ...(s.node.related?.length
                ? { related: s.node.related.map((r) => ref(resolveSlug(r)!)) }
                : {}),
            ...(s.node.concerns?.length
                ? { concerns: s.node.concerns.map((c) => ref(resolveSlug(c)!)) }
                : {}),
            ...(s.node.additionalParents?.length
                ? {
                      additionalParents: s.node.additionalParents.map((p) =>
                          ref(resolveSlug(p)!)
                      )
                  }
                : {}),
            ...(s.node.tags?.length
                ? { tags: s.node.tags.map((t) => ref(tagId(t))) }
                : {})
        });
    }

    return {
        docs,
        errors,
        topics,
        subtopics,
        tags,
        stats: {
            topics: topics.length,
            subtopics: subtopics.length,
            tags: tags.length,
            maxDepth: Math.max(...subtopics.map((s) => s.depth)),
            heresies: subtopics.filter((s) => (s.node.kind ?? 'doctrine') === 'heresy').length
        }
    };
}
