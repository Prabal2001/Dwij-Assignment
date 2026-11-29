export function parsePrice(text: string): number {
    return parseFloat(text.split('$')[1]);
}