import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';

/** Why a file as a whole cannot be used. */
export type FlashcardImportFileError =
    | { reason: 'fileTooLarge' | 'notReadable' | 'noRows' | 'collectionTooLarge' }
    | { reason: 'unclosedQuote'; row: number }
    | { reason: 'missingColumns'; columns: FlashcardColumnText[] }
    | { reason: 'repeatedColumn'; name: string };

/** Why one row is skipped. The header is row 1. */
export type FlashcardImportRowError =
    | { row: number; reason: 'tooManyValues' }
    | { row: number; reason: 'missingValue'; column: string };

export type FlashcardImportRow = {
    flashcard: IBaseFlashcard;
    /** The same for flashcards with the same front and back. */
    key: string;
    size: number;
};

export type FlashcardImportContent = {
    /** Correct rows, without those repeated in the file. */
    rows: FlashcardImportRow[];
    repeatedRows: number;
    rowErrors: FlashcardImportRowError[];
    ignoredColumns: string[];
};

/** The key of the column's name in the language resource. */
export type FlashcardColumnText =
    | 'definitionFlashcardTerm'
    | 'definitionFlashcardDefinition'
    | 'translationFlashcardWord'
    | 'translationFlashcardSentence'
    | 'translationFlashcardTranslation'
    | 'translationFlashcardTranslatedSentence';

export type FlashcardColumn = {
    field: string;
    /** Accepted in the first row of a file, in both languages. */
    names: string[];
    required: boolean;
    /** Edited in a one-line field, which would remove line breaks and run the words together. */
    singleLine: boolean;
    text: FlashcardColumnText;
};
