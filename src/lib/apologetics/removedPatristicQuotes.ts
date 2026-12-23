/**
 * Quotes that were removed, by legacy ID, with the quote their old page address
 * should lead to. `null` leads to the quotes list.
 *
 * Used only once a quote is gone from Sanity, so an ID can be added beforehand.
 */
const REMOVED_PATRISTIC_QUOTES: Record<string, string | null> = {
    FC610: null,
    FC831: null,
    FC832: null,
    FC835: null,
    FC839: null,
    FC841: null,
    FC856: 'FC852', // Clement's own sentence
    FC1013: null,
    FC1016: null,
    FC1018: null,
    FC1021: null,
    FC1035: null,
    FC1046: null,
    FC1047: null,
    FC1048: null,
    FC1049: null,
    FC1051: null,
    FC1052: null,
    FC1053: null,
    FC1055: 'FC1054', // the full clause of the creed
    FC1056: null,
    FC1058: null,
    FC1059: null,
    FC1060: null,
    FC1061: null,
    FC1064: null,
    FC1065: null,
    FC1070: null,
    FC1071: null,
    FC1072: null,
    FC1073: null,
    FC1075: null,
    FC1080: null,
    FC1081: null,
    FC1105: null,
    FC1109: 'FC1110', // Augustine's explanation of the verse
    FC1112: null,
    FC1120: null,
    FC1121: null,
    FC1122: null,
    FC1123: null,
    FC1127: null,
    FC1128: null,
    FC1129: null,
    FC1130: null,
    FC1132: null,
    FC1133: null,
    FC1134: null,
    FC1135: null,
    FC1136: null,
    FC1138: null,
    FC1139: 'FC707', // On the Incarnation, chapter 9
    FC1142: null,
    FC1143: null,
    FC1145: null,
    FC1146: 'FC1147', // the rest of the sentence
    FC1148: null,
    FC1149: null,
    FC1150: null,
    FC1151: null,
    FC1155: null,
    FC1156: null,
    FC1157: null
};

/** Returns the replacement's legacy ID, `null` for the quotes list, or `undefined` if it was not removed. */
export function getRemovedQuoteReplacement(legacyId: string): string | null | undefined {
    return REMOVED_PATRISTIC_QUOTES[legacyId];
}
