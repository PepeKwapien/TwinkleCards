import { createDefinitionFlashcard, createTranslationFlashcard } from '../testing/firebase-fakes';
import { determineCollectionTypeBasedOnFlashcard } from './collection-type.helper';
import {
    getBacksideFlashcardBody,
    getBacksideFlashcardHeader,
    getFrontsideFlashcardBody,
    getFrontsideFlashcardHeader
} from './flashcard.helper';

describe('flashcard helpers', () => {
    it('reads a definition flashcard', () => {
        const flashcard = createDefinitionFlashcard('1', 'Cat', 'an animal');

        expect(determineCollectionTypeBasedOnFlashcard(flashcard)).toBe('definition');
        expect(getFrontsideFlashcardHeader(flashcard)).toBe('Cat');
        expect(getFrontsideFlashcardBody(flashcard)).toBe('');
        expect(getBacksideFlashcardHeader(flashcard)).toBe('');
        expect(getBacksideFlashcardBody(flashcard)).toBe('an animal');
    });

    it('reads a translation flashcard', () => {
        const flashcard = createTranslationFlashcard('1', 'neko', 'cat');

        expect(determineCollectionTypeBasedOnFlashcard(flashcard)).toBe('translation');
        expect(getFrontsideFlashcardHeader(flashcard)).toBe('neko');
        expect(getFrontsideFlashcardBody(flashcard)).toBe('sentence');
        expect(getBacksideFlashcardHeader(flashcard)).toBe('cat');
        expect(getBacksideFlashcardBody(flashcard)).toBe('translated sentence');
    });
});
