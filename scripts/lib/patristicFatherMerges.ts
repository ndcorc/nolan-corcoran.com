/**
 * Re-exports shared Father alias configuration for migration scripts.
 */
export {
    getPatristicFatherAliases,
    inferCanonicalFatherTitle,
    isMalformedFatherTitle,
    normalizePatristicFatherTitle,
    PATRISTIC_FATHER_CANONICAL_ALIASES,
    PATRISTIC_FATHER_IMPORT_ALIASES,
    PATRISTIC_FATHER_MERGE_MAP,
    PATRISTIC_FATHER_MALFORMED_TITLES,
    PATRISTIC_FATHER_TITLE_FIXES
} from '../../src/lib/apologetics/patristicFatherAliases';
