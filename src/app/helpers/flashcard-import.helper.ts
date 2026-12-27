import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';
import { CollectionType } from '../types/collection-type.type';
import {
    FlashcardColumn,
    FlashcardImportContent,
    FlashcardImportFileError,
    FlashcardImportRow,
    FlashcardImportRowError
} from '../types/flashcard-import.type';
import { parseCsv } from './csv.helper';
import { getStoredSize } from './document-size.helper';
import { uid } from './uid.helper';

const SEPARATORS = [',', ';', '\t'];

export const FLASHCARD_COLUMNS: Record<CollectionType, FlashcardColumn[]> = {
    definition: [
        { field: 'term', names: ['term', 'termin'], required: true, singleLine: true, text: 'definitionFlashcardTerm' },
        {
            field: 'definition',
            names: ['definition', 'definicja'],
            required: true,
            singleLine: false,
            text: 'definitionFlashcardDefinition'
        }
    ],
    translation: [
        { field: 'word', names: ['word', 'słowo'], required: true, singleLine: true, text: 'translationFlashcardWord' },
        {
            field: 'sentence',
            names: ['sentence', 'example sentence', 'zdanie', 'przykładowe zdanie'],
            required: false,
            singleLine: false,
            text: 'translationFlashcardSentence'
        },
        {
            field: 'translation',
            names: ['translation', 'tłumaczenie'],
            required: true,
            singleLine: true,
            text: 'translationFlashcardTranslation'
        },
        {
            field: 'translatedSentence',
            names: ['translated sentence', 'przetłumaczone zdanie'],
            required: false,
            singleLine: false,
            text: 'translationFlashcardTranslatedSentence'
        }
    ]
};

/** The same for flashcards that count as duplicates: the front and back are compared, but not the sentences. */
export function getFlashcardKey(flashcard: IBaseFlashcard, type: CollectionType): string {
    const fields = flashcard as unknown as Record<string, string | undefined>;

    return JSON.stringify(
        FLASHCARD_COLUMNS[type].filter(({ required }) => required).map(({ field }) => (fields[field] ?? '').trim())
    );
}

/** Turns the text of a CSV file into flashcards. Their creation dates are temporary and must be set when saving. */
export function readFlashcards(text: string, type: CollectionType): FlashcardImportContent | FlashcardImportFileError {
    const normalizedText = text.replace(/\r\n?/g, '\n');
    const { rows, unclosedQuoteRow } = parseCsv(normalizedText, detectSeparator(normalizedText));

    if (unclosedQuoteRow !== undefined) {
        return { reason: 'unclosedQuote', row: unclosedQuoteRow };
    }

    if (rows.every(isEmptyRow)) {
        return { reason: 'noRows' };
    }

    const names = withoutTrailingEmptyValues(rows[0]);
    const columns = names.map((name) => findColumn(FLASHCARD_COLUMNS[type], name));
    const missingColumns = FLASHCARD_COLUMNS[type].filter((column) => column.required && !columns.includes(column));

    if (missingColumns.length > 0) {
        return { reason: 'missingColumns', columns: missingColumns.map(({ text }) => text) };
    }

    const repeatedColumn = findRepeatedColumn(names, columns);

    if (repeatedColumn !== undefined) {
        return { reason: 'repeatedColumn', name: repeatedColumn };
    }

    if (rows.slice(1).every(isEmptyRow)) {
        return { reason: 'noRows' };
    }

    return {
        ...readRows(rows, names, columns, type),
        // A column without a name, such as row numbers added by another program, is shown as ""
        ignoredColumns: names.filter((_, index) => !columns[index]).map((name) => name || '""')
    };
}

function readRows(rows: string[][], names: string[], columns: (FlashcardColumn | undefined)[], type: CollectionType) {
    const correctRows: FlashcardImportRow[] = [];
    const rowErrors: FlashcardImportRowError[] = [];
    const keys = new Set<string>();
    let repeatedRows = 0;

    rows.forEach((values, index) => {
        const row = index + 1;

        if (row === 1 || isEmptyRow(values)) {
            return;
        }

        if (!isEmptyRow(values.slice(names.length))) {
            rowErrors.push({ row, reason: 'tooManyValues' });
            return;
        }

        // Optional fields that are not in the file are stored as empty text, as the flashcard form does
        const fields = Object.fromEntries(FLASHCARD_COLUMNS[type].map(({ field }) => [field, '']));
        const missingNames: string[] = [];

        columns.forEach((column, columnIndex) => {
            if (column) {
                const value = values[columnIndex] ?? '';
                fields[column.field] = column.singleLine ? joinLines(value) : value;

                if (column.required && fields[column.field] === '') {
                    missingNames.push(names[columnIndex]);
                }
            }
        });

        if (missingNames.length > 0) {
            rowErrors.push({ row, reason: 'missingValue', column: missingNames.join(', ') });
            return;
        }

        const flashcard: IBaseFlashcard = { id: uid(), createdAt: new Date(), ...fields };
        const key = getFlashcardKey(flashcard, type);

        if (keys.has(key)) {
            repeatedRows++;
            return;
        }

        keys.add(key);
        correctRows.push({ flashcard, key, size: getStoredSize(flashcard) });
    });

    return { rows: correctRows, repeatedRows, rowErrors };
}

/** The separator that gives the most known columns, then the most columns, in the first row. */
function detectSeparator(text: string): string {
    const allColumns = Object.values(FLASHCARD_COLUMNS).flat();
    const candidates = SEPARATORS.map((separator) => {
        const names = parseCsv(text, separator, 1).rows[0] ?? [];
        return { separator, known: names.filter((name) => findColumn(allColumns, name)).length, count: names.length };
    });

    return candidates.sort((a, b) => b.known - a.known || b.count - a.count)[0].separator;
}

function findColumn(columns: FlashcardColumn[], name: string): FlashcardColumn | undefined {
    const normalizedName = normalizeName(name);
    return columns.find(({ names }) => names.some((columnName) => normalizeName(columnName) === normalizedName));
}

/** The names of the first column that appears more than once, also when it is written in different ways. */
function findRepeatedColumn(names: string[], columns: (FlashcardColumn | undefined)[]): string | undefined {
    const namesByColumn = new Map<string, string[]>();

    names.forEach((name, index) => {
        const column = columns[index]?.field ?? normalizeName(name);

        if (column !== '') {
            namesByColumn.set(column, [...(namesByColumn.get(column) ?? []), name]);
        }
    });

    const repeatedNames = [...namesByColumn.values()].find((sameColumnNames) => sameColumnNames.length > 1);
    return repeatedNames && [...new Set(repeatedNames)].join(', ');
}

function normalizeName(name: string): string {
    return name.toLowerCase().replace(/[\s_-]/g, '');
}

/** Puts one space in place of line breaks and the spaces around them. */
function joinLines(value: string): string {
    return value
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line !== '')
        .join(' ');
}

function isEmptyRow(values: string[]): boolean {
    return values.every((value) => value === '');
}

function withoutTrailingEmptyValues(values: string[]): string[] {
    return values.slice(0, values.map((value) => value !== '').lastIndexOf(true) + 1);
}
