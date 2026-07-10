/**
 * Theological taxonomy: topic (loci), subtopic (doctrines etc.), tag (editorial themes).
 *
 * Field names deliberately parallel SKOS so the model can be migrated to a
 * standards-compliant tool (or the Sanity Taxonomy Manager plugin) if ever needed:
 *   title  = skos:prefLabel     aliases           = skos:altLabel
 *   parent = skos:broader       additionalParents = skos:broader (polyhierarchy)
 *   related = skos:related      description       = skos:scopeNote
 * `kind` and `concerns` are local extensions (heresy → disputed doctrine).
 */
import { defineField, defineType } from 'sanity';

export const SUBTOPIC_KINDS = [
    { title: 'Doctrine', value: 'doctrine' },
    { title: 'Heresy / Schism', value: 'heresy' },
    { title: 'Creed', value: 'creed' },
    { title: 'Passage / Text-critical Case', value: 'passage' },
    { title: 'Question / Issue', value: 'question' },
    { title: 'Practice', value: 'practice' }
] as const;

export const TAXONOMY_TYPES = ['topic', 'subtopic', 'tag'] as const;

const aliasesField = defineField({
    name: 'aliases',
    title: 'Aliases',
    type: 'array',
    of: [{ type: 'string' }],
    description: 'Synonyms and absorbed terms (e.g. "Soteriology" for Salvation). Searchable.'
});

const descriptionField = defineField({
    name: 'description',
    title: 'Description',
    type: 'text',
    rows: 3
});

const orderField = defineField({
    name: 'order',
    title: 'Order',
    type: 'number',
    description: 'Manual sort order among siblings.'
});

export const topic = defineType({
    name: 'topic',
    title: 'Theology Topic',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (Rule) => Rule.required()
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: { source: 'title', maxLength: 96 },
            validation: (Rule) => Rule.required()
        }),
        aliasesField,
        descriptionField,
        orderField,
        defineField({
            name: 'related',
            title: 'Related Topics',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'topic' }] }],
            description: 'Peer topics (e.g. Covenant Theology ↔ Christ). Stored once, rendered both ways.'
        })
    ],
    orderings: [
        {
            title: 'Manual Order',
            name: 'orderAsc',
            by: [{ field: 'order', direction: 'asc' }]
        }
    ],
    preview: {
        select: { title: 'title', order: 'order' },
        prepare({ title, order }) {
            return { title, subtitle: order != null ? `#${order}` : undefined };
        }
    }
});

export const subtopic = defineType({
    name: 'subtopic',
    title: 'Theology Subtopic',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (Rule) => Rule.required()
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: { source: 'title', maxLength: 96 },
            validation: (Rule) => Rule.required()
        }),
        aliasesField,
        defineField({
            name: 'kind',
            title: 'Kind',
            type: 'string',
            options: { list: [...SUBTOPIC_KINDS], layout: 'radio' },
            initialValue: 'doctrine',
            validation: (Rule) => Rule.required()
        }),
        defineField({
            name: 'topic',
            title: 'Topic',
            type: 'reference',
            to: [{ type: 'topic' }],
            description: 'Canonical home. Every subtopic belongs to exactly one topic.',
            validation: (Rule) => Rule.required()
        }),
        defineField({
            name: 'parent',
            title: 'Parent Subtopic',
            type: 'reference',
            to: [{ type: 'subtopic' }],
            description: 'Omit for subtopics that sit directly under their topic.',
            options: {
                filter: ({ document }) => {
                    const topicRef = (document.topic as { _ref?: string } | undefined)?._ref;
                    return {
                        filter: 'topic._ref == $topicId && _id != $selfId',
                        params: {
                            topicId: topicRef ?? '',
                            selfId: document._id.replace(/^drafts\./, '')
                        }
                    };
                }
            }
        }),
        defineField({
            name: 'additionalParents',
            title: 'Additional Parents',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'subtopic' }, { type: 'topic' }] }],
            description:
                'Polyhierarchy escape hatch — use sparingly (e.g. The Second Coming under both Eschatology and the Exaltation of Christ).'
        }),
        defineField({
            name: 'related',
            title: 'Related',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'subtopic' }, { type: 'topic' }] }],
            description:
                'Peer links that are not parent/child (e.g. Baptismal Regeneration → Regeneration). Stored once, rendered both ways.'
        }),
        defineField({
            name: 'concerns',
            title: 'Concerns (Disputed Doctrines)',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'subtopic' }, { type: 'topic' }] }],
            description: 'For heresies/schisms: the doctrine(s) this deviates from.',
            hidden: ({ document }) => document?.kind !== 'heresy',
            validation: (Rule) =>
                Rule.custom((value, context) => {
                    const kind = (context.document as { kind?: string } | undefined)?.kind;
                    if (kind === 'heresy' && (!value || value.length === 0)) {
                        return 'Heresies should reference the doctrine(s) they dispute.';
                    }
                    if (kind !== 'heresy' && value && value.length > 0) {
                        return 'Only heresies/schisms should have "concerns" links.';
                    }
                    return true;
                }).warning()
        }),
        defineField({
            name: 'tags',
            title: 'Tags',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'tag' }] }],
            description: 'Editorial themes (e.g. Strange Teachings). Not for doctrinal relationships.'
        }),
        descriptionField,
        orderField
    ],
    orderings: [
        {
            title: 'Manual Order',
            name: 'orderAsc',
            by: [{ field: 'order', direction: 'asc' }]
        },
        {
            title: 'Title, A → Z',
            name: 'titleAsc',
            by: [{ field: 'title', direction: 'asc' }]
        }
    ],
    preview: {
        select: {
            title: 'title',
            kind: 'kind',
            topicTitle: 'topic.title',
            parentTitle: 'parent.title'
        },
        prepare({ title, kind, topicTitle, parentTitle }) {
            const path = [topicTitle, parentTitle].filter(Boolean).join(' › ');
            const kindLabel = kind && kind !== 'doctrine' ? ` · ${kind}` : '';
            return { title, subtitle: `${path}${kindLabel}` };
        }
    }
});

export const tag = defineType({
    name: 'tag',
    title: 'Theology Tag',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Title',
            type: 'string',
            validation: (Rule) => Rule.required()
        }),
        defineField({
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: { source: 'title', maxLength: 96 },
            validation: (Rule) => Rule.required()
        }),
        descriptionField
    ],
    preview: {
        select: { title: 'title' }
    }
});
