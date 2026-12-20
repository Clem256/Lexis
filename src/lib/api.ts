export interface TranslateResponse {
    translatedText: string;
    detectedLanguage?: {
        confidence: number;
        language: string;
    };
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

