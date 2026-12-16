/**
 * Rules for non-standard Khmer spellings: real words whose spelling differs from the
 * standard form. The grammar checker marks them, and the spell checker leaves them to it.
 */

/** Maps each non-standard spelling to its standard form. */
export type SpellingRules = Map<string, { standard: string; alternatives: string[] }>;

// Check if text contains Khmer characters
function containsKhmer(text: string): boolean {
    return /[\u1780-\u17FF]/.test(text);
}

// Clean a word by removing invisible characters, punctuation, and trimming.
// IMPORTANT: This must handle all punctuation that might be attached to words,
// including guillemets («»), smart quotes, and other typographic characters.
// Without this, words like «អោយ or អស់»។ would fail dictionary lookups.
// NOTE: ៗ (U+17D7) is removed here for dictionary lookup, but preserved during replacement via extractPunctuation.
export function cleanKhmerWord(text: string): string {
    return text
        .replace(/[\u200B\u200C\u200D\u2060]/g, '') // zero-width chars
        .replace(/[\u17D4-\u17DA]/g, '') // Khmer punctuation (។ ៕ ៖ ៗ ៘ ៙ ៚)
        .replace(/[.,!?;:'"()\[\]{}]/g, '') // common punctuation
        .replace(/[«»‹›""'']/g, '') // guillemets and smart quotes
        .replace(/[–—…]/g, '') // en-dash, em-dash, ellipsis
        .trim();
}

/**
 * Parse the multiple spellings file format:
 * - Lines starting with # are comments
 * - Format: alternative1|alternative2|...=standardized
 * - Or: alternative=standardized (for two-word mappings)
 */
export function parseSpellingRules(content: string): SpellingRules {
    const rules: SpellingRules = new Map();

    const lines = content.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();

        // Skip empty lines and comments
        if (!trimmed || trimmed.startsWith('#')) continue;

        // Parse the rule: alternatives=standard
        const [alternativesPart, standard] = trimmed.split('=');
        if (!alternativesPart || !standard) continue;

        const alternatives = alternativesPart.split('|').map(s => s.trim()).filter(Boolean);
        const standardized = standard.trim();

        // Map each alternative to the standardized spelling
        for (const alt of alternatives) {
            rules.set(alt, { standard: standardized, alternatives });
        }
    }

    return rules;
}

/**
 * Whether the grammar checker marks this text as a non-standard spelling.
 */
export function hasNonStandardSpelling(text: string, spellingRules: SpellingRules): boolean {
    // Split text by whitespace AND ZWSP to get individual words
    const words = text.split(/[\s\u200B]+/).filter(w => w.length > 0);

    return words.some((word) => {
        // Clean the word to remove punctuation before dictionary lookup
        const cleanWord = cleanKhmerWord(word);
        if (!cleanWord || !containsKhmer(cleanWord)) return false;

        const rule = spellingRules.get(cleanWord);
        return rule !== undefined && rule.standard !== cleanWord;
    });
}
