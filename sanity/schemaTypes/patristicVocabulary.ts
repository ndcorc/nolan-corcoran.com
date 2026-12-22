import { defineField, defineType } from 'sanity';

function definePatristicVocabulary(name: string, title: string) {
    return defineType({
        name,
        title,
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
                options: {
                    source: 'title',
                    maxLength: 96
                },
                validation: (Rule) => Rule.required()
            })
        ],
        preview: {
            select: { title: 'title' }
        }
    });
}

export const patristicFather = defineType({
    name: 'patristicFather',
    title: 'Father',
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
            options: {
                source: 'title',
                maxLength: 96
            },
            validation: (Rule) => Rule.required()
        }),
        defineField({
            name: 'aliases',
            title: 'Aliases',
            type: 'array',
            of: [{ type: 'string' }],
            description:
                'Alternate names for search. Searchable in the quote browser but not shown as separate Father filter options.'
        })
    ],
    preview: {
        select: { title: 'title', aliases: 'aliases' },
        prepare({ title, aliases }) {
            const aliasList = (aliases as string[] | undefined)?.filter(Boolean) ?? [];
            return {
                title,
                subtitle: aliasList.length > 0 ? `aka ${aliasList.join(', ')}` : undefined
            };
        }
    }
});
export const patristicEra = definePatristicVocabulary('patristicEra', 'Era');
export const patristicSource = definePatristicVocabulary('patristicSource', 'Source');
export const patristicWork = definePatristicVocabulary('patristicWork', 'Work');
export const patristicPosition = definePatristicVocabulary('patristicPosition', 'Position');

export const PATRISTIC_VOCABULARY_TYPES = [
    'patristicEra',
    'patristicFather',
    'patristicSource',
    'patristicWork',
    'patristicPosition'
] as const;

export type PatristicVocabularyType = (typeof PATRISTIC_VOCABULARY_TYPES)[number];

export const PATRISTIC_QUOTE_TYPES = ['patristicQuote', ...PATRISTIC_VOCABULARY_TYPES] as const;

export function defineVocabularyReferenceField(
    name: string,
    title: string,
    to: PatristicVocabularyType,
    required = false
) {
    if (required) {
        return defineField({
            name,
            title,
            type: 'reference',
            to: [{ type: to }],
            options: {
                disableNew: false
            },
            validation: (Rule) => Rule.required()
        });
    }

    return defineField({
        name,
        title,
        type: 'reference',
        to: [{ type: to }],
        options: {
            disableNew: false
        }
    });
}
