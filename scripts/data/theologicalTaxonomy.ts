/**
 * Canonical definition of the theological taxonomy (topics, subtopics, tags).
 *
 * This file — not the Sanity dataset — is the source of truth for taxonomy
 * *structure*. Seed with `yarn seed:theological-taxonomy` (idempotent:
 * documents get deterministic IDs derived from slugs and are createOrReplace'd).
 *
 * Relationship semantics (SKOS-parallel):
 *   aliases           — synonyms & absorbed terms (skos:altLabel)
 *   children          — parent/child hierarchy (skos:narrower)
 *   related           — peer links, stored one-way, rendered both ways (skos:related)
 *   additionalParents — polyhierarchy escape hatch, use sparingly
 *   concerns          — heresy → the doctrine(s) it disputes (local extension)
 *
 * All slug strings in related/concerns/additionalParents must resolve to a
 * topic or subtopic defined in this file; the seed script validates this.
 */

export type SubtopicKind = 'doctrine' | 'heresy' | 'creed' | 'passage' | 'question' | 'practice';

export interface SubtopicNode {
    title: string;
    /** Defaults to slugify(title). */
    slug?: string;
    aliases?: string[];
    /** Defaults to 'doctrine'. */
    kind?: SubtopicKind;
    /** Slugs of related topics/subtopics (peer links). */
    related?: string[];
    /** Heresy only: slugs of the disputed doctrine(s). */
    concerns?: string[];
    /** Slugs of extra parents (topics or subtopics) beyond the tree position. */
    additionalParents?: string[];
    /** Slugs of editorial tags. */
    tags?: string[];
    description?: string;
    children?: SubtopicNode[];
}

export interface TopicDef {
    title: string;
    slug?: string;
    aliases?: string[];
    description?: string;
    /** Slugs of peer topics. */
    related?: string[];
    subtopics: SubtopicNode[];
}

export interface TagDef {
    title: string;
    slug?: string;
    description?: string;
}

