/**
 * Utility to generate a random 10-character alphanumeric uppercase ID (e.g. "7A9K3N8P2X").
 * Uses crypto.getRandomValues for cryptographically secure, collision-resistant generation.
 */
const ALPHANUMERIC_UPPER = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function generateId(length = 10): string {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    let result = "";
    const charsLength = ALPHANUMERIC_UPPER.length;
    for (let i = 0; i < length; i++) {
        result += ALPHANUMERIC_UPPER[bytes[i] % charsLength];
    }
    return result;
}
