import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';

/** Why a file as a whole cannot be used. */
export type FlashcardImportFileError =
    | { reason: 'fileTooLarge' | 'notReadable' | 'noRows' | 'collectionTooLarge' | 'changesTooLarge' }
    | { reason: 'unclosedQuote'; row: number }
    | { reason: 'missingColumns'; columns: FlashcardColumnText[] }
    | { reason: 'repeatedColumn'; name: string };

/** Why one row is skipped. The header is row 1. */
export type FlashcardImportRowError =
    | { row: number; reason: 'tooManyValues' }
    | { row: number; reason: 'missingValue'; column: string }
    | { row: number; reason: 'repeatedId'; firstRow: number };

export type FlashcardImportRow = {
    row: number;
    /** The id in the file. Empty when there is none, or when ids are not used. */
    id: string;
    /** What is added when the row matches no card. It has an id of its own. Fields without a value in the file are empty. */
    flashcard: IBaseFlashcard;
    /** The same for flashcards with the same front and back. */
    key: string;
    /** Required columns without a value, with their names in the file. */
    missingValues: { column: FlashcardColumn; name: string }[];
};

/** The file by itself, before it is compared with a collection. */
export type FlashcardImportContent = {
    /** Without the rows in rowErrors. */
    rows: FlashcardImportRow[];
    rowErrors: FlashcardImportRowError[];
    ignoredColumns: string[];
};

/** What an import will do. Each row of the file is counted in exactly one place. */
export type FlashcardImportPreview = {
    newRows: FlashcardImportRow[];
    updates: FlashcardUpdate[];
    unchangedCount: number;
    /** Rows that would add a flashcard that is already in the collection or in an earlier row. */
    duplicateCount: number;
    rowErrors: FlashcardImportRowError[];
    ignoredColumns: string[];
};

export type FlashcardUpdate = {
    /** The card as it is stored now. */
    flashcard: IBaseFlashcard;
    changes: FlashcardChange[];
};

export type FlashcardChange = {
    field: string;
    /** The name of the field, as in FlashcardColumn. */
    text: FlashcardColumnText;
    before: string;
    after: string;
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
