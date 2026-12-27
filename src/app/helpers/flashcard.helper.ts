import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';
import { IDefinitionFlashcard } from '../models/documents/flashcards/definition-flashcard.interface';
import { ITranslationFlashcard } from '../models/documents/flashcards/translation-flashcard.interface';
import { FlashcardUpdate } from '../types/flashcard-import.type';

export function getCreationTime({ createdAt }: IBaseFlashcard): number {
    return (createdAt instanceof Date ? createdAt : createdAt.toDate()).getTime();
}

/** Returns a new list. */
export function sortFromOldest(flashcards: IBaseFlashcard[]): IBaseFlashcard[] {
    return [...flashcards].sort((a, b) => getCreationTime(a) - getCreationTime(b));
}

/** Changes only the fields named in the updates. Updates of cards that are not in the list are left out. */
export function applyUpdates(flashcards: IBaseFlashcard[], updates: FlashcardUpdate[]): IBaseFlashcard[] {
    const changesById = new Map(updates.map(({ flashcard, changes }) => [flashcard.id, changes]));

    return flashcards.map((flashcard) => {
        const changes = changesById.get(flashcard.id) ?? [];
        return { ...flashcard, ...Object.fromEntries(changes.map(({ field, after }) => [field, after])) };
    });
}

export function getFrontsideFlashcardHeader(flashcard: IBaseFlashcard): string {
    if ((flashcard as IDefinitionFlashcard).term) {
        return (flashcard as IDefinitionFlashcard).term;
    } else {
        return (flashcard as ITranslationFlashcard).word;
    }
}

export function getFrontsideFlashcardBody(flashcard: IBaseFlashcard): string {
    if ((flashcard as ITranslationFlashcard).sentence) {
        return (flashcard as ITranslationFlashcard).sentence ?? '';
    } else {
        return '';
    }
}

export function getBacksideFlashcardHeader(flashcard: IBaseFlashcard): string {
    if ((flashcard as ITranslationFlashcard).translation) {
        return (flashcard as ITranslationFlashcard).translation;
    } else {
        return '';
    }
}

export function getBacksideFlashcardBody(flashcard: IBaseFlashcard): string {
    if ((flashcard as ITranslationFlashcard).translatedSentence) {
        return (flashcard as ITranslationFlashcard).translatedSentence ?? '';
    } else {
        return (flashcard as IDefinitionFlashcard).definition;
    }
}
