import type { StructureResolver } from 'sanity/structure';
import { apiVersion } from './env';
import { PATRISTIC_QUOTE_TYPES } from './schemaTypes/patristicVocabulary';
import { TAXONOMY_TYPES } from './schemaTypes/taxonomy';

function subtopicQuotesList(S: Parameters<StructureResolver>[0], subtopicId: string) {
    return S.documentList()
        .title('Quotes')
        .schemaType('patristicQuote')
        .filter('_type == "patristicQuote" && references($subtopicId)')
        .params({ subtopicId })
        .defaultOrdering([{ field: 'legacyId', direction: 'asc' }]);
}

/** Opens a taxonomy subtopic on its quotes, with the subtopic itself one click away. */
function subtopicPane(S: Parameters<StructureResolver>[0], context: Parameters<StructureResolver>[1]) {
    return async (subtopicId: string) => {
        const client = context.getClient({ apiVersion });
        const title = await client.fetch<string | null>(`*[_id == $id][0].title`, {
            id: subtopicId
        });

        return S.list()
            .title(title ?? 'Subtopic')
            .items([
                S.listItem().title('Quotes').child(subtopicQuotesList(S, subtopicId)),
                S.listItem()
                    .title('Edit Subtopic')
                    .child(S.document().schemaType('subtopic').documentId(subtopicId))
            ]);
    };
}

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S, context) =>
    S.list()
        .title('Content')
        .items([
            S.listItem()
                .title('Patristic Quotes')
                .child(
                    S.list()
                        .title('Patristic Quotes')
                        .items([
                            S.listItem()
                                .title('Quotes')
                                .child(
                                    S.documentTypeList('patristicQuote').title('Patristic Quotes')
                                ),
                            S.divider(),
                            S.listItem()
                                .title('Era')
                                .child(S.documentTypeList('patristicEra').title('Eras')),
                            S.listItem()
                                .title('Father')
                                .child(S.documentTypeList('patristicFather').title('Fathers')),
                            S.listItem()
                                .title('Source')
                                .child(S.documentTypeList('patristicSource').title('Sources')),
                            S.listItem()
                                .title('Work')
                                .child(S.documentTypeList('patristicWork').title('Works')),
                            S.listItem()
                                .title('Position')
                                .child(S.documentTypeList('patristicPosition').title('Positions'))
                        ])
                ),
            S.listItem()
                .title('Theological Taxonomy')
                .child(
                    S.list()
                        .title('Theological Taxonomy')
                        .items([
                            S.listItem().title('Topics').child(async () => {
                                const client = context.getClient({ apiVersion });
                                const topics = await client.fetch<
                                    Array<{ _id: string; title: string }>
                                >('*[_type == "topic"] | order(order asc){ _id, title }');

                                return S.list()
                                    .title('Topics')
                                    .items(
                                        topics.map((topic) =>
                                            S.listItem()
                                                .id(topic._id)
                                                .title(topic.title)
                                                .child(
                                                    S.list()
                                                        .title(topic.title)
                                                        .items([
                                                            S.listItem()
                                                                .title('Subtopics')
                                                                .child(
                                                                    S.documentList()
                                                                        .title('Subtopics')
                                                                        .schemaType('subtopic')
                                                                        .filter(
                                                                            '_type == "subtopic" && topic._ref == $topicId'
                                                                        )
                                                                        .params({
                                                                            topicId: topic._id
                                                                        })
                                                                        .defaultOrdering([
                                                                            {
                                                                                field: 'order',
                                                                                direction: 'asc'
                                                                            }
                                                                        ])
                                                                        .child(
                                                                            subtopicPane(S, context)
                                                                        )
                                                                ),
                                                            S.listItem()
                                                                .title('Edit Topic')
                                                                .child(
                                                                    S.document()
                                                                        .schemaType('topic')
                                                                        .documentId(topic._id)
                                                                )
                                                        ])
                                                )
                                        )
                                    );
                            }),
                            S.listItem()
                                .title('All Subtopics')
                                .child(
                                    S.documentTypeList('subtopic')
                                        .title('All Subtopics')
                                        .child(subtopicPane(S, context))
                                ),
                            S.listItem()
                                .title('Heresies & Schisms')
                                .child(
                                    S.documentList()
                                        .title('Heresies & Schisms')
                                        .schemaType('subtopic')
                                        .filter('_type == "subtopic" && kind == "heresy"')
                                        .defaultOrdering([{ field: 'title', direction: 'asc' }])
                                ),
                            S.listItem()
                                .title('Tags')
                                .child(S.documentTypeList('tag').title('Tags'))
                        ])
                ),
            ...S.documentTypeListItems().filter((item) => {
                const id = item.getId?.() ?? '';
                return (
                    !PATRISTIC_QUOTE_TYPES.includes(id as (typeof PATRISTIC_QUOTE_TYPES)[number]) &&
                    !TAXONOMY_TYPES.includes(id as (typeof TAXONOMY_TYPES)[number])
                );
            })
        ]);
