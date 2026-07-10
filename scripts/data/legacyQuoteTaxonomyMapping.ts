/**
 * Maps legacy patristic quote labels (CSV Topic / canonicalized Subtopics)
 * to slugs in the new theological taxonomy (scripts/data/theologicalTaxonomy.ts).
 *
 * Subtopic labels are matched AFTER canonicalizePatristicSubtopics has run,
 * so only canonical labels need entries here. The assign script fails if a
 * label in the CSV has no mapping, so this file is guaranteed exhaustive.
 */

/** Legacy CSV `Topic` column → new subtopic slug. */
export const LEGACY_TOPIC_TO_SUBTOPIC: Record<string, string> = {
    Atonement: 'the-atonement-of-christ',
    'Justification by Faith Alone': 'sola-fide',
    'The Sufficiency of Scripture': 'the-sufficiency-of-scripture',
    'The Old Testament Canon': 'the-old-testament-canon',
    Predestination: 'predestination',
    'Original Sin': 'original-sin',
    'The Trinity': 'the-trinity',
    'The Perspicuity of Scripture': 'the-perspicuity-of-scripture',
    'The New Testament Canon': 'the-new-testament-canon',
    'Particular Redemption': 'limited-definite-atonement',
    'The Eucharist': 'the-lords-supper',
    Purgatory: 'purgatory',
    Images: 'images',
    'The Rock': 'the-rock-of-matthew-16-18',
    'The Inerrancy of Scripture': 'the-inerrancy-of-scripture',
    "The Lord's Day Worship": 'lords-day-worship',
    'Praying to Mary and the Saints': 'praying-to-mary-and-the-saints',
    Christology: 'the-person-of-christ',
    'The Law of Continence': 'the-law-of-continence',
    'The Church': 'the-church',
    'Natural Theology': 'natural-theology'
};

/** Canonical subtopic label → new subtopic slug. */
export const LEGACY_SUBTOPIC_TO_SUBTOPIC: Record<string, string> = {
    // Scripture
    'Sola Scriptura': 'sola-scriptura',
    'Tradition vs. Scripture': 'tradition-vs-scripture',
    'Patristic Fallibility': 'patristic-fallibility',
    'Implicit Faith': 'implicit-faith',
    'Inerrancy of Scripture': 'the-inerrancy-of-scripture',
    'Perspicuity of Scripture': 'the-perspicuity-of-scripture',
    'Old Testament Canon': 'the-old-testament-canon',
    'New Testament Canon': 'the-new-testament-canon',

    // Trinity
    'Tri-personality': 'the-trinity',
    Homoousios: 'homoousios',
    'Person and Hypostasis': 'person-and-hypostasis',
    'Procession of the Spirit': 'the-filioque',
    'Eternal Generation': 'eternal-generation',

    // Christology
    'Two Natures': 'the-two-natures-of-christ',
    Theotokos: 'theotokos',
    Incarnation: 'the-incarnation',
    'Divinity of Christ': 'the-deity-of-christ',
    Mediator: 'christ-the-sole-mediator',
    'Against Ransom to Satan': 'ransom-theory',
    'Against Moral Influence': 'moral-influence-theory',

    // Atonement
    'Penal Substitution': 'penal-substitutionary-atonement',
    Humiliation: 'the-humiliation-of-christ',
    Satisfaction: 'the-satisfaction-of-christ',
    'Limited Atonement': 'limited-definite-atonement',

    // Justification / ordo salutis
    'Justification by Faith Alone': 'sola-fide',
    'Sola Fide': 'sola-fide',
    'Sola Gratia': 'sola-gratia',
    'Imputed Righteousness': 'imputed-righteousness',
    Assurance: 'assurance',
    'Perseverance of the Saints': 'perseverance',
    Supererogation: 'supererogation',

    // Predestination / doctrines of grace
    Election: 'election',
    'Unconditional Election': 'unconditional-election',
    'Effectual Calling': 'effectual-calling',
    'Irresistible Grace': 'irresistible-grace',

    // Sin / will
    'Bondage of the Will': 'the-bondage-of-the-will',
    'Total Depravity': 'total-depravity',
    Synergism: 'synergism',
    'Original Sin': 'original-sin',

    // Church
    'Extra Ecclesiam Nulla Salus': 'no-salvation-outside-the-church',
    'Visible Church': 'the-visible-church',
    'Church as Kingdom of God': 'the-church-as-the-kingdom-of-god',
    'Papal Primacy': 'papal-primacy',
    Councils: 'councils',
    'Matthew 16:18': 'the-rock-of-matthew-16-18',

    // Images / angels
    Iconoclasm: 'iconoclasm',
    'Nine Choirs': 'angelic-hierarchy',
    'Sola Deo Gloria': 'worship',

    // Mary / saints
    Invocation: 'invocation-of-the-saints',
    Commemoration: 'commemoration-of-the-saints',
    'Merits of Saints': 'the-merits-of-the-saints',

    // Eucharist
    'Real Presence': 'real-presence',
    'Figurative Language': 'figurative-language',
    'Against Transubstantiation': 'transubstantiation',

    // Worship / practices
    Fasting: 'fasting',
    'Liturgical Practice': 'liturgical-practice',
    'Sign of the Cross': 'the-sign-of-the-cross',
    'Marriage & Celibacy': 'marriage-and-celibacy',

    // Purgatory / afterlife
    'Intermediate State': 'the-intermediate-state',
    'Souls Cannot Return': 'souls-cannot-return',
    'Eschatological Purging': 'purgatory',

    // Natural theology
    'Innate Knowledge of God': 'innate-knowledge-of-god',
    Pagan: 'pagan-antecedents'
};
