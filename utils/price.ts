/**
 * Extracts the amount from displayed price text,
 * e.g. "$29.99" -> 29.99, "Item total: $39.98" -> 39.98.
 */
export function parsePrice(text: string): number {
    const match = text.match(/\$(\d+(?:\.\d+)?)/);
    if (!match) {
        throw new Error(`Could not find a price in "${text}"`);
    }
    return Number(match[1]);
}