export function slugify(value: string): string {
    return value
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export const TAGS: TagDef[] = [
    {
        title: 'Strange Teachings',
        description: 'Odd or surprising teachings encountered in the sources.'
    },
    {
        title: 'False Accusations',
        description: 'Claims commonly, but wrongly, attributed to the fathers or to Protestants.'
    },
    {
        title: 'Fathers Know Best?',
        description: 'Cases probing the limits of patristic authority.'
    }
];

export const TOPICS: TopicDef[] = [
    {
        title: 'Prolegomena',
        description: 'First principles: knowledge, revelation, and Scripture.',
        subtopics: [
            {
                title: 'Epistemology',
                children: [
                    {
                        title: 'Authority',
                        children: [{ title: 'Implicit Faith' }]
                    }
                ]
            },
            {
                title: 'Theology',
                children: [
                    {
                        title: 'Natural Theology',
                        children: [
                            { title: 'Innate Knowledge of God', related: ['epistemology'] },
                            { title: 'Pagan Antecedents', kind: 'question' }
                        ]
                    },
                    { title: 'Supernatural Theology' }
                ]
            },
            { title: 'Revelation', aliases: ['The Word of God'] },
            {
                title: 'The Holy Scriptures',
                children: [
                    { title: 'The Inerrancy of Scripture' },
                    {
                        title: 'The Sufficiency of Scripture',
                        aliases: ['Sola Scriptura'],
                        related: ['authority'],
                        children: [
                            { title: 'Tradition vs. Scripture' },
                            {
                                title: 'Patristic Fallibility',
                                kind: 'question',
                                tags: ['fathers-know-best']
                            }
                        ]
                    },
                    { title: 'The Perspicuity of Scripture' },
                    {
                        title: 'The Canon of Scripture',
                        children: [
                            { title: 'The Old Testament Canon' },
                            { title: 'The New Testament Canon' },
                            { title: 'The Woman Caught in Adultery', kind: 'passage' }
                        ]
                    }
                ]
            }
        ]
    },
    {
        title: 'God',
        aliases: ['Theology Proper'],
        subtopics: [
            { title: 'The Existence of God' },
            { title: 'The Knowledge of God', related: ['epistemology'] },
            { title: 'The Being of God', aliases: ['The Unity of God', 'Monotheism'] },
            { title: 'The Names of God' },
            { title: 'The Attributes of God' },
            {
                title: 'The Trinity',
                aliases: ['The Persons of God', 'Tri-personality'],
                children: [
                    { title: 'The Holy Spirit', aliases: ['The Deity of the Holy Spirit'] },
                    { title: 'Homoousios', aliases: ['Homoousion', 'Consubstantial'] },
                    { title: 'Person and Hypostasis' },
                    { title: 'The Nicene Creed', kind: 'creed' }
                ]
            },
            {
                title: 'Eternal Generation',
                aliases: ['Generation of the Son'],
                related: ['the-trinity']
            },
            {
                title: 'The Filioque',
                aliases: ['Procession of the Spirit'],
                related: ['the-trinity']
            }
        ]
    },
    {
        title: 'The Works of God',
        aliases: ['The Acts of God'],
        subtopics: [
            {
                title: 'The Decree of God',
                children: [
                    {
                        title: 'Predestination',
                        children: [
                            { title: 'Election' },
                            { title: 'Unconditional Election' }
                        ]
                    },
                    {
                        title: 'The Execution of the Decree of God',
                        aliases: ["The Effects of God's Decree"]
                    }
                ]
            },
            {
                title: 'Creation',
                children: [
                    {
                        title: 'Angels',
                        aliases: ['Angelology', 'The Angel of the Lord'],
                        children: [
                            {
                                title: 'Angelic Hierarchy',
                                aliases: ['Nine Choirs', 'Angelic Orders'],
                                kind: 'question'
                            }
                        ]
                    },
                    { title: 'Man', aliases: ['Anthropology'] }
                ]
            },
            { title: 'Providence' }
        ]
    },
    {
        title: 'Covenant Theology',
        description:
            'The covenantal framework. The Covenant of Redemption is unfolded under the Christ topic; the Covenant of Grace under Salvation.',
        related: ['christ', 'salvation'],
        subtopics: [
            {
                title: 'The Covenant of Works',
                children: [
                    {
                        title: 'The Law',
                        children: [
                            { title: 'The Moral Law' },
                            { title: 'The Ceremonial Law' },
                            { title: 'The Judicial Law' }
                        ]
                    },
                    {
                        title: 'Sin',
                        children: [
                            { title: 'The Fall' },
                            {
                                title: 'Original Sin',
                                children: [{ title: 'Total Depravity', aliases: ['Depravity of Man'] }]
                            },
                            { title: 'Actual Sin' }
                        ]
                    },
                    {
                        title: 'Free Will',
                        children: [
                            { title: 'The Bondage of the Will' },
                            {
                                title: 'Synergism',
                                kind: 'question',
                                aliases: ['Prevenient Grace', 'Semi-Pelagianism']
                            }
                        ]
                    }
                ]
            },
            { title: 'The Covenant of Redemption', related: ['christ'] },
            { title: 'The Covenant of Grace', related: ['salvation'] }
        ]
    },
    {
        title: 'Christ',
        aliases: ['Christology'],
        subtopics: [
            {
                title: 'The Person of Christ',
                children: [
                    { title: 'The Deity of Christ', aliases: ['The Divinity of Christ'] },
                    { title: 'The Incarnation' },
                    { title: 'The Two Natures of Christ', aliases: ['The Hypostatic Union', 'Chalcedon'] },
                    { title: 'Theotokos', aliases: ['Mother of God'] }
                ]
            },
            {
                title: 'The Offices of Christ',
                children: [
                    { title: 'The Prophetical Office' },
                    {
                        title: 'The Priestly Office',
                        children: [
                            { title: 'The Oblation of Christ' },
                            { title: 'The Intercession of Christ' },
                            { title: 'Christ the Sole Mediator', aliases: ['Mediator'] }
                        ]
                    },
                    { title: 'The Kingly Office' }
                ]
            },
            {
                title: 'The Work of Christ',
                children: [
                    {
                        title: 'The Estates of Christ',
                        children: [
                            {
                                title: 'The Humiliation of Christ',
                                children: [
                                    { title: 'The Conception of Christ' },
                                    { title: 'The Birth of Christ' },
                                    { title: 'The Life of Christ' },
                                    { title: 'The Passion of Christ' },
                                    { title: 'The Death of Christ', aliases: ['The Crucifixion'] },
                                    { title: 'The Burial of Christ' },
                                    { title: "Christ's Descent into Hell" },
                                    { title: 'The Satisfaction of Christ' },
                                    {
                                        title: 'The Atonement of Christ',
                                        children: [
                                            { title: 'Penal Substitutionary Atonement' },
                                            {
                                                title: 'Limited/Definite Atonement',
                                                aliases: ['Particular Redemption']
                                            },
                                            {
                                                title: 'Ransom Theory',
                                                kind: 'question',
                                                aliases: ['Ransom to Satan']
                                            },
                                            {
                                                title: 'Moral Influence Theory',
                                                kind: 'question'
                                            }
                                        ]
                                    }
                                ]
                            },
                            {
                                title: 'The Exaltation of Christ',
                                children: [
                                    { title: 'The Resurrection of Christ' },
                                    { title: 'The Ascension of Christ' },
                                    {
                                        title: 'The Session of Christ',
                                        additionalParents: ['eschatology']
                                    }
                                ]
                            }
                        ]
                    }
                ]
            }
        ]
    },
    {
        title: 'Salvation',
        aliases: ['Soteriology'],
        subtopics: [
            { title: 'The Gospel' },
            {
                title: 'The Ordo Salutis',
                aliases: ['The Order of Salvation'],
                children: [
                    { title: 'Mystical Union with Christ' },
                    { title: 'Duplex Gratia', aliases: ['Double Grace'] },
                    {
                        title: 'Calling',
                        aliases: ['Vocation'],
                        children: [
                            { title: 'Effectual Calling' },
                            { title: 'Irresistible Grace' }
                        ]
                    },
                    { title: 'Regeneration' },
                    { title: 'Faith' },
                    {
                        title: 'Justification',
                        children: [
                            {
                                title: 'Sola Fide',
                                aliases: ['Justification by Faith Alone'],
                                related: ['faith']
                            },
                            {
                                title: 'Solus Christus',
                                aliases: ['Sola Christos'],
                                related: ['the-work-of-christ']
                            },
                            {
                                title: 'Sola Scriptura',
                                related: ['the-sufficiency-of-scripture', 'authority']
                            },
                            { title: 'Imputed Righteousness', aliases: ['Imputation'] },
                            { title: 'Sola Gratia', aliases: ['Grace Alone'] }
                        ]
                    },
                    { title: 'Reconciliation' },
                    { title: 'Adoption' },
                    { title: 'Christian Liberty' },
                    { title: 'Sanctification' },
                    { title: 'Repentance' },
                    { title: 'Conversion' },
                    {
                        title: 'Good Works',
                        children: [
                            { title: 'Supererogation', kind: 'question' }
                        ]
                    },
                    {
                        title: 'Perseverance',
                        aliases: ['The Perseverance of the Saints'],
                        children: [{ title: 'Assurance', aliases: ['Assurance of Faith'] }]
                    },
                    { title: 'Glorification' }
                ]
            },
            { title: 'Infant Salvation', kind: 'question' }
        ]
    },
    {
        title: 'The Church, Sacraments & State',
        aliases: ['Ecclesiology'],
        subtopics: [
            {
                title: 'The Church',
                children: [
                    {
                        title: 'No Salvation Outside the Church',
                        aliases: ['Extra Ecclesiam Nulla Salus']
                    },
                    { title: 'The Visible Church' },
                    { title: 'The Church as the Kingdom of God' },
                    {
                        title: 'Polity',
                        children: [
                            { title: 'Monarchical Episcopacy' },
                            { title: 'Councils', aliases: ['Ecumenical Councils'] }
                        ]
                    },
                    {
                        title: 'The Papacy',
                        children: [{ title: 'Papal Primacy', aliases: ['Papal Supremacy'] }]
                    },
                    { title: 'The Rock of Matthew 16:18', kind: 'passage' },
                    { title: 'Apostolic Succession' }
                ]
            },
            {
                title: 'The Sacraments',
                children: [
                    {
                        title: 'Baptism',
                        children: [
                            { title: 'Infant Baptism' },
                            { title: "Believer's Baptism" },
                            {
                                title: 'Baptismal Regeneration',
                                related: ['regeneration', 'the-ordo-salutis']
                            }
                        ]
                    },
                    {
                        title: "The Lord's Supper",
                        aliases: ['The Eucharist'],
                        children: [
                            { title: 'Real Presence' },
                            { title: 'Figurative Language', aliases: ['Spiritual Eating'] },
                            {
                                title: 'Transubstantiation',
                                kind: 'question',
                                aliases: ['Against Transubstantiation']
                            }
                        ]
                    }
                ]
            },
            { title: 'The Civil Magistrate', aliases: ['The State'] }
        ]
    },
    {
        title: 'The Christian Life',
        subtopics: [
            { title: 'Religion' },
            {
                title: 'Worship',
                children: [
                    {
                        title: "Lord's Day Worship",
                        kind: 'practice',
                        children: [
                            { title: 'Fasting', kind: 'practice' },
                            { title: 'Liturgical Practice', kind: 'practice' },
                            { title: 'The Sign of the Cross', kind: 'practice' }
                        ]
                    },
                    {
                        title: 'Images',
                        kind: 'practice',
                        children: [{ title: 'Iconoclasm', kind: 'practice' }]
                    }
                ]
            },
            {
                title: 'Moral Issues',
                related: ['the-moral-law'],
                children: [
                    { title: 'Abortion', kind: 'question' },
                    { title: 'Homosexuality', kind: 'question' },
                    {
                        title: 'The Law of Continence',
                        kind: 'practice',
                        children: [{ title: 'Marriage & Celibacy', kind: 'practice' }]
                    }
                ]
            },
            { title: 'Prayer', kind: 'practice' },
            { title: 'Virtues' }
        ]
    },
    {
        title: 'Mariology & Dulia',
        subtopics: [
            { title: 'The Perpetual Virginity of Mary' },
            { title: 'The Sinfulness of Mary' },
            { title: 'The Bodily Assumption of Mary' },
            {
                title: 'Praying to Mary & the Saints',
                kind: 'practice',
                children: [
                    { title: 'Invocation of the Saints', aliases: ['Invocation'] },
                    { title: 'Commemoration of the Saints', aliases: ['Commemoration'] },
                    { title: 'The Merits of the Saints', aliases: ['Merits of Saints'] }
                ]
            }
        ]
    },
    {
        title: 'Eschatology',
        subtopics: [
            { title: 'Death' },
            {
                title: 'The Intermediate State',
                children: [
                    { title: 'The Subterranean Intermediate State' },
                    { title: 'Purgatory' },
                    { title: 'Souls Cannot Return', kind: 'question' }
                ]
            },
            { title: 'The Millennial Kingdom' },
            {
                title: 'The Second Coming of Christ',
                additionalParents: ['the-exaltation-of-christ']
            },
            { title: 'The General Resurrection' },
            {
                title: 'The Final Judgment',
                additionalParents: ['the-exaltation-of-christ']
            },
            {
                title: 'The Final Estate',
                aliases: ['The Eternal Estate'],
                children: [{ title: 'Heaven' }, { title: 'Hell' }]
            }
        ]
    },
    {
        title: 'Heresies & Schisms',
        description:
            'Canonical home of every heresy and schism. Each entry links back to the doctrine(s) it disputes via "concerns".',
        subtopics: [
            { title: 'Arianism', kind: 'heresy', concerns: ['the-trinity', 'the-deity-of-christ'] },
            { title: 'Modalism', kind: 'heresy', concerns: ['the-trinity'] },
            { title: 'Binitarianism', kind: 'heresy', concerns: ['the-trinity'] },
            { title: 'Adoptionism', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Montanism', kind: 'heresy', concerns: ['revelation', 'the-holy-spirit'] },
            { title: 'Logos Christology', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Nestorianism', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Apollinarianism', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Monophysitism', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Monotheletism', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Docetism', kind: 'heresy', concerns: ['the-person-of-christ'] },
            { title: 'Novatianism', kind: 'heresy', concerns: ['the-church'] },
            { title: 'Donatism', kind: 'heresy', concerns: ['the-church'] },
            {
                title: 'Gnosticism',
                kind: 'heresy',
                concerns: ['the-canon-of-scripture', 'creation']
            },
            {
                title: 'Marcionism',
                kind: 'heresy',
                concerns: ['the-canon-of-scripture', 'creation']
            },
            { title: 'Catharism', kind: 'heresy', concerns: ['the-church'] },
            { title: 'Paulicianism', kind: 'heresy', concerns: ['the-church'] },
            { title: 'Bogomilism', kind: 'heresy', concerns: ['the-church'] },
            { title: 'Universalism', kind: 'heresy', concerns: ['hell', 'the-final-judgment'] }
        ]
    }
];
