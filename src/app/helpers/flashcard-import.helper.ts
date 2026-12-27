import { IBaseFlashcard } from '../models/documents/flashcards/base-flashcard.interface';
import { CollectionType } from '../types/collection-type.type';
import {
    FlashcardChange,
    FlashcardColumn,
    FlashcardImportContent,
    FlashcardImportFileError,
    FlashcardImportPreview,
    FlashcardImportRow,
    FlashcardImportRowError,
    FlashcardUpdate
} from '../types/flashcard-import.type';
import { parseCsv } from './csv.helper';
import { applyUpdates, sortFromOldest } from './flashcard.helper';
import { uid } from './uid.helper';

const SEPARATORS = [',', ';', '\t'];

/** The column that connects a row with the card it was exported from. */
export const ID_COLUMN = 'id';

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
    return JSON.stringify(
        FLASHCARD_COLUMNS[type].filter(({ required }) => required).map((column) => cleanText(getText(flashcard, column), column))
    );
}

/** The text exactly as stored. Empty for optional fields that the card does not have. */
export function getText(flashcard: IBaseFlashcard, { field }: FlashcardColumn): string {
    return (flashcard as unknown as Record<string, string | null | undefined>)[field] ?? '';
}

/**
 * Turns the text of a CSV file into flashcards. Their creation dates are temporary and must be set when saving.
 * Ids are used only for a collection that already exists.
 */
export function readFlashcards(
    text: string,
    type: CollectionType,
    usesIds: boolean = false
): FlashcardImportContent | FlashcardImportFileError {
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

    const idIndex = usesIds ? names.findIndex((name) => normalizeName(name) === ID_COLUMN) : -1;

    return {
        ...readRows(rows, names, columns, idIndex, type),
        // A column without a name, such as row numbers added by another program, is shown as ""
        ignoredColumns: names.filter((_, index) => !columns[index] && index !== idIndex).map((name) => name || '""')
    };
}

/** Finds out what the rows of a file change in a collection. */
export function compareWithFlashcards(
    { rows, rowErrors, ignoredColumns }: FlashcardImportContent,
    flashcards: IBaseFlashcard[],
    type: CollectionType
): FlashcardImportPreview {
    const matches = matchRows(rows, flashcards, type);
    const errors = [...rowErrors];
    const updates: FlashcardUpdate[] = [];
    const unmatchedRows: FlashcardImportRow[] = [];
    let unchangedCount = 0;

    for (const row of rows) {
        const flashcard = matches.get(row);
        // A card can lack the value too, for example when its word is only a space. Its exported row is not an error.
        const missingValues = row.missingValues.filter(
            ({ column }) => !flashcard || cleanText(getText(flashcard, column), column) !== ''
        );

        if (missingValues.length > 0) {
            errors.push({ row: row.row, reason: 'missingValue', column: missingValues.map(({ name }) => name).join(', ') });
        } else if (!flashcard) {
            unmatchedRows.push(row);
        } else {
            const changes = getChanges(flashcard, row.flashcard, type);

            if (changes.length > 0) {
                updates.push({ flashcard, changes });
            } else {
                unchangedCount++;
            }
        }
    }

    const keys = new Set(applyUpdates(flashcards, updates).map((flashcard) => getFlashcardKey(flashcard, type)));
    const newRows = unmatchedRows.filter(({ key }) => {
        const isNew = !keys.has(key);
        keys.add(key);
        return isNew;
    });

    return {
        newRows,
        updates,
        unchangedCount,
        duplicateCount: unmatchedRows.length - newRows.length,
        rowErrors: errors.sort((a, b) => a.row - b.row),
        ignoredColumns
    };
}

/** Ids come first, in the whole file, so that the order of the rows does not matter. */
function matchRows(
    rows: FlashcardImportRow[],
    flashcards: IBaseFlashcard[],
    type: CollectionType
): Map<FlashcardImportRow, IBaseFlashcard> {
    const matches = new Map<FlashcardImportRow, IBaseFlashcard>();
    const flashcardsById = new Map(flashcards.map((flashcard) => [flashcard.id, flashcard]));

    for (const row of rows) {
        const flashcard = flashcardsById.get(row.id);

        if (flashcard) {
            matches.set(row, flashcard);
            flashcardsById.delete(row.id);
        }
    }

    const flashcardsByKey = new Map<string, IBaseFlashcard[]>();

    for (const flashcard of sortFromOldest([...flashcardsById.values()])) {
        const key = getFlashcardKey(flashcard, type);
        flashcardsByKey.set(key, [...(flashcardsByKey.get(key) ?? []), flashcard]);
    }

    for (const row of rows) {
        if (!matches.has(row) && row.missingValues.length === 0) {
            const flashcard = flashcardsByKey.get(row.key)?.shift();

            if (flashcard) {
                matches.set(row, flashcard);
            }
        }
    }

    return matches;
}

/** Empty values in the file change nothing. */
function getChanges(flashcard: IBaseFlashcard, fromFile: IBaseFlashcard, type: CollectionType): FlashcardChange[] {
    return FLASHCARD_COLUMNS[type]
        .map((column) => ({
            field: column.field,
            text: column.text,
            before: cleanText(getText(flashcard, column), column),
            after: getText(fromFile, column)
        }))
        .filter(({ before, after }) => after !== '' && after !== before);
}

function readRows(
    rows: string[][],
    names: string[],
    columns: (FlashcardColumn | undefined)[],
    idIndex: number,
    type: CollectionType
): Pick<FlashcardImportContent, 'rows' | 'rowErrors'> {
    const readableRows: FlashcardImportRow[] = [];
    const rowErrors: FlashcardImportRowError[] = [];
    const rowsById = new Map<string, number>();

    rows.forEach((values, index) => {
        const row = index + 1;

        if (row === 1 || isEmptyRow(values)) {
            return;
        }

        const id = values[idIndex] ?? '';
        const firstRow = rowsById.get(id);

        // Also when this row has an error. The next row with the id must not change the card then.
        if (id !== '' && firstRow === undefined) {
            rowsById.set(id, row);
        }

        if (!isEmptyRow(values.slice(names.length))) {
            rowErrors.push({ row, reason: 'tooManyValues' });
            return;
        }

        if (firstRow !== undefined) {
            rowErrors.push({ row, reason: 'repeatedId', firstRow });
            return;
        }

        // Optional fields that are not in the file are stored as empty text, as the flashcard form does
        const fields = Object.fromEntries(FLASHCARD_COLUMNS[type].map(({ field }) => [field, '']));
        const missingValues: FlashcardImportRow['missingValues'] = [];

        columns.forEach((column, columnIndex) => {
            if (column) {
                fields[column.field] = cleanText(values[columnIndex] ?? '', column);

                if (column.required && fields[column.field] === '') {
                    missingValues.push({ column, name: names[columnIndex] });
                }
            }
        });

        const flashcard: IBaseFlashcard = { id: uid(), createdAt: new Date(), ...fields };
        readableRows.push({ row, id, flashcard, key: getFlashcardKey(flashcard, type), missingValues });
    });

    return { rows: readableRows, rowErrors };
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

/** The same for text from a file and for stored text, so that an unedited file differs in nothing. */
function cleanText(value: string, { singleLine }: FlashcardColumn): string {
    return singleLine ? joinLines(value) : value.replace(/\r\n?/g, '\n').trim();
}

/** Puts one space in place of line breaks and the spaces around them. */
function joinLines(value: string): string {
    return value
        .split(/[\r\n]/)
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
