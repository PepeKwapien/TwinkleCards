import { Timestamp } from '@angular/fire/firestore';
import { getStoredSize } from './document-size.helper';

describe('getStoredSize', () => {
    it('counts text in UTF-8 bytes', () => {
        expect(getStoredSize('abc')).toBe(4);
        expect(getStoredSize('żó')).toBe(5);
        expect(getStoredSize('星')).toBe(4);
    });

    it('counts the names and values of nested fields', () => {
        expect(getStoredSize({ id: 'a', createdAt: new Date() })).toBe(32 + 3 + 2 + 10 + 8);
        expect(getStoredSize({ createdAt: Timestamp.now() })).toBe(32 + 10 + 8);
        expect(getStoredSize({ list: ['a', 'b'], on: true, off: null })).toBe(32 + 5 + 4 + 3 + 1 + 4 + 1);
    });
});
