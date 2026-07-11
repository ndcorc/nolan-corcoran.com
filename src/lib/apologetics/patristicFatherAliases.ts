/**
 * Canonical Father titles and searchable aliases.
 *
 * Aliases are stored on patristicFather documents in Sanity and used for search /
 * Father-filter lookup. They do not appear as separate filter options.
 */
export const PATRISTIC_FATHER_CANONICAL_ALIASES: Record<string, string[]> = {
    'Origen of Alexandria': ['Origen'],
    'Basil of Caesarea': ['Basil the Great'],
    'Anselm of Canterbury': ['Anselm'],
    'Robert Bellarmine': ['Bellarmine'],
    'John Chrysostom': ['Chrysostom'],
    'Fulgentius of Ruspe': ['Fulgentius'],
    'Saint Gregory the Theologian': [
        'Gregory of Nazianzus',
        'Nazianzene (Gregory of Nazianzus)'
    ],
    'Gregory Nyssen': ['Gregory of Nyssa', 'Nyssenus (Gregory of Nyssa)'],
    'Theodoret of Cyrus': ['Theodoret'],
    'Theophylact of Ohrid': [],
    'Radulphus Flaviacensis': ['Radulphus'],
    'Rabanus of Mainz': ['Rabanus Maurus', 'Hrabanus', 'Rhabanus'],
    'Eusebius of Caesarea': ['Eusebius', 'Eusebius Pamphilius'],
    'Ambrose of Milan': ['Ambrose'],
    'Ignatius of Antioch': ['Ignatius', 'Ignatius Theophorus'],
    'Clement of Alexandria': ['Clemens Alexandrinus'],
    Bede: ['Bede the Venerable'],
    Barnabas: ['Epistle of Barnabas']
};

/** Import-only normalizations (typo / legacy spellings). Not stored as searchable aliases. */
export const PATRISTIC_FATHER_IMPORT_ALIASES: Record<string, string> = {
    'Theophylact of Ochrid': 'Theophylact of Ohrid',
    Theophilact: 'Theophylact of Ohrid',
    Theophylact: 'Theophylact of Ohrid'
};

/** Citation strings accidentally stored as Father titles → canonical title. */
export const PATRISTIC_FATHER_MALFORMED_TITLES: Record<string, string> = {
    '- Desiderius Erasmus, Translated By Louis A. Perraud, Collected Works of Erasmus: Spiritualia And Pastoralia, Explanatio Symboli Apostolorum (1533), University of Toronto Press, Lbv 1173a / Asd V-1 278, Pg. 333, Link: Https://books.google.com/books?id=aa-9iteqn-mc&lpg=pa231&pg=pa333#v=onepage&q&f=true':
        'Desiderius Erasmus',
    '- Andrew Horne, the Mirror of Justices, London: B. Quaritch (1895), the Publications of the Selden Society: Volume Vii, Pg. 2-3, Link: Https://archive.org/details/mirrorofjustices00hornrich/page/2/mode/1up':
        'Andrew Horne',
    '- Bryennios List, Translated By Edmon Gallagher And John Meade, the Biblical Canon Lists From Early Christianity: Texts And Analysis, Oxford University Press (2017), Pg. 71-72.':
        'Bryennios List'
};

/** Rename malformed titles without merging into another existing Father document. */
export const PATRISTIC_FATHER_TITLE_FIXES: Record<string, string> = {
    'Joseppus –': 'Joseph the Christian',
    '"on Canonical And Non-canonical Books"': 'On Canonical and Non-Canonical Books',
    '“on Canonical And Non-canonical Books”': 'On Canonical and Non-Canonical Books',
    "'the Sixty Books'": 'The Sixty Books',
    '‘the Sixty Books’': 'The Sixty Books'
};

function buildMergeMap(): Record<string, string> {
    const map: Record<string, string> = {
        ...PATRISTIC_FATHER_MALFORMED_TITLES,
        ...PATRISTIC_FATHER_IMPORT_ALIASES
    };

    for (const [canonical, aliases] of Object.entries(PATRISTIC_FATHER_CANONICAL_ALIASES)) {
        for (const alias of aliases) {
            map[alias] = canonical;
        }
    }

    return map;
}

export const PATRISTIC_FATHER_MERGE_MAP: Record<string, string> = buildMergeMap();

export function getPatristicFatherAliases(canonicalTitle: string): string[] {
    return PATRISTIC_FATHER_CANONICAL_ALIASES[canonicalTitle.trim()] ?? [];
}

export function isMalformedFatherTitle(title: string): boolean {
    const trimmed = title.trim();
    if (!trimmed) return true;

    return (
        trimmed.startsWith('- ') ||
        trimmed.includes('Link:') ||
        /\bTranslated By\b/i.test(trimmed) ||
        /^["'“‘].*["'”’]$/.test(trimmed) ||
        / –$/.test(trimmed)
    );
}

export function inferCanonicalFatherTitle(title: string): string | null {
    const trimmed = title.trim();
    if (!trimmed) return null;

    if (PATRISTIC_FATHER_MERGE_MAP[trimmed]) {
        return PATRISTIC_FATHER_MERGE_MAP[trimmed];
    }

    if (PATRISTIC_FATHER_TITLE_FIXES[trimmed]) {
        return PATRISTIC_FATHER_TITLE_FIXES[trimmed];
    }

    if (trimmed.startsWith('- ')) {
        const authorPart = trimmed.slice(2).split(',')[0]?.trim();
        if (authorPart) return authorPart;
    }

    return null;
}

export function normalizePatristicFatherTitle(title: string): string {
    return inferCanonicalFatherTitle(title) ?? title.trim();
}
