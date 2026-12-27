import { Timestamp } from '@angular/fire/firestore';

const encoder = new TextEncoder();

/**
 * The number of bytes a value takes in a Firestore document.
 * See https://firebase.google.com/docs/firestore/storage-size
 * The emulator does not count the 32 bytes of each nested object, so it accepts somewhat larger documents.
 */
export function getStoredSize(value: unknown): number {
    if (typeof value === 'string') {
        return encoder.encode(value).length + 1;
    }

    if (typeof value === 'number' || value instanceof Date || value instanceof Timestamp) {
        return 8;
    }

    if (Array.isArray(value)) {
        return value.reduce<number>((size, item) => size + getStoredSize(item), 0);
    }

    if (typeof value === 'object' && value !== null) {
        return Object.entries(value).reduce((size, [name, item]) => size + getStoredSize(name) + getStoredSize(item), 32);
    }

    return 1;
}
