export interface TranslateResponse {
    translatedText: string;
    detectedLanguage?: {
        confidence: number;
        language: string;
    };
}
export interface LTReplacement {
    value: string;
}

export interface LTMatch {
    message: string;
    shortMessage: string;
    offset: number;
    length: number;
    replacements: LTReplacement[];
    context: {
        text: string;
        offset: number;
        length: number;
    };
    rule: {
        id: string;
        description: string;
        category: {
            id: string;
            name: string;
        };
    };
}

export interface CheckResponse {
    language: {
        name: string;
        code: string;
    };
    matches: LTMatch[];
}

export async function translateText(text: string, source: string = 'auto', target: string = 'en'): Promise<TranslateResponse> {
    const resp = await fetch('/api/translate', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json'},
       body: JSON.stringify({
         q: text, source, target, format: 'text',
       }),
    });

    if (!resp.ok) {
        throw new Error(`Translate error (${resp.status})`);
    }
    return resp.json();
}

export async function checkGrammar(text: string, language: string = 'auto'): Promise<CheckResponse> {
    // Manually URL-encoded in a POST body to support long texts without URL length limits.
    const body = `text=${encodeURIComponent(text)}&language=${encodeURIComponent(language)}`;

    const resp = await fetch('/api/check', {
       method: 'POST',
       headers: { 'Content-Type': 'application/x-www-form-urlencoded'},
        body,
    });

    if (!resp.ok) {
        throw new Error(`Check failed (${resp.status})`);
    }
    return resp.json();
}

export function applyAllSuggestions(text: string, matches: LTMatch[]): string {
    //  sort from the end to the beginning so as not to shift the offsets
    const sorted = [...matches]
        .filter((m) => m.replacements.length > 0)
        .sort((a, b) => b.offset - a.offset);

    let result = text;
    for (const match of sorted) {
        const offset = match.offset;
        const length = match.length;
        const replacements = match.replacements;

        const before = result.slice(0, offset);
        const after = result.slice(offset + length);
        result = `${before}${replacements[0].value}${after}`;
    }
    return result;
}