import { ILanguareResource } from '../language/language-resource.interface';
import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';
import { CollectionType } from '../types/collection-type.type';
import { writeCsv } from './csv.helper';
import { FLASHCARD_COLUMNS, getText, ID_COLUMN } from './flashcard-import.helper';
import { sortFromOldest } from './flashcard.helper';

/** The text of a CSV file with all the flashcards. Importing it unedited changes nothing. */
export function writeFlashcards(flashcards: IBaseFlashcard[], type: CollectionType, texts: ILanguareResource): string {
    const columns = FLASHCARD_COLUMNS[type];
    const header = [ID_COLUMN, ...columns.map(({ text }) => texts[text])];
    const rows = sortFromOldest(flashcards).map((flashcard) => [
        flashcard.id,
        ...columns.map((column) => getText(flashcard, column))
    ]);

    return writeCsv([header, ...rows], texts.csvSeparator);
}

/** The collection's name without the characters that file names cannot contain in some system. */
export function getCsvFileName(collectionName: string, fallback: string): string {
    const name = collectionName
        .replace(/[\\/:*?"<>|\p{Cc}]/gu, ' ')
        .replace(/\s+/g, ' ')
        // A dot at the start would hide the file
        .replace(/^[. ]+|[. ]+$/g, '');

    return `${name || fallback}.csv`;
}
